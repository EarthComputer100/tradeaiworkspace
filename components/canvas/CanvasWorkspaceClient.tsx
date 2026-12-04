"use client";


import { StrategyExportFlow } from "@/components/workspace/StrategyExportFlow";
import ProtectedCodePreview from "@/components/workspace/ProtectedCodePreview";
import React, { useState } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  type Node,
  type Edge,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { StrategyLoadingOverlay } from "@/components/strategyloadingoverlay";
import { ParsedStrategy } from "@/types/strategy";

interface CanvasWorkspaceClientProps {
  strategyId: string;
}

export default function CanvasWorkspaceClient({
  strategyId,
}: CanvasWorkspaceClientProps) {
  const [prompt, setPrompt] = useState("");
  const [strategy, setStrategy] = useState<ParsedStrategy | null>(null);
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [canCompileCode, setCanCompileCode] = useState(false);
  const [readinessStatus, setReadinessStatus] = useState<string>("");
  const [mql5Code, setMql5Code] = useState("");
  const [pineCode, setPineCode] = useState("");
  const [activeTab, setActiveTab] = useState<"mql5" | "pine">("mql5");
  const [copiedCode, setCopiedCode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedNode = nodes.find((n) => n.id === selectedNodeId) ?? null;

  async function handleParseStrategy(e: React.FormEvent) {
    e.preventDefault();
    if (!prompt.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/parse-strategy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ strategyId, prompt }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to parse strategy");
      }

      const nextNodes: Node[] = data.nodes || [];
      setStrategy(data.strategy);
      setNodes(nextNodes);
      setEdges(data.edges || []);
      setSelectedNodeId(nextNodes[0]?.id ?? null);
      setCanCompileCode(Boolean(data.canCompileCode));
      setReadinessStatus(data.readinessStatus || "VERIFIED_COMPLETE");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error parsing strategy");
    } finally {
      setLoading(false);
    }
  }

  async function handleExportCode() {
    if (!strategy || !canCompileCode) return;

    setExporting(true);
    setError(null);

    try {
      const res = await fetch("/api/export-strategy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ strategyId, strategy }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to compile strategy");
      }

      setMql5Code(data.mql5Code || "");
      setPineCode(data.pineCode || "");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error exporting code");
    } finally {
      setExporting(false);
    }
  }

  function handleSelectedNodeLabelChange(nextLabel: string) {
    if (!selectedNodeId) return;
    setNodes((prev) =>
      prev.map((node) =>
        node.id === selectedNodeId
          ? { ...node, data: { ...node.data, label: nextLabel } }
          : node
      )
    );
  }

  async function handleCopyActiveCode() {
    const snippet = activeTab === "mql5" ? mql5Code : pineCode;
    if (!snippet) return;
    await navigator.clipboard.writeText(snippet);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1500);
  }

  const activeSnippet = activeTab === "mql5" ? mql5Code : pineCode;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-6 relative">
      <StrategyLoadingOverlay isLoading={loading} />

      <div className="mx-auto max-w-7xl space-y-5">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              TradeaiWorkSpace Strategy Canvas
            </h1>
            <p className="text-sm text-slate-400">Workspace ID: {strategyId}</p>
          </div>
          {strategy && (
            <div className="flex items-center gap-3">
              <span
                className={
                  canCompileCode
                    ? "px-2.5 py-1 rounded text-xs font-semibold bg-emerald-950 text-emerald-400 border border-emerald-800"
                    : "px-2.5 py-1 rounded text-xs font-semibold bg-amber-950 text-amber-400 border border-amber-800"
                }
              >
                {readinessStatus}
              </span>
              <button
                type="button"
                onClick={handleExportCode}
                disabled={exporting || !canCompileCode}
                title={
                  !canCompileCode
                    ? "Add explicit indicator entry rules before compiling"
                    : "Compile MQL5 & Pine Script v6"
                }
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed font-medium text-sm"
              >
                {exporting ? "Compiling..." : "Compile MQL5 & Pine Script v6"}
              </button>
            </div>
          )}
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] gap-5 items-start">
          <div className="space-y-5 min-w-0">
            <form onSubmit={handleParseStrategy} className="space-y-3">
              <label className="block text-sm font-medium text-slate-300">
                Describe your trading rules, indicators, or paste strategy notes
              </label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                rows={4}
                placeholder="e.g., Buy XAUUSD on H1 when EMA 20 crosses above EMA 50 and RSI 14 is below 70. Stop loss 30 pips, take profit 60 pips, 5% drawdown alert..."
                className="w-full rounded-lg bg-slate-900 border border-slate-800 p-3 text-sm focus:outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                disabled={loading || !prompt.trim()}
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 font-medium text-sm"
              >
                {loading ? "Parsing with AI..." : "Parse Strategy Rules"}
              </button>
            </form>

            {error && (
              <div className="p-3 rounded-lg bg-red-950/60 border border-red-800 text-red-300 text-sm">
                {error}
              </div>
            )}

            <div className="h-[460px] w-full rounded-lg border border-slate-800 bg-slate-900 overflow-hidden">
              {nodes.length > 0 ? (
                <ReactFlow
                  nodes={nodes}
                  edges={edges}
                  onNodesChange={onNodesChange}
                  onEdgesChange={onEdgesChange}
                  onNodeClick={(_, node) => setSelectedNodeId(node.id)}
                  onPaneClick={() => setSelectedNodeId(null)}
                  fitView
                >
                  <Background color="#334155" gap={16} />
                  <Controls />
                  <MiniMap />
                </ReactFlow>
              ) : (
                <div className="flex h-full items-center justify-center p-6 text-center text-sm text-slate-400">
                  Parse a strategy prompt or load a workspace graph to inspect nodes on the canvas.
                </div>
              )}
            </div>
          </div>

          <aside className="rounded-xl border border-slate-800 bg-slate-900/90 p-4 space-y-4 text-xs lg:sticky lg:top-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <h2 className="font-semibold text-sm text-white">
                Inspector &amp; Compiled Output
              </h2>
              <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-[10px] text-slate-300">
                Non-Custodial
              </span>
            </div>

            <div className="rounded-lg border border-slate-800 bg-slate-950 p-3 space-y-2">
              <div className="font-semibold uppercase tracking-wider text-[10px] text-slate-400">
                Selected Node Inspector
              </div>
              {selectedNode ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>Type: {selectedNode.type || "default"}</span>
                    <span className="font-mono text-[10px]">{selectedNode.id}</span>
                  </div>
                  <label className="block text-[11px] text-slate-300">
                    Node Label
                    <input
                      type="text"
                      value={String((selectedNode.data as Record<string, unknown>)?.label ?? "")}
                      onChange={(e) => handleSelectedNodeLabelChange(e.target.value)}
                      className="mt-1 w-full rounded border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-100 focus:border-emerald-500 focus:outline-none"
                    />
                  </label>
                </div>
              ) : (
                <p className="text-[11px] text-slate-400">
                  Click a node on the canvas to inspect or rename it.
                </p>
              )}
            </div>

            <div className="rounded-lg border border-slate-800 bg-slate-950 p-3 space-y-1.5">
              <div className="font-semibold uppercase tracking-wider text-[10px] text-slate-400">
                Strategy Summary &amp; Risk Guardrail
              </div>
              {strategy ? (
                <div className="space-y-1 text-[11px] text-slate-300">
                  <p className="font-medium text-emerald-400">{strategy.name}</p>
                  <p>
                    Symbol: <span className="font-mono">{strategy.symbol}</span> ยท Timeframe:{" "}
                    <span className="font-mono">{strategy.timeframe}</span>
                  </p>
                  <p>
                    Drawdown Alert:{" "}
                    <span className="font-mono">{strategy.risk.riskAlertPct}%</span> (Informational Alert Only)
                  </p>
                </div>
              ) : (
                <p className="text-[11px] text-slate-400">
                  No parsed strategy loaded yet.
                </p>
              )}
            </div>

            <div className="rounded-lg border border-slate-800 bg-slate-950 p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold uppercase tracking-wider text-[10px] text-blue-400">
                  Compiled Code Output
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setActiveTab("mql5")}
                    className={
                      activeTab === "mql5"
                        ? "rounded px-2 py-0.5 font-mono text-[10px] bg-emerald-600 font-semibold text-white"
                        : "rounded px-2 py-0.5 font-mono text-[10px] bg-slate-800 text-slate-300"
                    }
                  >
                    MQL5 (.mq5)
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("pine")}
                    className={
                      activeTab === "pine"
                        ? "rounded px-2 py-0.5 font-mono text-[10px] bg-emerald-600 font-semibold text-white"
                        : "rounded px-2 py-0.5 font-mono text-[10px] bg-slate-800 text-slate-300"
                    }
                  >
                    Pine v6 (.pine)
                  </button>
                </div>
              </div>

              {activeSnippet ? (
                <div className="space-y-2">
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleCopyActiveCode}
                      className="rounded border border-slate-700 bg-slate-800 px-2 py-0.5 text-[10px] text-slate-200 hover:bg-slate-700"
                    >
                      {copiedCode ? "Copied" : "Copy Code"}
                    </button>
                  </div>
                  <pre className="max-h-72 overflow-auto rounded bg-slate-900 p-2.5 font-mono text-[11px] leading-relaxed text-slate-200">
                    {activeSnippet}
                  </pre>
                </div>
              ) : (
                <p className="text-[11px] text-slate-400">
                  {canCompileCode
                    ? 'Click "Compile MQL5 & Pine Script v6" to generate source code.'
                    : "Parse strategy rules with entry conditions to unlock MQL5 and Pine Script v6 compilation."}
                </p>
              )}
            </div>

            <div className="pt-3 border-t border-slate-800">
              <StrategyExportFlow
                nodes={nodes}
                edges={edges}
                onGraphPatched={(patchedNodes: typeof nodes, patchedEdges: typeof edges) => {
                  setNodes(patchedNodes);
                  setEdges(patchedEdges);
                }}
              />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
