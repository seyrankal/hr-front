"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { FiPlus, FiSettings, FiArrowRight, FiTrash2 } from "react-icons/fi";
import NodeModal from "@/components/NodeModal";
import NodeTypeManager from "@/components/NodeTypeManager";
import { OrgNode, NodeType } from "@/lib/types";

function toSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "") + "-organizasyon";
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default function Home() {
  const router = useRouter();
  const [tree, setTree] = useState<OrgNode[]>([]);
  const [nodeTypes, setNodeTypes] = useState<NodeType[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [typeManagerOpen, setTypeManagerOpen] = useState(false);

  const fetchTree = useCallback(async () => {
    const res = await fetch("/api/org-tree");
    const data = await res.json();
    setTree(data);
  }, []);

  const fetchNodeTypes = useCallback(async () => {
    const res = await fetch("/api/node-types");
    const data = await res.json();
    setNodeTypes(data);
  }, []);

  useEffect(() => {
    Promise.all([fetchTree(), fetchNodeTypes()]).then(() => setLoading(false));
  }, [fetchTree, fetchNodeTypes]);

  const handleAddCompany = async (data: {
    name: string;
    code: string;
    nodeTypeId: string;
    parentId: string | null;
  }) => {
    await fetch("/api/org-nodes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    setModalOpen(false);
    await fetchTree();
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`"${name}" ve tum alt birimleri silinecek. Emin misiniz?`)) return;
    await fetch(`/api/org-nodes/${id}`, { method: "DELETE" });
    await fetchTree();
  };

  // Root nodes are companies
  const companies = tree;

  return (
    <div className="min-h-screen bg-[#f8f9fb]">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold text-sm">
              OY
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">
                Organizasyon Yapisi
              </h1>
              <p className="text-xs text-gray-500">
                Sirket organizasyonel yapi yonetimi
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setTypeManagerOpen(true)}
              className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors"
              title="Hiyerarsi Seviyelerini Yonet"
            >
              <FiSettings size={18} />
            </button>
            <button
              onClick={() => setModalOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
            >
              <FiPlus size={15} />
              Yeni Sirket
            </button>
          </div>
        </div>
      </header>

      {/* Company List */}
      <main className="max-w-4xl mx-auto px-6 py-8">
        {loading ? (
          <div className="flex items-center justify-center py-32">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
          </div>
        ) : companies.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4 text-gray-300">🏢</div>
            <h3 className="text-lg font-medium text-gray-600 mb-2">
              Henuz sirket eklenmemis
            </h3>
            <p className="text-sm text-gray-400 mb-6">
              &quot;Yeni Sirket&quot; butonuna tiklayarak baslayabilirsiniz
            </p>
          </div>
        ) : (
          <div className="grid gap-4">
            {companies.map((company) => {
              const slug = toSlug(company.name);
              const childCount = company.children?.length || 0;

              return (
                <div
                  key={company.id}
                  className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-all cursor-pointer group"
                  onClick={() => router.push(`/company/${slug}`)}
                >
                  <div className="flex items-center gap-4">
                    {/* Avatar */}
                    <div
                      className="w-14 h-14 rounded-2xl flex items-center justify-center text-lg font-bold flex-shrink-0"
                      style={{
                        backgroundColor: company.nodeType.color + "15",
                        color: company.nodeType.color,
                      }}
                    >
                      {getInitials(company.name)}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <h2 className="text-base font-semibold text-gray-800 truncate">
                        {company.name}
                      </h2>
                      <div className="flex items-center gap-3 mt-1">
                        {company.code && (
                          <span className="text-xs font-mono text-gray-400">
                            {company.code}
                          </span>
                        )}
                        <span
                          className="text-xs px-2 py-0.5 rounded-full font-medium"
                          style={{
                            backgroundColor: company.nodeType.color + "15",
                            color: company.nodeType.color,
                          }}
                        >
                          {company.nodeType.name}
                        </span>
                        <span className="text-xs text-gray-400">
                          {childCount} alt birim
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(company.id, company.name);
                        }}
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors opacity-0 group-hover:opacity-100"
                        title="Sil"
                      >
                        <FiTrash2 size={15} />
                      </button>
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 group-hover:text-blue-600 transition-colors">
                        <FiArrowRight size={18} />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Modals */}
      <NodeModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleAddCompany}
        nodeTypes={nodeTypes}
        parentId={null}
        parentNode={null}
        editNode={null}
        mode="add"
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
    </div>
  );
}
