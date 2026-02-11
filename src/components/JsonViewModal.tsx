"use client";

import { FiX, FiCopy, FiDownload } from "react-icons/fi";
import { OrgNode } from "@/lib/types";

interface JsonViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  tree: OrgNode[];
  companyName: string;
}

// Strip internal fields, keep clean structure
function cleanTree(nodes: OrgNode[]): object[] {
  return nodes.map((n) => ({
    name: n.name,
    code: n.code || undefined,
    type: n.nodeType.name,
    ...(n.children.length > 0 ? { children: cleanTree(n.children) } : {}),
  }));
}

export default function JsonViewModal({
  isOpen,
  onClose,
  tree,
  companyName,
}: JsonViewModalProps) {
  if (!isOpen) return null;

  const jsonData = cleanTree(tree);
  const jsonStr = JSON.stringify(jsonData, null, 2);

  const handleCopy = () => {
    navigator.clipboard.writeText(jsonStr);
  };

  const handleDownload = () => {
    const blob = new Blob([jsonStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${companyName}-organizasyon.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-3xl mx-4 max-h-[85vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-800">
            JSON Gorunumu
          </h2>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              <FiCopy size={14} />
              Kopyala
            </button>
            <button
              onClick={handleDownload}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
            >
              <FiDownload size={14} />
              Indir
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-500"
            >
              <FiX size={18} />
            </button>
          </div>
        </div>

        {/* JSON Content */}
        <div className="flex-1 overflow-auto p-4">
          <pre className="text-sm font-mono text-gray-700 bg-gray-50 rounded-lg p-4 overflow-auto whitespace-pre">
            {jsonStr}
          </pre>
        </div>
      </div>
    </div>
  );
}
