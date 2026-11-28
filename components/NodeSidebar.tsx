'use client';

import React, { useState } from 'react';
import { NODE_LIBRARY, LibraryItem } from '../data/nodeLibrary';

interface NodeSidebarProps {
  onLoadTemplate: (templateId: string) => void;
  activeStepHint: string;
}

export const NodeSidebar: React.FC<NodeSidebarProps> = ({ onLoadTemplate, activeStepHint }) => {
  const [search, setSearch] = useState('');

  const onDragStart = (event: React.DragEvent, nodeTemplate: LibraryItem) => {
    event.dataTransfer.setData('application/reactflow', JSON.stringify(nodeTemplate));
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <aside className="w-80 bg-slate-950 border-r border-cyan-500/20 text-slate-100 flex flex-col h-full select-none">
      <div className="p-3 bg-cyan-950/40 border-b border-cyan-500/30">
        <div className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
          Next Recommended Step
        </div>
        <p className="text-xs text-slate-300 mt-1">{activeStepHint}</p>
      </div>

      <div className="p-3 border-b border-slate-800">
        <input
          type="text"
          placeholder="Search indicators, templates..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full px-3 py-1.5 text-sm bg-slate-900 border border-slate-700 rounded focus:outline-none focus:border-cyan-400"
        />
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-5">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-2">
            Starter Templates (Plug & Play)
          </h3>
          <div className="space-y-2">
            {NODE_LIBRARY.templates.map((tpl) => (
              <button
                key={tpl.id}
                onClick={() => onLoadTemplate(tpl.id)}
                className="w-full text-left p-2.5 rounded bg-slate-900/90 hover:bg-slate-800 border border-emerald-500/30 transition"
              >
                <div className="text-xs font-semibold text-emerald-300">{tpl.name}</div>
                <div className="text-[11px] text-slate-400 mt-0.5">{tpl.description}</div>
              </button>
            ))}
          </div>
        </div>

        {NODE_LIBRARY.categories.map((cat) => {
          const filtered = cat.items.filter((i) =>
            i.label.toLowerCase().includes(search.toLowerCase())
          );
          if (filtered.length === 0) return null;

          return (
            <div key={cat.title}>
              <div className="flex items-center justify-between mb-1.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  {cat.title}
                </h3>
              </div>
              <div className="space-y-1.5">
                {filtered.map((item) => (
                  <div
                    key={item.label}
                    draggable
                    onDragStart={(e) => onDragStart(e, item)}
                    className="p-2 rounded bg-slate-900 border border-slate-800 hover:border-cyan-400/60 hover:shadow-[0_0_12px_rgba(34,211,238,0.15)] cursor-grab text-xs flex items-center justify-between transition"
                  >
                    <span>{item.label}</span>
                    {item.isAdvanced && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">
                        PRO
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
};
