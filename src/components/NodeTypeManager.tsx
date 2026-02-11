"use client";

import { useState } from "react";
import {
  FiPlus,
  FiTrash2,
  FiX,
  FiChevronUp,
  FiChevronDown,
  FiEdit2,
  FiCheck,
  FiXCircle,
} from "react-icons/fi";
import { NodeType } from "@/lib/types";

interface NodeTypeManagerProps {
  isOpen: boolean;
  onClose: () => void;
  nodeTypes: NodeType[];
  onRefresh: () => void;
}

export default function NodeTypeManager({
  isOpen,
  onClose,
  nodeTypes,
  onRefresh,
}: NodeTypeManagerProps) {
  const [newName, setNewName] = useState("");
  const [newColor, setNewColor] = useState("#3B82F6");
  const [insertAtIndex, setInsertAtIndex] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editColor, setEditColor] = useState("");

  if (!isOpen) return null;

  const sorted = [...nodeTypes].sort((a, b) => a.sortOrder - b.sortOrder);

  const handleAdd = async (atIndex: number) => {
    if (!newName.trim()) return;
    setError("");

    const res = await fetch("/api/node-types", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newName.trim(), color: newColor }),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Eklenirken hata olustu");
      return;
    }

    const created = await res.json();

    // Reorder: shift items at >= atIndex down, place new one at atIndex
    const newOrder = sorted.map((nt) => ({
      id: nt.id,
      sortOrder: nt.sortOrder >= atIndex ? nt.sortOrder + 1 : nt.sortOrder,
    }));
    newOrder.push({ id: created.id, sortOrder: atIndex });

    await fetch("/api/node-types/reorder", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ order: newOrder }),
    });

    setNewName("");
    setNewColor("#3B82F6");
    setInsertAtIndex(null);
    onRefresh();
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`"${name}" birim tipini silmek istediginize emin misiniz?`))
      return;
    setError("");

    const res = await fetch(`/api/node-types/${id}`, { method: "DELETE" });
    if (res.ok) {
      const remaining = sorted
        .filter((nt) => nt.id !== id)
        .map((nt, i) => ({ id: nt.id, sortOrder: i }));

      if (remaining.length > 0) {
        await fetch("/api/node-types/reorder", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ order: remaining }),
        });
      }
      onRefresh();
    } else {
      const data = await res.json();
      setError(data.error || "Silinirken hata olustu");
    }
  };

  const handleMove = async (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= sorted.length) return;

    const newOrder = sorted.map((nt, i) => {
      if (i === index) return { id: nt.id, sortOrder: targetIndex };
      if (i === targetIndex) return { id: nt.id, sortOrder: index };
      return { id: nt.id, sortOrder: i };
    });

    await fetch("/api/node-types/reorder", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ order: newOrder }),
    });
    onRefresh();
  };

  const handleEditSave = async (id: string) => {
    if (!editName.trim()) return;
    await fetch(`/api/node-types/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: editName.trim(), color: editColor }),
    });
    setEditingId(null);
    onRefresh();
  };

  const openInsert = (index: number) => {
    setInsertAtIndex(index);
    setNewName("");
    setNewColor("#3B82F6");
  };

  const renderInsertForm = (atIndex: number) => (
    <div className="flex gap-2 px-2 py-2 bg-blue-50 rounded-lg mx-1 my-1 border border-blue-200">
      <input
        type="text"
        value={newName}
        onChange={(e) => setNewName(e.target.value)}
        placeholder="Yeni seviye adi"
        className="flex-1 border border-gray-300 rounded px-2 py-1.5 text-sm outline-none focus:border-blue-500"
        autoFocus
        onKeyDown={(e) => {
          if (e.key === "Enter") handleAdd(atIndex);
          if (e.key === "Escape") setInsertAtIndex(null);
        }}
      />
      <input
        type="color"
        value={newColor}
        onChange={(e) => setNewColor(e.target.value)}
        className="w-8 h-8 rounded border border-gray-300 cursor-pointer"
      />
      <button
        onClick={() => handleAdd(atIndex)}
        className="px-2 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
      >
        <FiCheck size={14} />
      </button>
      <button
        onClick={() => setInsertAtIndex(null)}
        className="px-2 py-1 bg-gray-200 text-gray-600 rounded text-sm hover:bg-gray-300"
      >
        <FiXCircle size={14} />
      </button>
    </div>
  );

  const renderInsertButton = (atIndex: number) => (
    <button
      onClick={() => openInsert(atIndex)}
      className="w-full flex items-center justify-center gap-1 py-1 text-transparent hover:text-blue-500 transition-colors group"
    >
      <span className="w-12 h-px bg-transparent group-hover:bg-blue-300 transition-colors" />
      <FiPlus size={10} className="opacity-0 group-hover:opacity-100" />
      <span className="w-12 h-px bg-transparent group-hover:bg-blue-300 transition-colors" />
    </button>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-lg mx-4 p-6 max-h-[85vh] flex flex-col">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-lg font-semibold text-gray-800">
              Hiyerarsi Seviyeleri
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Seviyeleri ekleyin, siralayin, duzenleyin veya cikartin
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-500"
          >
            <FiX size={18} />
          </button>
        </div>

        {error && (
          <div className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg mb-3">
            {error}
          </div>
        )}

        {/* Hierarchy list */}
        <div className="flex-1 overflow-y-auto mb-4 border border-gray-100 rounded-lg">
          {sorted.map((nt, index) => (
            <div key={nt.id}>
              {/* Insert before button */}
              {insertAtIndex === index
                ? renderInsertForm(index)
                : renderInsertButton(index)}

              {/* Node type row */}
              <div className="flex items-center gap-2 px-3 py-2.5 hover:bg-gray-50 group">
                {/* Level number */}
                <span className="w-6 h-6 rounded-full bg-gray-100 text-[11px] font-bold text-gray-500 flex items-center justify-center flex-shrink-0">
                  {index + 1}
                </span>

                {/* Color dot */}
                <span
                  className="w-4 h-4 rounded-full flex-shrink-0 border border-white shadow-sm"
                  style={{ backgroundColor: nt.color }}
                />

                {/* Name or edit */}
                {editingId === nt.id ? (
                  <div className="flex-1 flex items-center gap-1">
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="flex-1 border border-gray-300 rounded px-2 py-1 text-sm outline-none focus:border-blue-500"
                      autoFocus
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleEditSave(nt.id);
                        if (e.key === "Escape") setEditingId(null);
                      }}
                    />
                    <input
                      type="color"
                      value={editColor}
                      onChange={(e) => setEditColor(e.target.value)}
                      className="w-7 h-7 rounded border border-gray-300 cursor-pointer"
                    />
                    <button
                      onClick={() => handleEditSave(nt.id)}
                      className="w-6 h-6 rounded flex items-center justify-center text-green-600 hover:bg-green-50"
                    >
                      <FiCheck size={13} />
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="w-6 h-6 rounded flex items-center justify-center text-gray-400 hover:bg-gray-100"
                    >
                      <FiX size={13} />
                    </button>
                  </div>
                ) : (
                  <>
                    <span className="flex-1 text-sm font-medium text-gray-700">
                      {nt.name}
                    </span>
                    <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => handleMove(index, "up")}
                        disabled={index === 0}
                        className="w-7 h-7 rounded flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed"
                        title="Yukari tasi"
                      >
                        <FiChevronUp size={14} />
                      </button>
                      <button
                        onClick={() => handleMove(index, "down")}
                        disabled={index === sorted.length - 1}
                        className="w-7 h-7 rounded flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed"
                        title="Asagi tasi"
                      >
                        <FiChevronDown size={14} />
                      </button>
                      <button
                        onClick={() => {
                          setEditingId(nt.id);
                          setEditName(nt.name);
                          setEditColor(nt.color);
                        }}
                        className="w-7 h-7 rounded flex items-center justify-center text-gray-400 hover:text-amber-600 hover:bg-amber-50"
                        title="Duzenle"
                      >
                        <FiEdit2 size={12} />
                      </button>
                      <button
                        onClick={() => handleDelete(nt.id, nt.name)}
                        className="w-7 h-7 rounded flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50"
                        title="Sil"
                      >
                        <FiTrash2 size={12} />
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          ))}

          {/* Insert at end */}
          {insertAtIndex === sorted.length
            ? renderInsertForm(sorted.length)
            : null}
        </div>

        {/* Add to end */}
        <button
          onClick={() => openInsert(sorted.length)}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 border-2 border-dashed border-gray-300 rounded-lg text-sm text-gray-500 hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
        >
          <FiPlus size={16} />
          Yeni Seviye Ekle
        </button>
      </div>
    </div>
  );
}
