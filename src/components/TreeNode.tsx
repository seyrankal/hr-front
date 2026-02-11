"use client";

import { useState } from "react";
import {
  FiChevronRight,
  FiChevronDown,
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiLayers,
  FiMoreVertical,
} from "react-icons/fi";
import { OrgNode, NodeType } from "@/lib/types";

interface TreeNodeProps {
  node: OrgNode;
  nodeTypes: NodeType[];
  onAddChild: (parentId: string) => void;
  onInsertBetween: (parentId: string) => void;
  onEdit: (node: OrgNode) => void;
  onDelete: (nodeId: string, nodeName: string) => void;
}

export default function TreeNode({
  node,
  nodeTypes,
  onAddChild,
  onInsertBetween,
  onEdit,
  onDelete,
}: TreeNodeProps) {
  const [expanded, setExpanded] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  const hasChildren = node.children && node.children.length > 0;

  return (
    <div className="select-none">
      <div
        className="group flex items-center gap-1 py-1.5 px-2 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
        style={{ paddingLeft: `${node.depth * 24 + 8}px` }}
      >
        {/* Expand/Collapse */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-5 h-5 flex items-center justify-center text-gray-400 hover:text-gray-600 flex-shrink-0"
        >
          {hasChildren ? (
            expanded ? (
              <FiChevronDown size={14} />
            ) : (
              <FiChevronRight size={14} />
            )
          ) : (
            <span className="w-3.5" />
          )}
        </button>

        {/* Color dot */}
        <span
          className="w-3 h-3 rounded-full flex-shrink-0"
          style={{ backgroundColor: node.nodeType.color }}
        />

        {/* Node info */}
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <span className="font-medium text-gray-800 truncate">
            {node.name}
          </span>
          {node.code && (
            <span className="text-xs text-gray-400 font-mono">{node.code}</span>
          )}
          <span
            className="text-xs px-1.5 py-0.5 rounded font-medium flex-shrink-0"
            style={{
              backgroundColor: node.nodeType.color + "20",
              color: node.nodeType.color,
            }}
          >
            {node.nodeType.name}
          </span>
        </div>

        {/* Actions menu */}
        <div className="relative flex-shrink-0">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setMenuOpen(!menuOpen);
            }}
            className="opacity-0 group-hover:opacity-100 w-7 h-7 flex items-center justify-center rounded hover:bg-gray-200 text-gray-500 transition-opacity"
          >
            <FiMoreVertical size={14} />
          </button>

          {menuOpen && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setMenuOpen(false)}
              />
              <div className="absolute right-0 top-8 z-20 bg-white border border-gray-200 rounded-lg shadow-lg py-1 min-w-[180px]">
                <button
                  onClick={() => {
                    onAddChild(node.id);
                    setMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                >
                  <FiPlus size={14} className="text-green-600" />
                  Alt Birim Ekle
                </button>
                <button
                  onClick={() => {
                    onInsertBetween(node.id);
                    setMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                >
                  <FiLayers size={14} className="text-blue-600" />
                  Araya Birim Ekle
                </button>
                <div className="border-t border-gray-100 my-1" />
                <button
                  onClick={() => {
                    onEdit(node);
                    setMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                >
                  <FiEdit2 size={14} className="text-amber-600" />
                  Düzenle
                </button>
                <button
                  onClick={() => {
                    onDelete(node.id, node.name);
                    setMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                >
                  <FiTrash2 size={14} />
                  Sil
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Children */}
      {hasChildren && expanded && (
        <div>
          {node.children.map((child) => (
            <TreeNode
              key={child.id}
              node={child}
              nodeTypes={nodeTypes}
              onAddChild={onAddChild}
              onInsertBetween={onInsertBetween}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
