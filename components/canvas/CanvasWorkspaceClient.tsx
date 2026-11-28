"use client";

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
  const [canCompileCode, setCanCompileCode] = useState(false);
  const [readinessStatus, setReadinessStatus] = useState<string>("");
  const [mql5Code, setMql5Code] = useState("");
  const [pineCode, setPineCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

      setStrategy(data.strategy);
      setNodes(data.nodes || []);
      setEdges(data.edges || []);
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

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 relative">
      <StrategyLoadingOverlay isLoading={loading} />

      <div className="max-w-6xl mx-auto space-y-6">
        <header className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              TradeaiWorkSpace Strategy Canvas
            </h1>
            <p className="text-sm text-slate-400">Workspace ID: {strategyId}</p>
          </div>
          {strategy && (
            <div className="flex items-center gap-3">
              <span
                className={`px-2.5 py-1 rounded text-xs font-semibold ${
                  canCompileCode
                    ? "bg-emerald-950 text-emerald-400 border border-emerald-800"
                    : "bg-amber-950 text-amber-400 border border-amber-800"
                }`}
              >
                {readinessStatus}
              </span>
              <button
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

        {nodes.length > 0 && (
          <div className="h-[420px] w-full rounded-lg border border-slate-800 bg-slate-900 overflow-hidden">
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              fitView
            >
              <Background color="#334155" gap={16} />
              <Controls />
              <MiniMap />
            </ReactFlow>
          </div>
        )}

        {strategy && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-lg bg-slate-900 border border-slate-800 space-y-2">
              <h2 className="font-semibold text-emerald-400">
                Validated Strategy Spec: {strategy.name}
              </h2>
              <p className="text-xs text-slate-400">
                Symbol: {strategy.symbol} | Timeframe: {strategy.timeframe} |
                Risk Alert: {strategy.risk.riskAlertPct}% (Alert-Only)
              </p>
              <pre className="text-xs bg-slate-950 p-3 rounded overflow-x-auto max-h-72">
                {JSON.stringify(strategy, null, 2)}
              </pre>
            </div>

            <div className="p-4 rounded-lg bg-slate-900 border border-slate-800 space-y-3">
              <h2 className="font-semibold text-blue-400">Compiled Code Output</h2>
              {mql5Code ? (
                <div className="space-y-3">
                  <div>
                    <span className="text-xs font-medium text-slate-400">
                      MetaTrader 5 (.mq5)
                    </span>
                    <pre className="text-xs bg-slate-950 p-3 rounded overflow-x-auto max-h-40 mt-1">
                      {mql5Code}
                    </pre>
                  </div>
                  <div>
                    <span className="text-xs font-medium text-slate-400">
                      TradingView Pine Script v6 (.pine)
                    </span>
                    <pre className="text-xs bg-slate-950 p-3 rounded overflow-x-auto max-h-40 mt-1">
                      {pineCode}
                    </pre>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-400">
                  {canCompileCode
                    ? 'Click "Compile MQL5 & Pine Script v6" above to generate non-repainting Expert Advisor and Pine Script code.'
                    : "Draft mode: specify concrete indicator entry conditions to unlock MQL5 and Pine Script compilation."}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}