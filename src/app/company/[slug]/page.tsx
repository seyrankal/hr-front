"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  FiPlus,
  FiSettings,
  FiRefreshCw,
  FiCode,
  FiArrowLeft,
} from "react-icons/fi";
import OrgChart from "@/components/OrgChart";
import NodeModal from "@/components/NodeModal";
import NodeTypeManager from "@/components/NodeTypeManager";
import JsonViewModal from "@/components/JsonViewModal";
import { OrgNode, NodeType } from "@/lib/types";

export default function CompanyPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;

  const [rootNode, setRootNode] = useState<OrgNode | null>(null);
  const [nodeTypes, setNodeTypes] = useState<NodeType[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"add" | "edit" | "insertBetween">(
    "add"
  );
  const [modalParentId, setModalParentId] = useState<string | null>(null);
  const [editNode, setEditNode] = useState<OrgNode | null>(null);

  const [typeManagerOpen, setTypeManagerOpen] = useState(false);
  const [jsonModalOpen, setJsonModalOpen] = useState(false);

  const fetchTree = useCallback(async () => {
    const res = await fetch(`/api/org-tree/by-root?slug=${encodeURIComponent(slug)}`);
    if (res.ok) {
      const data = await res.json();
      setRootNode(data);
      setNotFound(false);
    } else {
      setNotFound(true);
    }
  }, [slug]);

  const fetchNodeTypes = useCallback(async () => {
    const res = await fetch("/api/node-types");
    const data = await res.json();
    setNodeTypes(data);
  }, []);

  useEffect(() => {
    setLoading(true);
    Promise.all([fetchTree(), fetchNodeTypes()]).then(() => setLoading(false));
  }, [fetchTree, fetchNodeTypes]);

  const tree = rootNode ? [rootNode] : [];

  const handleAddChild = (parentId: string | null) => {
    setModalMode("add");
    setModalParentId(parentId || rootNode?.id || null);
    setEditNode(null);
    setModalOpen(true);
  };

  const handleInsertBetween = (parentId: string) => {
    setModalMode("insertBetween");
    setModalParentId(parentId);
    setEditNode(null);
    setModalOpen(true);
  };

  const handleEdit = (node: OrgNode) => {
    setModalMode("edit");
    setModalParentId(node.parentId);
    setEditNode(node);
    setModalOpen(true);
  };

  const handleDelete = async (nodeId: string, nodeName: string) => {
    // If deleting the root node, go back to home
    if (nodeId === rootNode?.id) {
      if (
        !confirm(
          `"${nodeName}" sirketini ve tum alt birimlerini silmek istediginize emin misiniz?`
        )
      )
        return;
      await fetch(`/api/org-nodes/${nodeId}`, { method: "DELETE" });
      router.push("/");
      return;
    }

    if (
      !confirm(`"${nodeName}" ve tum alt birimleri silinecek. Emin misiniz?`)
    )
      return;
    await fetch(`/api/org-nodes/${nodeId}`, { method: "DELETE" });
    await fetchTree();
  };

  const handleModalSubmit = async (data: {
    name: string;
    code: string;
    nodeTypeId: string;
    parentId: string | null;
  }) => {
    if (modalMode === "edit" && editNode) {
      await fetch(`/api/org-nodes/${editNode.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
    } else if (modalMode === "insertBetween") {
      await fetch("/api/org-nodes/insert-between", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
    } else {
      await fetch("/api/org-nodes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
    }

    setModalOpen(false);
    await fetchTree();
  };

  const findNode = useCallback(
    (nodes: OrgNode[], id: string): OrgNode | null => {
      for (const node of nodes) {
        if (node.id === id) return node;
        const found = findNode(node.children, id);
        if (found) return found;
      }
      return null;
    },
    []
  );

  const modalParentNode = useMemo(() => {
    if (!modalParentId) return null;
    return findNode(tree, modalParentId);
  }, [modalParentId, tree, findNode]);

  const countNodes = (nodes: OrgNode[]): number =>
    nodes.reduce((acc, n) => acc + 1 + countNodes(n.children), 0);
  const totalNodes = countNodes(tree);

  const companyName = rootNode?.name || slug.replace(/-organizasyon$/, "").replace(/-/g, " ");

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8f9fb] flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="min-h-screen bg-[#f8f9fb] flex flex-col items-center justify-center">
        <div className="text-5xl mb-4">🔍</div>
        <h2 className="text-lg font-semibold text-gray-700 mb-2">
          Sirket bulunamadi
        </h2>
        <button
          onClick={() => router.push("/")}
          className="mt-4 px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700"
        >
          Ana Sayfaya Don
        </button>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen bg-[#f8f9fb]"
      style={{
        backgroundImage: "radial-gradient(circle, #e5e7eb 1px, transparent 1px)",
        backgroundSize: "24px 24px",
      }}
    >
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-screen-2xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push("/")}
              className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-gray-100 text-gray-500 transition-colors"
              title="Ana Sayfa"
            >
              <FiArrowLeft size={18} />
            </button>
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold text-sm"
              style={{
                background: `linear-gradient(135deg, ${rootNode?.nodeType.color || "#3B82F6"}, ${rootNode?.nodeType.color || "#3B82F6"}dd)`,
              }}
            >
              {companyName.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2)}
            </div>
            <div>
              <h1 className="text-base font-bold text-gray-900">
                {companyName}
              </h1>
              <p className="text-xs text-gray-500">{totalNodes} birim</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setJsonModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors text-sm"
              title="JSON Gorunumu"
            >
              <FiCode size={16} />
              JSON
            </button>
            <button
              onClick={() => {
                fetchTree();
                fetchNodeTypes();
              }}
              className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors"
              title="Yenile"
            >
              <FiRefreshCw size={16} />
            </button>
            <button
              onClick={() => setTypeManagerOpen(true)}
              className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors"
              title="Hiyerarsi Seviyeleri"
            >
              <FiSettings size={16} />
            </button>
            <button
              onClick={() => handleAddChild(rootNode?.id || null)}
              className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
            >
              <FiPlus size={15} />
              Birim Ekle
            </button>
          </div>
        </div>
      </header>

      {/* Org Chart */}
      <main className="w-full overflow-auto">
        <OrgChart
          tree={tree}
          nodeTypes={nodeTypes}
          onAddChild={handleAddChild}
          onInsertBetween={handleInsertBetween}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </main>

      {/* Modals */}
      <NodeModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleModalSubmit}
        nodeTypes={nodeTypes}
        parentId={modalParentId}
        parentNode={modalParentNode}
        editNode={editNode}
        mode={modalMode}
      />

      <NodeTypeManager
        isOpen={typeManagerOpen}
        onClose={() => setTypeManagerOpen(false)}
        nodeTypes={nodeTypes}
        onRefresh={() => {
          fetchNodeTypes();
          fetchTree();
        }}
      />

      <JsonViewModal
        isOpen={jsonModalOpen}
        onClose={() => setJsonModalOpen(false)}
        tree={tree}
        companyName={companyName}
      />
    </div>
  );
}
