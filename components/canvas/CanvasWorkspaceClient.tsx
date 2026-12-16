"use client";

import Link from "next/link";
import { CanvasRiskSchema } from "@/lib/guards/canvasRisk";
import { StrategyExportFlow } from "@/components/workspace/StrategyExportFlow";
import React, { useMemo, useState } from "react";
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
import { ParsedStrategy, Timeframe } from "@/types/strategy";

interface CanvasWorkspaceClientProps {
strategyId: string;
}

const TIMEFRAME_OPTIONS: Timeframe[] = ["M1", "M5", "M15", "M30", "H1", "H4", "D1", "W1"];

const exitIds = ["node-execution", "node-exit"];
const guardIds = ["node-risk-guardrail", "node-risk-guard"];

export default function CanvasWorkspaceClient({
strategyId,
}: CanvasWorkspaceClientProps) {
const [prompt, setPrompt] = useState("");
const [strategy, setStrategy] = useState<ParsedStrategy | null>(null);
const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [openHelpId, setOpenHelpId] = useState<string | null>(null);
const [advancedMode, setAdvancedMode] = useState(false);
const [selectedPairs, setSelectedPairs] = useState<string[]>(["XAUUSD", "GBPUSD"]);
const [customPairInput, setCustomPairInput] = useState("");
const [mtfFilterEnabled, setMtfFilterEnabled] = useState(true);
const [higherTimeframe, setHigherTimeframe] = useState<Timeframe>("H4");
const [extraIndicator, setExtraIndicator] = useState<"RSI" | "ADX" | "ATR">("RSI");
const [extraIndicatorPeriod, setExtraIndicatorPeriod] = useState(14);
const [mtfFilterRule, setMtfFilterRule] = useState<"HTF_CANDLE_AND_THRESHOLD" | "HTF_CANDLE_ONLY">("HTF_CANDLE_AND_THRESHOLD");
const [extraThreshold, setExtraThreshold] = useState<number>(50);
const [strategyVars, setStrategyVars] = useState<
  Array<{ id: string; name: string; value: string; scope: "Risk" | "Position" | "Filter" }>
>([
  { id: "var-1", name: "MaxOpenPositions", value: "3", scope: "Position" },
  { id: "var-2", name: "RiskPerTradePct", value: "1.0", scope: "Risk" },
]);
const [newVarName, setNewVarName] = useState("");
const [newVarValue, setNewVarValue] = useState("");
const [newVarScope, setNewVarScope] = useState<"Risk" | "Position" | "Filter">("Risk");
const [canCompileCode, setCanCompileCode] = useState(false);
const [readinessStatus, setReadinessStatus] = useState<string>("");
const [mql5Code, setMql5Code] = useState("");
const [pineCode, setPineCode] = useState("");
const [activeTab, setActiveTab] = useState<"mql5" | "pine">("mql5");
const [copiedCode, setCopiedCode] = useState(false);
const [loading, setLoading] = useState(false);
const [exporting, setExporting] = useState(false);
const [error, setError] = useState<string | null>(null);

const [riskAversionEnabled, setRiskAversionEnabled] = useState(true);
const [drawdownAlertPct, setDrawdownAlertPct] = useState(5);
const [alertPopup, setAlertPopup] = useState(true);
const [alertPush, setAlertPush] = useState(true);
const [alertEmail, setAlertEmail] = useState(false);

const [symbol, setSymbol] = useState("XAUUSD");
const [selectedTimeframe, setSelectedTimeframe] = useState<Timeframe>("H1");
const [maType, setMaType] = useState<"EMA" | "SMA">("EMA");
const [fastMaPeriod, setFastMaPeriod] = useState(20);
const [slowMaPeriod, setSlowMaPeriod] = useState(50);
const [stopLossPips, setStopLossPips] = useState(35);
const [takeProfitPips, setTakeProfitPips] = useState(70);


const activeAlertsCount = [alertPopup, alertPush, alertEmail].filter(Boolean).length;

const riskInputs = {
  stopLossPips, takeProfitPips, riskAlertPct: drawdownAlertPct,
  notifyPopup: alertPopup, notifyPush: alertPush, notifyEmail: alertEmail,
};
const riskCheck = CanvasRiskSchema.safeParse({ ...strategy?.risk, ...riskInputs });
const riskIssue = riskCheck.success ? null : riskCheck.error.issues.map(issue =>
  issue.path[0] === "stopLossPips" ? "Use a whole stop loss of 5–500 pips." :
  issue.path[0] === "takeProfitPips" ? "Use a whole take profit of 5–1,000 pips." :
  issue.message
).join(" ");
const [entrySnapshot, setEntrySnapshot] = useState("");
const [compiledSnapshot, setCompiledSnapshot] = useState("");
const entryKey = JSON.stringify([symbol, selectedTimeframe, maType, fastMaPeriod, slowMaPeriod]);
const parsed = nodes.some(n => n.id === "node-context");
const entryChanged = strategy && entryKey !== entrySnapshot;
const syncedStrategy = strategy && { ...strategy, risk: { ...strategy.risk, ...riskInputs } };

const displayNodes = nodes.map(node => {
  const guard = guardIds.includes(node.id);
  if (!guard && !exitIds.includes(node.id)) return node;
  const label = guard
    ? `ADX guard ${riskAversionEnabled ? "ON" : "OFF"} · ${drawdownAlertPct}% drawdown alert only`
    : `SL ${stopLossPips} pips · TP ${takeProfitPips} pips · ${activeAlertsCount} MT5 alerts`;
  return { ...node, data: { ...node.data, label }, style: guard ? {
    ...node.style, color: riskAversionEnabled ? "#6ee7b7" : "#fcd34d",
    background: riskAversionEnabled ? "#022c22" : "#451a03",
    border: riskAversionEnabled ? "1px solid #059669" : "1px solid #d97706",
  } : node.style };
});
const selectedNode = displayNodes.find(n => n.id === selectedNodeId);

const checklistItems = useMemo(() => {
const hasTimeframeNode = nodes.some(n => ["node-timeframe", "node-context"].includes(n.id));
const hasEntryNode = parsed
  ? nodes.filter(n => n.id.startsWith("node-entry-")).length ===
    (strategy?.entryLong.length ?? 0) + (strategy?.entryShort.length ?? 0) && canCompileCode
  : nodes.some(n => n.id === "node-ma-cross");
const hasRiskExitNode = riskCheck.success && nodes.some(n => exitIds.includes(n.id));
const hasGuardrailNode = nodes.some(n => guardIds.includes(n.id));

return [
  {
    id: "tf",
    label: `Timeframe Node (${selectedTimeframe})`,
    done: hasTimeframeNode,
    help: "Select a symbol and timeframe (e.g., XAUUSD on H1), then click Display on Canvas or parse a prompt with a timeframe.",
  },
  {
    id: "entry",
    label: parsed ? "Parsed entry rules" : `MA Crossover Entry Node (${maType} ${fastMaPeriod}/${slowMaPeriod})`,
    done: hasEntryNode,
    help: "Set Fast and Slow MA periods and click Display on Canvas, or parse a prompt containing entry conditions.",
  },
  {
    id: "exit",
    label: `Execution & SL/TP Node (${stopLossPips}/${takeProfitPips} pips)`,
    done: hasRiskExitNode,
    help: "Enter Stop Loss and Take Profit pips in the builder or include SL/TP values in your strategy prompt.",
  },
  {
    id: "guardrail",
    label: riskAversionEnabled ? "ADX guard enabled" : "ADX guard bypassed",
    done: hasGuardrailNode,
    help: "Click Display on Canvas or Parse Strategy Rules to place the TradeaiWorkSpace Risk Guard node on the canvas.",
  },
];
}, [
nodes, parsed, canCompileCode, riskCheck.success, riskAversionEnabled,
strategy,
selectedTimeframe,
maType,
fastMaPeriod,
slowMaPeriod,
stopLossPips,
takeProfitPips,
]);

const missingCount = checklistItems.filter((item) => !item.done).length;

const ready = canCompileCode && !entryChanged && missingCount === 0 && !loading;
const isPairNodeConnected = useMemo(
  () => edges.some((e) => e.source === "node-multi-pair" || e.target === "node-multi-pair"),
  [edges]
);
const isMtfNodeConnected = useMemo(
  () => edges.some((e) => e.source === "node-mtf-filter" || e.target === "node-mtf-filter"),
  [edges]
);
const isVarNodeConnected = useMemo(
  () => edges.some((e) => e.source === "node-variables" || e.target === "node-variables"),
  [edges]
);

function handleToggleNodeConnection(sourceId: string, targetId = "node-ma-cross") {
  const exists = edges.some(
    (e) => e.source === sourceId || e.target === sourceId
  );
  if (exists) {
    setEdges((prev) => prev.filter((e) => e.source !== sourceId && e.target !== sourceId));
    return;
  }
  const hasTarget = nodes.some((n) => n.id === targetId);
  const fallbackTarget = hasTarget ? targetId : nodes[0]?.id;
  if (!fallbackTarget) return;
  const edgeId = `edge-${sourceId}-${fallbackTarget}`;
  setEdges((prev) =>
    prev.some((e) => e.id === edgeId)
      ? prev
      : [
          ...prev,
          {
            id: edgeId,
            source: sourceId,
            target: fallbackTarget,
            animated: true,
          },
        ]
  );
}

const advancedConfig = useMemo(
  () => ({
    enabled: advancedMode && (isPairNodeConnected || isMtfNodeConnected || isVarNodeConnected),
    selectedPairs: isPairNodeConnected ? selectedPairs : [],
    mtfFilterEnabled: isMtfNodeConnected && mtfFilterEnabled,
    higherTimeframe,
    extraIndicator,
    extraIndicatorPeriod,
    strategyVars: isVarNodeConnected ? strategyVars : [],
  }),
  [
    advancedMode,
    isPairNodeConnected,
    isMtfNodeConnected,
    isVarNodeConnected,
    selectedPairs,
    mtfFilterEnabled,
    higherTimeframe,
    extraIndicator,
    extraIndicatorPeriod,
    strategyVars,
  ]
);

const compileKey = JSON.stringify([syncedStrategy, riskAversionEnabled, entryKey, advancedConfig]);

function togglePresetPair(pair: string) {
  const clean = pair.trim().toUpperCase();
  if (!clean) return;
  setSelectedPairs((prev) =>
    prev.includes(clean) ? (prev.length > 1 ? prev.filter((p) => p !== clean) : prev) : [...prev, clean]
  );
}

function handleAddCustomPair() {
  const clean = customPairInput.trim().toUpperCase().replace(/[^A-Z0-9._-]/g, "");
  if (!clean) return;
  if (!selectedPairs.includes(clean)) {
    setSelectedPairs((prev) => [...prev, clean]);
  }
  setCustomPairInput("");
}

function handleAddStrategyVar() {
  const cleanName = newVarName.trim().replace(/[^A-Za-z0-9_]/g, "");
  const cleanVal = newVarValue.trim();
  if (!cleanName || !cleanVal) return;
  setStrategyVars((prev) => [
    ...prev,
    { id: `var-${Date.now()}`, name: cleanName, value: cleanVal, scope: newVarScope },
  ]);
  setNewVarName("");
  setNewVarValue("");
}

function handleUpdateStrategyVarValue(id: string, value: string) {
  setStrategyVars((prev) =>
    prev.map((v) => (v.id === id ? { ...v, value } : v))
  );
}

function handleRemoveStrategyVar(id: string) {
  setStrategyVars((prev) => prev.filter((v) => v.id !== id));
}

function handleDisplayOnCanvas() {
if (riskIssue || !symbol.trim() || fastMaPeriod >= slowMaPeriod) {
  setError(riskIssue || "Enter a symbol and set the fast period below the slow period.");
  return;
}
const safeFast = fastMaPeriod;
const safeSlow = slowMaPeriod;
setEntrySnapshot(entryKey);

const builtNodes: Node[] = [
  {
    id: "node-timeframe",
    position: { x: 60, y: 40 },
    data: { label: `1. Market & Timeframe: ${symbol} (${selectedTimeframe})` },
    style: {
      background: "#0f172a",
      color: "#f8fafc",
      border: "1px solid #334155",
      borderRadius: "10px",
      padding: "10px 14px",
      fontSize: "12px",
      width: 250,
    },
  },
  {
    id: "node-ma-cross",
    position: { x: 60, y: 165 },
    data: {
      label: `2. Entry Trigger: ${maType}(${safeFast}) x ${maType}(${safeSlow}) Crossover`,
    },
    style: {
      background: "#0f172a",
      color: "#38bdf8",
      border: "1px solid #0284c7",
      borderRadius: "10px",
      padding: "10px 14px",
      fontSize: "12px",
      width: 250,
    },
  },
  {
    id: "node-execution",
    position: { x: 60, y: 295 },
    data: {
      label: `3. Execution & Alerts: SL ${stopLossPips}p / TP ${takeProfitPips}p | ${drawdownAlertPct}% DD (${activeAlertsCount} Alerts)`,
    },
    style: {
      background: "#0f172a",
      color: "#e2e8f0",
      border: "1px solid #475569",
      borderRadius: "10px",
      padding: "10px 14px",
      fontSize: "12px",
      width: 250,
    },
  },
  {
    id: "node-risk-guardrail",
    position: { x: 375, y: 40 },
    connectable: false,
    data: {
      label: `TradeaiWorkSpace Risk Guard: ${
        riskAversionEnabled ? "ACTIVE (Volatility Filter ON)" : "BYPASSED (Filter OFF)"
      }`,
    },
    style: {
      background: riskAversionEnabled ? "#022c22" : "#1e293b",
      color: riskAversionEnabled ? "#6ee7b7" : "#94a3b8",
      border: riskAversionEnabled
        ? "1.5px solid #10b981"
        : "1px dashed #64748b",
      borderRadius: "10px",
      padding: "12px 14px",
      fontSize: "12px",
      width: 260,
    },
  },
  ...(advancedMode
    ? [
        {
          id: "node-multi-pair",
          position: { x: 375, y: 155 },
          data: {
            label: `[${isPairNodeConnected ? "CONNECTED" : "UNCONNECTED"}] Multi-Pair Basket (${selectedPairs.length}): ${selectedPairs.join(", ")}`,
          },
          style: {
            background: "#0f172a",
            color: "#c4b5fd",
            border: isPairNodeConnected ? "1.5px solid #8b5cf6" : "1px dashed #7c3aed",
            borderRadius: "10px",
            padding: "10px 14px",
            fontSize: "12px",
            width: 275,
          },
        },
        ...(mtfFilterEnabled
          ? [
              {
                id: "node-mtf-filter",
                position: { x: 375, y: 260 },
                data: {
                  label: `[${isMtfNodeConnected ? "CONNECTED" : "UNCONNECTED"}] MTF Bias Filter: ${higherTimeframe} + ${extraIndicator}(${extraIndicatorPeriod})`,
                },
                style: {
                  background: "#0f172a",
                  color: "#f59e0b",
                  border: isMtfNodeConnected ? "1.5px solid #f59e0b" : "1px dashed #d97706",
                  borderRadius: "10px",
                  padding: "10px 14px",
                  fontSize: "12px",
                  width: 275,
                },
              },
            ]
          : []),
        {
          id: "node-variables",
          position: { x: 375, y: mtfFilterEnabled ? 365 : 260 },
          data: {
            label: `[${isVarNodeConnected ? "CONNECTED" : "UNCONNECTED"}] Variable Node (${strategyVars.length}): ${
              strategyVars.map((v) => `${v.name}=${v.value}`).join(", ") || "None"
            }`,
          },
          style: {
            background: "#0f172a",
            color: "#67e8f9",
            border: isVarNodeConnected ? "1.5px solid #22d3ee" : "1px dashed #0891b2",
            borderRadius: "10px",
            padding: "10px 14px",
            fontSize: "12px",
            width: 275,
          },
        },
      ]
    : []),
];

const builtEdges: Edge[] = [
  {
    id: "edge-tf-ma",
    source: "node-timeframe",
    target: "node-ma-cross",
    animated: true,
    style: { stroke: "#38bdf8" },
  },
  {
    id: "edge-ma-exec",
    source: "node-ma-cross",
    target: "node-execution",
    animated: true,
    style: { stroke: "#38bdf8" },
  },
];

const builtStrategy: ParsedStrategy = {
  name: `${symbol}_${maType}_${safeFast}_${safeSlow}_${selectedTimeframe}`,
  symbol,
  timeframe: selectedTimeframe,
  logicCombinator: "AND",
  magicNumber: 202612,
  entryLong: [
    {
      id: "rule-ma-cross-long",
      indicator: maType,
      operator: "CROSSES_ABOVE",
      params: { period: safeFast, timeframe: selectedTimeframe, appliedPrice: "CLOSE", shift: 1 },
      compareTo: {
        source: maType,
        params: { period: safeSlow, timeframe: selectedTimeframe, appliedPrice: "CLOSE", shift: 1 },
      },
    },
  ],
  entryShort: [
    {
      id: "rule-ma-cross-short",
      indicator: maType,
      operator: "CROSSES_BELOW",
      params: { period: safeFast, timeframe: selectedTimeframe, appliedPrice: "CLOSE", shift: 1 },
      compareTo: {
        source: maType,
        params: { period: safeSlow, timeframe: selectedTimeframe, appliedPrice: "CLOSE", shift: 1 },
      },
    },
  ],
  exitLong: [],
  exitShort: [],
  risk: {
    lotSize: 0.05,
    stopLossPips,
    takeProfitPips,
    trailingStopPips: 0,
    maxSpreadPips: 3,
    riskAlertPct: drawdownAlertPct,
    notifyPush: alertPush,
    notifyEmail: alertEmail,
  },
};

setNodes(builtNodes);
setEdges(builtEdges);
setStrategy(builtStrategy);
setCanCompileCode(true);
setReadinessStatus("VERIFIED_COMPLETE");
setSelectedNodeId("node-risk-guardrail");
setError(null);
}

async function handleParseStrategy(e: React.FormEvent) {
e.preventDefault();
if (!prompt.trim()) return;

setLoading(true);
setError(null);

try {
  const res = await fetch("/api/parse-strategy", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      strategyId,
      prompt,
      drawdownAlertPct,
      riskAversionEnabled,
    }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || "Failed to parse strategy");
  }

  const nextNodes: Node[] = data.nodes || [];
  const next: ParsedStrategy = data.strategy;
  setSymbol(next.symbol);
  setSelectedTimeframe(next.timeframe);
  setEntrySnapshot(JSON.stringify([next.symbol, next.timeframe, maType, fastMaPeriod, slowMaPeriod]));
  setStopLossPips(next.risk.stopLossPips);
  setTakeProfitPips(next.risk.takeProfitPips);
  setDrawdownAlertPct(next.risk.riskAlertPct);
  setAlertPopup(next.risk.notifyPopup ?? true);
  setAlertPush(next.risk.notifyPush);
  setAlertEmail(next.risk.notifyEmail);
  setStrategy(next);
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
if (!syncedStrategy || !ready) return;
if (!riskAversionEnabled && !window.confirm("ADX Risk Guard is off. Compile without filtering new entries by trend strength?")) return;

setExporting(true);
setError(null);

try {
  const res = await fetch("/api/export-strategy", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      strategyId,
      strategy: syncedStrategy,
      advancedConfig,
      riskAversionEnabled,
    }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || "Failed to compile strategy");
  }

  setCompiledSnapshot(compileKey);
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
const snippet = activeSnippet;
if (!snippet) return;
await navigator.clipboard.writeText(snippet);
setCopiedCode(true);
setTimeout(() => setCopiedCode(false), 1500);
}

const activeSnippet = ready && compiledSnapshot === compileKey ? (activeTab === "mql5" ? mql5Code : pineCode) : "";

return (
<div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-6 relative">
  <StrategyLoadingOverlay isLoading={loading} />

  <div className="mx-auto max-w-7xl space-y-5">
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
      <div>
        <Link href="/workspace" className="text-sm text-teal-300 hover:underline">← Dashboard</Link>
        <h1 className="text-2xl font-bold tracking-tight">
          TradeaiWorkSpace Strategy Canvas
        </h1>
        <p className="text-sm text-slate-400">{strategyId === "new" ? "Unsaved draft · Copy generated code before leaving" : `Workspace ID: ${strategyId}`}</p>
      </div>
      {strategy && (
        <div className="flex items-center gap-3">
          <span
            className={
              ready
                ? "px-2.5 py-1 rounded text-xs font-semibold bg-emerald-950 text-emerald-400 border border-emerald-800"
                : "px-2.5 py-1 rounded text-xs font-semibold bg-amber-950 text-amber-400 border border-amber-800"
            }
          >
            {ready ? (riskAversionEnabled ? readinessStatus : "GUARD OFF") : "REVIEW SETTINGS"}
          </span>
          <button
            type="button"
            onClick={handleExportCode}
            disabled={exporting || !ready}
            className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed font-medium text-sm"
          >
            {exporting ? "Compiling..." : "Compile MQL5 & Pine Script v6"}
          </button>
        </div>
      )}
    </header>
    {entryChanged && <p role="status" className="text-sm text-amber-300">Entry settings changed. Display the crossover on the Canvas or parse your rules again before compiling.</p>}
    {riskIssue && <p role="alert" className="text-sm text-rose-300">{riskIssue}</p>}
    {!riskAversionEnabled && <p role="status" className="text-sm text-amber-300">Risk Guard is off. New entries skip the ADX filter. Drawdown alerts remain active.</p>}

    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_390px] gap-5 items-start">
      <div className="space-y-5 min-w-0">
        <form onSubmit={handleParseStrategy} className="space-y-3">
          <label className="block text-sm font-medium text-slate-300">
            Describe your trading rules, indicators, or paste strategy notes
          </label>
          <p className="text-sm text-slate-300">Parsing uses 5 credits when the response contains entry rules. Drafts without entries are free.</p>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={3}
            placeholder="e.g., Buy XAUUSD on H1 when EMA 20 crosses above EMA 50. Stop loss 35 pips, take profit 70 pips, 5% drawdown alert..."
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
              nodes={displayNodes}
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
              Configure your Moving Average &amp; Risk Guardrail on the right and click &ldquo;Display on Canvas&rdquo;, or parse a prompt above.
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                Canvas Node Checklist
              </h3>
              <span
                className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                  missingCount === 0
                    ? "bg-emerald-950 text-emerald-400 border border-emerald-800"
                    : "bg-amber-950 text-amber-300 border border-amber-800"
                }`}
              >
                {missingCount === 0 ? "All Nodes Ready" : `${missingCount} Missing`}
              </span>
            </div>
            <ul className="space-y-1.5 text-xs">
              {checklistItems.map((item) => {
                const isOpen = openHelpId === item.id;
                return (
                  <li
                    key={item.id}
                    className="group relative rounded border border-slate-800 bg-slate-950 px-2.5 py-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={item.done ? "text-slate-200" : "text-slate-400"}>
                        {item.done ? "[x]" : "[ ]"} {item.label}
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span
                          className={`text-[10px] font-mono ${
                            item.done ? "text-emerald-400" : "text-rose-400"
                          }`}
                        >
                          {item.done ? "READY" : "MISSING"}
                        </span>
                        <button
                          type="button"
                          aria-label={`How to complete ${item.label}`}
                          aria-expanded={isOpen}
                          onClick={() =>
                            setOpenHelpId((prev) => (prev === item.id ? null : item.id))
                          }
                          className="flex h-4 w-4 items-center justify-center rounded-full border border-slate-700 bg-slate-900 font-mono text-[10px] text-slate-300 hover:border-sky-400 hover:text-sky-300"
                        >
                          ?
                        </button>
                      </div>
                    </div>
                    <div
                      className={`mt-1.5 rounded border border-sky-500/30 bg-slate-900/95 px-2.5 py-1.5 text-[11px] leading-relaxed text-sky-200 ${
                        isOpen ? "block" : "hidden group-hover:block"
                      }`}
                    >
                      {item.help}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                What Your Robot Will Do
              </h3>
              <span className="text-[10px] font-mono text-slate-400">
                Non-Custodial
              </span>
            </div>
            <div className="text-xs leading-relaxed text-slate-300">
              {parsed ? `Uses parsed entry rules for ${strategy?.symbol} on ${strategy?.timeframe}.`
                : `Trades the ${maType} ${fastMaPeriod}/${slowMaPeriod} crossover on ${symbol} (${selectedTimeframe}).`}{" "}
              <strong>{stopLossPips} pips SL · {takeProfitPips} pips TP.</strong>{" "}
              {riskAversionEnabled
                ? "New entries require ADX(7) above 35 on H4 and above 50 on H1."
                : "TradeaiWorkSpace Risk Guard is OFF (unfiltered custom signal execution)."}{" "}
              Triggers <strong>{activeAlertsCount} alert channel(s)</strong> if drawdown reaches{" "}
              <strong>{drawdownAlertPct}%</strong> (informational alert only; open positions are never force-closed).
          {advancedMode && (
            <div className="space-y-3 pt-2 border-t border-slate-800/80">
              {/* 1. Multi-Pair Basket */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="text-slate-200 font-medium">1. Multi-Pair Basket</span>
                  <div className="flex items-center gap-1.5">
                    <span className={`font-mono text-[10px] ${isPairNodeConnected ? "text-emerald-400" : "text-amber-400"}`}>
                      {isPairNodeConnected ? "CONNECTED" : "UNCONNECTED"}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleToggleNodeConnection("node-multi-pair", "node-ma-cross")}
                      className="rounded border border-violet-500/40 bg-violet-950/60 px-1.5 py-0.5 font-mono text-[9px] text-violet-200 hover:bg-violet-900"
                    >
                      {isPairNodeConnected ? "Unlink" : "Connect"}
                    </button>
                  </div>
                </div>
                <p className="text-[10px] leading-snug text-slate-400">
                  Connected pairs appear in source comments. Execution uses the chart symbol.
                </p>
                <div className="flex flex-wrap gap-1">
                  {["XAUUSD", "GBPUSD", "USDJPY", "EURUSD", "US30"].map((pair) => {
                    const active = selectedPairs.includes(pair);
                    return (
                      <button
                        key={pair}
                        type="button"
                        onClick={() => togglePresetPair(pair)}
                        className={`rounded px-2 py-0.5 font-mono text-[10px] border ${
                          active
                            ? "bg-violet-950 text-violet-200 border-violet-500"
                            : "bg-slate-900 text-slate-400 border-slate-800"
                        }`}
                      >
                        {pair}
                      </button>
                    );
                  })}
                </div>
                <div className="flex flex-wrap gap-1 pt-0.5">
                  {selectedPairs.map((pair) => (
                    <span
                      key={pair}
                      className="inline-flex items-center gap-1 rounded border border-violet-500/40 bg-violet-950/50 px-1.5 py-0.5 font-mono text-[10px] text-violet-200"
                    >
                      {pair}
                      {selectedPairs.length > 1 && (
                        <button
                          type="button"
                          onClick={() => togglePresetPair(pair)}
                          aria-label={`Remove ${pair}`}
                          className="text-violet-300 hover:text-white"
                        >
                          x
                        </button>
                      )}
                    </span>
                  ))}
                </div>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    placeholder="Add custom pair (e.g. DE40)"
                    value={customPairInput}
                    onChange={(e) => setCustomPairInput(e.target.value.toUpperCase())}
                    className="w-full rounded border border-slate-800 bg-slate-900 px-2 py-1 font-mono text-[11px] text-slate-100"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomPair}
                    className="rounded bg-violet-600 hover:bg-violet-500 px-2.5 py-1 text-[10px] font-semibold text-white shrink-0"
                  >
                    + Pair
                  </button>
                </div>
              </div>

              {/* 2. Multi-Timeframe & Indicator Confirmation */}
              <div className="space-y-2 pt-2 border-t border-slate-800/80">
                <div className="flex items-center justify-between gap-2 text-[11px] text-slate-200 font-medium">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={mtfFilterEnabled}
                      onChange={(e) => setMtfFilterEnabled(e.target.checked)}
                      className="accent-violet-500"
                    />
                    <span>2. Multi-Timeframe &amp; Indicator Filter</span>
                  </label>
                  <div className="flex items-center gap-1.5">
                    <span className={`font-mono text-[10px] ${isMtfNodeConnected ? "text-emerald-400" : "text-amber-400"}`}>
                      {isMtfNodeConnected ? "CONNECTED" : "UNCONNECTED"}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleToggleNodeConnection("node-mtf-filter", "node-ma-cross")}
                      className="rounded border border-amber-500/40 bg-amber-950/60 px-1.5 py-0.5 font-mono text-[9px] text-amber-200 hover:bg-amber-900"
                    >
                      {isMtfNodeConnected ? "Unlink" : "Connect"}
                    </button>
                  </div>
                </div>
                <p className="text-[10px] leading-snug text-slate-400">
                  Function: Evaluates higher-TF candle direction &amp; {extraIndicator}({extraIndicatorPeriod}) filter. Connect to gate entries.
                </p>

                {mtfFilterEnabled && (
                  <div className="space-y-2">
                    <div className="grid grid-cols-3 gap-1.5">
                      <label className="block text-[10px] text-slate-400">
                        Higher TF
                        <select
                          value={higherTimeframe}
                          onChange={(e) => setHigherTimeframe(e.target.value as Timeframe)}
                          className="mt-1 w-full rounded border border-slate-800 bg-slate-900 px-1.5 py-1 font-mono text-[11px] text-slate-100"
                        >
                          {TIMEFRAME_OPTIONS.map((tf) => (
                            <option key={tf} value={tf}>
                              {tf}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="block text-[10px] text-slate-400">
                        Indicator
                        <select
                          value={extraIndicator}
                          onChange={(e) =>
                            setExtraIndicator(e.target.value as "RSI" | "ADX" | "ATR")
                          }
                          className="mt-1 w-full rounded border border-slate-800 bg-slate-900 px-1.5 py-1 font-mono text-[11px] text-slate-100"
                        >
                          <option value="RSI">RSI</option>
                          <option value="ADX">ADX</option>
                          <option value="ATR">ATR</option>
                        </select>
                      </label>
                      <label className="block text-[10px] text-slate-400">
                        Period
                        <input
                          type="number"
                          min={2}
                          max={200}
                          value={extraIndicatorPeriod}
                          onChange={(e) => setExtraIndicatorPeriod(Number(e.target.value))}
                          className="mt-1 w-full rounded border border-slate-800 bg-slate-900 px-1.5 py-1 font-mono text-[11px] text-slate-100"
                        />
                      </label>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <label className="block text-[10px] text-slate-400">
                        Filter Mode
                        <select
                          value={mtfFilterRule}
                          onChange={(e) =>
                            setMtfFilterRule(
                              e.target.value as "HTF_CANDLE_AND_THRESHOLD" | "HTF_CANDLE_ONLY"
                            )
                          }
                          className="mt-1 w-full rounded border border-slate-800 bg-slate-900 px-1.5 py-1 font-mono text-[10px] text-slate-100"
                        >
                          <option value="HTF_CANDLE_AND_THRESHOLD">HTF Bias + Threshold</option>
                          <option value="HTF_CANDLE_ONLY">HTF Candle Bias Only</option>
                        </select>
                      </label>
                      <label className="block text-[10px] text-slate-400">
                        Threshold ({extraIndicator})
                        <input
                          type="number"
                          step="0.5"
                          value={extraThreshold}
                          onChange={(e) => setExtraThreshold(Number(e.target.value))}
                          className="mt-1 w-full rounded border border-slate-800 bg-slate-900 px-1.5 py-1 font-mono text-[11px] text-slate-100"
                        />
                      </label>
                    </div>
                  </div>
                )}
              </div>

              {/* 3. Variable Nodes */}
              <div className="space-y-1.5 pt-2 border-t border-slate-800/80">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="text-slate-200 font-medium">3. Variable Nodes</span>
                  <div className="flex items-center gap-1.5">
                    <span className={`font-mono text-[10px] ${isVarNodeConnected ? "text-emerald-400" : "text-amber-400"}`}>
                      {isVarNodeConnected ? "CONNECTED" : "UNCONNECTED"}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleToggleNodeConnection("node-variables", "node-execution")}
                      className="rounded border border-cyan-500/40 bg-cyan-950/60 px-1.5 py-0.5 font-mono text-[9px] text-cyan-200 hover:bg-cyan-900"
                    >
                      {isVarNodeConnected ? "Unlink" : "Connect"}
                    </button>
                  </div>
                </div>
                <p className="text-[10px] leading-snug text-slate-400">
                  Connected variables appear as source comments. They do not change position sizing.
                </p>
                <div className="space-y-1">
                  {strategyVars.map((v) => (
                    <div
                      key={v.id}
                      className="flex items-center justify-between gap-1.5 rounded border border-slate-800 bg-slate-900 px-2 py-1 font-mono text-[10px]"
                    >
                      <span className="rounded bg-cyan-950 px-1.5 py-0.5 text-[9px] text-cyan-300 shrink-0">
                        {v.scope}
                      </span>
                      <span className="text-cyan-200 truncate">{v.name}</span>
                      <input
                        type="text"
                        value={v.value}
                        onChange={(e) => handleUpdateStrategyVarValue(v.id, e.target.value)}
                        aria-label={`Value for ${v.name}`}
                        className="w-16 rounded border border-slate-700 bg-slate-950 px-1.5 py-0.5 text-right text-[10px] text-slate-100"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveStrategyVar(v.id)}
                        className="text-slate-400 hover:text-rose-300 px-1"
                        aria-label={`Remove variable ${v.name}`}
                      >
                        x
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-1">
                  <input
                    type="text"
                    placeholder="VarName"
                    value={newVarName}
                    onChange={(e) => setNewVarName(e.target.value)}
                    className="w-2/5 rounded border border-slate-800 bg-slate-900 px-1.5 py-1 font-mono text-[10px] text-slate-100"
                  />
                  <input
                    type="text"
                    placeholder="Value"
                    value={newVarValue}
                    onChange={(e) => setNewVarValue(e.target.value)}
                    className="w-1/4 rounded border border-slate-800 bg-slate-900 px-1.5 py-1 font-mono text-[10px] text-slate-100"
                  />
                  <select
                    value={newVarScope}
                    onChange={(e) =>
                      setNewVarScope(e.target.value as "Risk" | "Position" | "Filter")
                    }
                    className="rounded border border-slate-800 bg-slate-900 px-1 py-1 font-mono text-[10px] text-slate-200"
                  >
                    <option value="Risk">Risk</option>
                    <option value="Position">Pos</option>
                    <option value="Filter">Filter</option>
                  </select>
                  <button
                    type="button"
                    onClick={handleAddStrategyVar}
                    className="rounded bg-cyan-600 hover:bg-cyan-500 px-2 py-1 text-[10px] font-semibold text-slate-950 shrink-0"
                  >
                    Add
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={handleDisplayOnCanvas}
                className="w-full rounded-lg border border-violet-400/40 bg-violet-950/60 hover:bg-violet-900/70 py-1.5 font-semibold text-[11px] text-violet-200 transition-colors"
              >
                Sync Advanced Nodes to Canvas
              </button>
            </div>
          )}
            </div>
          </div>
        </div>
      </div>

      <aside className="rounded-xl border border-slate-800 bg-slate-900/90 p-4 space-y-4 text-xs lg:sticky lg:top-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
          <h2 className="font-semibold text-sm text-white">
            Strategy &amp; Risk Guardrail Studio
          </h2>
          <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-[10px] text-slate-300">
            Non-Custodial
          </span>
        </div>

        <div className="rounded-lg border border-emerald-500/30 bg-slate-950 p-3 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-semibold uppercase tracking-wider text-[10px] text-emerald-400">
                  TradeaiWorkSpace Risk Guard
                </span>
                <span
                  className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                    riskAversionEnabled
                      ? "bg-emerald-950 text-emerald-300 border border-emerald-800"
                      : "bg-slate-800 text-slate-400 border border-slate-700"
                  }`}
                >
                  {riskAversionEnabled ? "ON" : "OFF"}
                </span>
              </div>
              <p className="mt-1 text-[11px] text-slate-400 leading-relaxed">
                Uses closed H4 and H1 bars to check trend strength before new entries. Exits remain active.
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={riskAversionEnabled}
              aria-label="Toggle TradeaiWorkSpace Risk Guard"
              onClick={() => setRiskAversionEnabled((prev) => !prev)}
              className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                riskAversionEnabled ? "bg-emerald-600" : "bg-slate-700"
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  riskAversionEnabled ? "translate-x-4" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-300">Drawdown Alert Threshold</span>
              <span className="font-mono font-semibold text-emerald-400">
                {drawdownAlertPct}% (Alert Only)
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={15}
              step={0.5}
              value={drawdownAlertPct}
              onChange={(e) => setDrawdownAlertPct(Number(e.target.value))}
              className="w-full accent-emerald-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-500 font-mono">
              <span>1% Tight</span>
              <span>5% Default</span>
              <span>15% Wide</span>
            </div>
          </div>

          <div className="space-y-1.5 pt-1 border-t border-slate-800/80">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-300 font-medium">MT5 drawdown alerts</span>
              <span className="font-mono text-[10px] text-slate-400">
                {activeAlertsCount}/3 Enabled
              </span>
            </div>
            <label className="flex items-center justify-between rounded bg-slate-900 px-2.5 py-1.5 cursor-pointer">
              <span className="text-slate-300">1. Terminal Popup &amp; Sound Alert</span>
              <input
                type="checkbox"
                checked={alertPopup}
                onChange={(e) => setAlertPopup(e.target.checked)}
                className="accent-emerald-500"
              />
            </label>
            <label className="flex items-center justify-between rounded bg-slate-900 px-2.5 py-1.5 cursor-pointer">
              <span className="text-slate-300">2. Mobile Push Notification</span>
              <input
                type="checkbox"
                checked={alertPush}
                onChange={(e) => setAlertPush(e.target.checked)}
                className="accent-emerald-500"
              />
            </label>
            <label className="flex items-center justify-between rounded bg-slate-900 px-2.5 py-1.5 cursor-pointer">
              <span className="text-slate-300">3. Email drawdown alert</span>
              <input
                type="checkbox"
                checked={alertEmail}
                onChange={(e) => setAlertEmail(e.target.checked)}
                className="accent-emerald-500"
              />
            </label>
          </div>

          <div className="rounded border border-slate-800 bg-slate-900/80 p-2 space-y-1">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-400">Planned reward per unit risk</span>
              <strong className="text-slate-100">{riskIssue ? "—" : (takeProfitPips / stopLossPips).toFixed(2) + "R"}</strong>
            </div>
            <p className="text-[11px] text-slate-400">Target distance divided by stop distance, before costs. Account loss depends on size and pip value. Set up TradingView alerts separately.</p>
            {riskIssue && <p className="text-rose-300">{riskIssue}</p>}
          </div>
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-950 p-3 space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-semibold uppercase tracking-wider text-[10px] text-sky-400">
              Moving Average Crossover &amp; Timeframe
            </span>
            <select
              value={maType}
              onChange={(e) => setMaType(e.target.value as "EMA" | "SMA")}
              className="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 font-mono text-[11px] text-slate-200"
            >
              <option value="EMA">EMA</option>
              <option value="SMA">SMA</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <label className="block text-[11px] text-slate-300">
              Symbol
              <input
                type="text"
                value={symbol}
                onChange={(e) => setSymbol(e.target.value.toUpperCase())}
                className="mt-1 w-full rounded border border-slate-800 bg-slate-900 px-2 py-1 font-mono text-xs text-slate-100"
              />
            </label>

            <label className="block text-[11px] text-slate-300">
              Timeframe
              <select
                value={selectedTimeframe}
                onChange={(e) => setSelectedTimeframe(e.target.value as Timeframe)}
                className="mt-1 w-full rounded border border-slate-800 bg-slate-900 px-2 py-1 font-mono text-xs text-slate-100"
              >
                {TIMEFRAME_OPTIONS.map((tf) => (
                  <option key={tf} value={tf}>
                    {tf}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[11px]">
              <span className="text-slate-300">Fast {maType} Period</span>
              <span className="font-mono text-sky-400">{fastMaPeriod}</span>
            </div>
            <input
              type="range"
              min={5}
              max={100}
              step={1}
              value={fastMaPeriod}
              onChange={(e) => setFastMaPeriod(Number(e.target.value))}
              className="w-full accent-sky-500 cursor-pointer"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[11px]">
              <span className="text-slate-300">Slow {maType} Period</span>
              <span className="font-mono text-sky-400">{slowMaPeriod}</span>
            </div>
            <input
              type="range"
              min={10}
              max={250}
              step={1}
              value={slowMaPeriod}
              onChange={(e) => setSlowMaPeriod(Number(e.target.value))}
              className="w-full accent-sky-500 cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <label className="block text-[11px] text-slate-300">
              Stop Loss (Pips)
              <input
                type="number"
                min={5}
                max={500}
                value={stopLossPips}
                onChange={(e) => setStopLossPips(Number(e.target.value))}
                className="mt-1 w-full rounded border border-slate-800 bg-slate-900 px-2 py-1 font-mono text-xs text-slate-100"
              />
            </label>
            <label className="block text-[11px] text-slate-300">
              Take Profit (Pips)
              <input
                type="number"
                min={5}
                max={1000}
                value={takeProfitPips}
                onChange={(e) => setTakeProfitPips(Number(e.target.value))}
                className="mt-1 w-full rounded border border-slate-800 bg-slate-900 px-2 py-1 font-mono text-xs text-slate-100"
              />
            </label>
          </div>

          <button
            type="button"
            onClick={handleDisplayOnCanvas}
            className="w-full rounded-lg bg-sky-600 hover:bg-sky-500 py-2 font-semibold text-xs text-white transition-colors"
          >
            Display on Canvas
          </button>
        </div>
        {/* Advanced Subscriber Mode: Multi-Pair, MTF Filter, Extra Indicator & Variable Nodes */}
        <div className="rounded-lg border border-violet-500/30 bg-slate-950 p-3 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="font-semibold uppercase tracking-wider text-[10px] text-violet-400 block">
                Advanced Mode (Pro / Quant)
              </span>
              <span className="text-[11px] text-slate-400">
                Multi-pair basket, MTF filter &amp; variable nodes
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={advancedMode}
              aria-label="Toggle Advanced Mode"
              onClick={() => setAdvancedMode((prev) => !prev)}
              className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                advancedMode ? "bg-violet-600" : "bg-slate-700"
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  advancedMode ? "translate-x-4" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          {advancedMode && (
            <div className="space-y-3 pt-2 border-t border-slate-800/80">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-300 font-medium">Multi-Pair Selection</span>
                  <span className="font-mono text-[10px] text-violet-300">
                    {selectedPairs.length} Pairs
                  </span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {["XAUUSD", "GBPUSD", "USDJPY", "EURUSD", "US30"].map((pair) => {
                    const active = selectedPairs.includes(pair);
                    return (
                      <button
                        key={pair}
                        type="button"
                        onClick={() => togglePresetPair(pair)}
                        className={`rounded px-2 py-0.5 font-mono text-[10px] border ${
                          active
                            ? "bg-violet-950 text-violet-200 border-violet-500"
                            : "bg-slate-900 text-slate-400 border-slate-800"
                        }`}
                      >
                        {pair}
                      </button>
                    );
                  })}
                </div>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    placeholder="Add pair (e.g. DE40)"
                    value={customPairInput}
                    onChange={(e) => setCustomPairInput(e.target.value.toUpperCase())}
                    className="w-full rounded border border-slate-800 bg-slate-900 px-2 py-1 font-mono text-[11px] text-slate-100"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomPair}
                    className="rounded bg-violet-600 hover:bg-violet-500 px-2.5 py-1 text-[10px] font-semibold text-white shrink-0"
                  >
                    + Pair
                  </button>
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-800/80">
                <label className="flex items-center justify-between text-[11px] text-slate-300 cursor-pointer">
                  <span>Multi-Timeframe Confirmation</span>
                  <input
                    type="checkbox"
                    checked={mtfFilterEnabled}
                    onChange={(e) => setMtfFilterEnabled(e.target.checked)}
                    className="accent-violet-500"
                  />
                </label>

                {mtfFilterEnabled && (
                  <div className="grid grid-cols-3 gap-1.5">
                    <label className="block text-[10px] text-slate-400">
                      Higher TF
                      <select
                        value={higherTimeframe}
                        onChange={(e) => setHigherTimeframe(e.target.value as Timeframe)}
                        className="mt-1 w-full rounded border border-slate-800 bg-slate-900 px-1.5 py-1 font-mono text-[11px] text-slate-100"
                      >
                        {TIMEFRAME_OPTIONS.map((tf) => (
                          <option key={tf} value={tf}>
                            {tf}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="block text-[10px] text-slate-400">
                      Filter Ind.
                      <select
                        value={extraIndicator}
                        onChange={(e) =>
                          setExtraIndicator(e.target.value as "RSI" | "ADX" | "ATR")
                        }
                        className="mt-1 w-full rounded border border-slate-800 bg-slate-900 px-1.5 py-1 font-mono text-[11px] text-slate-100"
                      >
                        <option value="RSI">RSI</option>
                        <option value="ADX">ADX</option>
                        <option value="ATR">ATR</option>
                      </select>
                    </label>
                    <label className="block text-[10px] text-slate-400">
                      Period
                      <input
                        type="number"
                        min={2}
                        max={200}
                        value={extraIndicatorPeriod}
                        onChange={(e) => setExtraIndicatorPeriod(Number(e.target.value))}
                        className="mt-1 w-full rounded border border-slate-800 bg-slate-900 px-1.5 py-1 font-mono text-[11px] text-slate-100"
                      />
                    </label>
                  </div>
                )}
              </div>

              <div className="space-y-1.5 pt-2 border-t border-slate-800/80">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-300 font-medium">Variable Nodes</span>
                  <span className="font-mono text-[10px] text-cyan-300">
                    {strategyVars.length} Active
                  </span>
                </div>
                <div className="space-y-1">
                  {strategyVars.map((v) => (
                    <div
                      key={v.id}
                      className="flex items-center justify-between rounded border border-slate-800 bg-slate-900 px-2 py-1 font-mono text-[10px]"
                    >
                      <span className="text-cyan-200 truncate">
                        {v.name} = {v.value}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveStrategyVar(v.id)}
                        className="text-slate-400 hover:text-rose-300 ml-2"
                        aria-label={`Remove variable ${v.name}`}
                      >
                        x
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-1">
                  <input
                    type="text"
                    placeholder="VarName"
                    value={newVarName}
                    onChange={(e) => setNewVarName(e.target.value)}
                    className="w-1/2 rounded border border-slate-800 bg-slate-900 px-1.5 py-1 font-mono text-[10px] text-slate-100"
                  />
                  <input
                    type="text"
                    placeholder="Value"
                    value={newVarValue}
                    onChange={(e) => setNewVarValue(e.target.value)}
                    className="w-1/3 rounded border border-slate-800 bg-slate-900 px-1.5 py-1 font-mono text-[10px] text-slate-100"
                  />
                  <button
                    type="button"
                    onClick={handleAddStrategyVar}
                    className="rounded bg-cyan-600 hover:bg-cyan-500 px-2 py-1 text-[10px] font-semibold text-slate-950 shrink-0"
                  >
                    Add
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-950 p-3 space-y-2">
          <div className="font-semibold uppercase tracking-wider text-[10px] text-slate-400">
            Selected Node Inspector
          </div>
          {selectedNode ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span>ID: {selectedNode.id}</span>
              </div>
              <label className="block text-[11px] text-slate-300">
                Node Label
                <input
                  type="text"
                  readOnly={guardIds.includes(selectedNode.id) || exitIds.includes(selectedNode.id)}
                  value={String((selectedNode.data as Record<string, unknown>)?.label ?? "")}
                  onChange={(e) => handleSelectedNodeLabelChange(e.target.value)}
                  className="mt-1 w-full rounded border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-100 focus:border-emerald-500 focus:outline-none"
                />
              </label>
            </div>
          ) : (
            <p className="text-[11px] text-slate-400">
              Click any node on the canvas to inspect or rename it.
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
              {ready
                ? 'Click "Compile MQL5 & Pine Script v6" in the top bar to generate source code.'
                : 'Click "Display on Canvas" or parse a strategy to unlock compilation.'}
            </p>
          )}
        </div>

        <div className="pt-3 border-t border-slate-800">
          <StrategyExportFlow
            canvasDrawdown={drawdownAlertPct}
            onCanvasDrawdownChange={setDrawdownAlertPct}
            nodes={displayNodes}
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
