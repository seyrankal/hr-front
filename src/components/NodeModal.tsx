"use client";

import { useState, useEffect, useMemo } from "react";
import { FiX } from "react-icons/fi";
import { NodeType, OrgNode } from "@/lib/types";

interface NodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: {
    name: string;
    code: string;
    nodeTypeId: string;
    parentId: string | null;
  }) => void;
  nodeTypes: NodeType[];
  parentId: string | null;
  parentNode?: OrgNode | null;
  editNode?: OrgNode | null;
  mode: "add" | "edit" | "insertBetween";
}

export default function NodeModal({
  isOpen,
  onClose,
  onSubmit,
  nodeTypes,
  parentId,
  parentNode,
  editNode,
  mode,
}: NodeModalProps) {
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [nodeTypeId, setNodeTypeId] = useState("");

  // Filter node types based on parent's type hierarchy
  const availableTypes = useMemo(() => {
    if (mode === "edit") return nodeTypes;

    // Root level - only allow the top-level type (Company)
    if (!parentNode) {
      return nodeTypes.filter((nt) => nt.sortOrder === 0);
    }

    const parentSortOrder = parentNode.nodeType.sortOrder;

    if (mode === "insertBetween") {
      // Insert between: type must be between parent and its children
      // Find the min sortOrder among children
      const childTypes = parentNode.children
        ?.map((c) => c.nodeType.sortOrder)
        .filter((s) => s !== undefined);
      const minChildSort =
        childTypes && childTypes.length > 0
          ? Math.min(...childTypes)
          : Infinity;

      return nodeTypes.filter(
        (nt) => nt.sortOrder > parentSortOrder && nt.sortOrder < minChildSort
      );
    }

    // Add child: only allow types with higher sortOrder than parent
    return nodeTypes.filter((nt) => nt.sortOrder > parentSortOrder);
  }, [nodeTypes, parentNode, mode]);

  useEffect(() => {
    if (editNode && mode === "edit") {
      setName(editNode.name);
      setCode(editNode.code || "");
      setNodeTypeId(editNode.nodeTypeId);
    } else {
      setName("");
      setCode("");
      setNodeTypeId(availableTypes[0]?.id || "");
    }
  }, [editNode, mode, availableTypes, isOpen]);

  if (!isOpen) return null;

  const title =
    mode === "edit"
      ? "Birimi Duzenle"
      : mode === "insertBetween"
      ? "Araya Birim Ekle"
      : "Alt Birim Ekle";

  const description =
    mode === "insertBetween"
      ? "Bu birim, secili birim ile mevcut alt birimleri arasina eklenecektir."
      : undefined;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-md mx-4 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-800">{title}</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-500"
          >
            <FiX size={18} />
          </button>
        </div>

        {/* Parent info */}
        {parentNode && mode !== "edit" && (
          <div className="flex items-center gap-2 mb-3 px-3 py-2 bg-gray-50 rounded-lg">
            <span
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: parentNode.nodeType.color }}
            />
            <span className="text-sm text-gray-600">
              Ust birim: <strong>{parentNode.name}</strong>{" "}
              <span className="text-xs text-gray-400">
                ({parentNode.nodeType.name})
              </span>
            </span>
          </div>
        )}

        {description && (
          <p className="text-sm text-blue-600 bg-blue-50 px-3 py-2 rounded-lg mb-4">
            {description}
          </p>
        )}

        {availableTypes.length === 0 && mode !== "edit" ? (
          <div className="text-center py-6">
            <p className="text-sm text-red-500 mb-2">
              Bu seviyeye eklenebilecek birim tipi bulunmuyor.
            </p>
            <p className="text-xs text-gray-400">
              Ayarlardan yeni birim tipi ekleyebilirsiniz.
            </p>
            <button
              onClick={onClose}
              className="mt-4 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
            >
              Kapat
            </button>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSubmit({ name, code, nodeTypeId, parentId });
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Birim Adi *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                placeholder="Birim adini girin"
                required
                autoFocus
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Kod
              </label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                placeholder="Orn: TR-01, HR-DEPT"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Birim Tipi *
              </label>
              <div className="space-y-1.5">
                {availableTypes.map((nt) => (
                  <label
                    key={nt.id}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg border cursor-pointer transition-all ${
                      nodeTypeId === nt.id
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="nodeType"
                      value={nt.id}
                      checked={nodeTypeId === nt.id}
                      onChange={(e) => setNodeTypeId(e.target.value)}
                      className="sr-only"
                    />
                    <span
                      className="w-4 h-4 rounded-full flex-shrink-0"
                      style={{ backgroundColor: nt.color }}
                    />
                    <span className="text-sm font-medium text-gray-700">
                      {nt.name}
                    </span>
                    <span className="text-xs text-gray-400 ml-auto">
                      Seviye {nt.sortOrder + 1}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Iptal
              </button>
              <button
                type="submit"
                className="flex-1 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
              >
                {mode === "edit" ? "Guncelle" : "Ekle"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
