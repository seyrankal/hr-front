"use client";

import { useState } from "react";
import { FiPlus, FiEdit2, FiTrash2, FiLayers } from "react-icons/fi";
import { OrgNode, NodeType } from "@/lib/types";

interface OrgCardProps {
  node: OrgNode;
  nodeTypes: NodeType[];
  onAddChild: (parentId: string | null) => void;
  onInsertBetween: (parentId: string) => void;
  onEdit: (node: OrgNode) => void;
  onDelete: (nodeId: string, nodeName: string) => void;
  isRoot?: boolean;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default function OrgCard({
  node,
  onAddChild,
  onInsertBetween,
  onEdit,
  onDelete,
  isRoot,
}: OrgCardProps) {
  const [showActions, setShowActions] = useState(false);
  const initials = getInitials(node.name);

  return (
    <div
      className="relative"
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
      /* pb-11 creates invisible hover zone covering the gap to the action bar */
      style={{ paddingBottom: showActions ? "44px" : "0px" }}
    >
      {/* Add button top-right */}
      <button
        onClick={() => onAddChild(node.id)}
        className={`absolute -top-2 -right-2 w-7 h-7 rounded-full bg-amber-400 text-white flex items-center justify-center text-sm font-bold shadow-md hover:bg-amber-500 hover:scale-110 transition-all z-20 ${
          showActions ? "opacity-100 scale-100" : "opacity-0 scale-75"
        }`}
        title="Alt birim ekle"
      >
        +
      </button>

      {/* Card */}
      <div
        className={`relative bg-white rounded-2xl shadow-md border border-gray-100 px-5 py-4 min-w-[200px] max-w-[260px] cursor-pointer hover:shadow-lg transition-all ${
          isRoot ? "shadow-lg border-blue-100" : ""
        }`}
        onClick={() => onEdit(node)}
      >
        <div className="flex items-center gap-3">
          {/* Avatar */}
          <div
            className="w-11 h-11 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
            style={{
              backgroundColor: node.nodeType.color + "18",
              color: node.nodeType.color,
            }}
          >
            {initials}
          </div>

          {/* Info */}
          <div className="min-w-0">
            <div className="font-semibold text-gray-800 text-sm truncate">
              {node.name}
            </div>
            <div
              className="text-xs font-medium truncate"
              style={{ color: node.nodeType.color }}
            >
              {node.nodeType.name}
            </div>
            {node.code && (
              <div className="text-[10px] text-gray-400 font-mono mt-0.5">
                {node.code}
              </div>
            )}
          </div>
        </div>

        {/* Bottom dot */}
        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-gray-300" />
        {/* Top dot */}
        {!isRoot && (
          <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-gray-300" />
        )}
      </div>

      {/* Action bar - positioned right below card with no gap */}
      <div
        className={`absolute left-1/2 -translate-x-1/2 flex items-center gap-1 bg-white rounded-lg shadow-lg border border-gray-100 px-1.5 py-1 z-30 transition-all ${
          showActions
            ? "opacity-100 visible"
            : "opacity-0 invisible pointer-events-none"
        }`}
        style={{ top: "calc(100% - 40px)" }}
      >
        <button
          onClick={(e) => {
            e.stopPropagation();
            onAddChild(node.id);
          }}
          className="w-8 h-8 rounded-md flex items-center justify-center text-green-600 hover:bg-green-50 transition-colors"
          title="Alt birim ekle"
        >
          <FiPlus size={15} />
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onInsertBetween(node.id);
          }}
          className="w-8 h-8 rounded-md flex items-center justify-center text-blue-600 hover:bg-blue-50 transition-colors"
          title="Araya birim ekle"
        >
          <FiLayers size={15} />
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onEdit(node);
          }}
          className="w-8 h-8 rounded-md flex items-center justify-center text-amber-600 hover:bg-amber-50 transition-colors"
          title="Duzenle"
        >
          <FiEdit2 size={15} />
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete(node.id, node.name);
          }}
          className="w-8 h-8 rounded-md flex items-center justify-center text-red-500 hover:bg-red-50 transition-colors"
          title="Sil"
        >
          <FiTrash2 size={15} />
        </button>
      </div>
    </div>
  );
}
