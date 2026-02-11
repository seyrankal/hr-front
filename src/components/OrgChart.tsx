"use client";

import { OrgNode, NodeType } from "@/lib/types";
import OrgCard from "./OrgCard";

interface OrgChartProps {
  tree: OrgNode[];
  nodeTypes: NodeType[];
  onAddChild: (parentId: string | null) => void;
  onInsertBetween: (parentId: string) => void;
  onEdit: (node: OrgNode) => void;
  onDelete: (nodeId: string, nodeName: string) => void;
}

export default function OrgChart({
  tree,
  nodeTypes,
  onAddChild,
  onInsertBetween,
  onEdit,
  onDelete,
}: OrgChartProps) {
  if (tree.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="text-gray-300 text-6xl mb-4">🏢</div>
        <h3 className="text-lg font-medium text-gray-500 mb-2">
          Henüz birim eklenmemiş
        </h3>
        <button
          onClick={() => onAddChild(null)}
          className="mt-4 flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-full hover:bg-blue-700 transition-all shadow-lg shadow-blue-200"
        >
          <span className="text-lg">+</span>
          İlk Birimi Ekle
        </button>
      </div>
    );
  }

  return (
    <div className="org-chart overflow-auto p-8 min-h-[500px]">
      <div className="flex flex-col items-center gap-0">
        {tree.map((node, i) => (
          <div key={node.id} className={i > 0 ? "mt-12" : ""}>
            <OrgChartNode
              node={node}
              nodeTypes={nodeTypes}
              onAddChild={onAddChild}
              onInsertBetween={onInsertBetween}
              onEdit={onEdit}
              onDelete={onDelete}
              isRoot
            />
          </div>
        ))}
      </div>
    </div>
  );
}

function OrgChartNode({
  node,
  nodeTypes,
  onAddChild,
  onInsertBetween,
  onEdit,
  onDelete,
  isRoot,
}: {
  node: OrgNode;
  nodeTypes: NodeType[];
  onAddChild: (parentId: string | null) => void;
  onInsertBetween: (parentId: string) => void;
  onEdit: (node: OrgNode) => void;
  onDelete: (nodeId: string, nodeName: string) => void;
  isRoot?: boolean;
}) {
  const hasChildren = node.children && node.children.length > 0;

  return (
    <div className="flex flex-col items-center">
      {/* Card */}
      <OrgCard
        node={node}
        nodeTypes={nodeTypes}
        onAddChild={onAddChild}
        onInsertBetween={onInsertBetween}
        onEdit={onEdit}
        onDelete={onDelete}
        isRoot={isRoot}
      />

      {/* Connector line down from card + add button */}
      {hasChildren && (
        <>
          {/* Vertical line from card to horizontal bar */}
          <div className="relative flex flex-col items-center">
            <div className="w-px h-8 bg-gray-300" />
            {/* Insert between button */}
            <button
              onClick={() => onInsertBetween(node.id)}
              className="absolute top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-indigo-500 text-white flex items-center justify-center text-sm font-bold hover:bg-indigo-600 hover:scale-110 transition-all shadow-md z-10 opacity-0 hover:opacity-100 group-hover:opacity-100"
              style={{ opacity: undefined }}
              onMouseEnter={(e) => (e.currentTarget.style.opacity = "1")}
              onMouseLeave={(e) => (e.currentTarget.style.opacity = "0")}
              title="Araya birim ekle"
            >
              +
            </button>
          </div>

          {/* Horizontal bar */}
          <div className="relative flex items-start">
            {/* Left half of horizontal line */}
            {node.children.length > 1 && (
              <div
                className="absolute top-0 h-px bg-gray-300"
                style={{
                  left: "50%",
                  right: "50%",
                  // These will be handled by the children layout
                }}
              />
            )}

            {/* Children container */}
            <div className="flex items-start">
              {node.children.map((child, index) => (
                <div key={child.id} className="flex flex-col items-center relative px-4">
                  {/* Horizontal connector */}
                  {node.children.length > 1 && (
                    <>
                      {/* Left horizontal segment */}
                      {index > 0 && (
                        <div className="absolute top-0 right-1/2 left-0 h-px bg-gray-300" style={{ top: 0 }} />
                      )}
                      {/* Right horizontal segment */}
                      {index < node.children.length - 1 && (
                        <div className="absolute top-0 left-1/2 right-0 h-px bg-gray-300" style={{ top: 0 }} />
                      )}
                    </>
                  )}

                  {/* Vertical line down to child */}
                  <div className="w-px h-8 bg-gray-300" />

                  {/* Recurse */}
                  <OrgChartNode
                    node={child}
                    nodeTypes={nodeTypes}
                    onAddChild={onAddChild}
                    onInsertBetween={onInsertBetween}
                    onEdit={onEdit}
                    onDelete={onDelete}
                  />
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Add child button (shown below leaf nodes or after children) */}
      {!hasChildren && (
        <div className="flex flex-col items-center">
          <div className="w-px h-5 bg-gray-200" />
          <button
            onClick={() => onAddChild(node.id)}
            className="w-7 h-7 rounded-full border-2 border-dashed border-gray-300 text-gray-400 flex items-center justify-center text-sm hover:border-blue-400 hover:text-blue-500 hover:bg-blue-50 transition-all"
            title="Alt birim ekle"
          >
            +
          </button>
        </div>
      )}
    </div>
  );
}
