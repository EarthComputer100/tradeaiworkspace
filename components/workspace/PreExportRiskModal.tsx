"use client";

export type ExportFormat = "mql5" | "pinescript" | "ex5_compiled" | "mq5_source" | "pine_script" | "pine_script_v6";
export type WorkspaceTierId =
  | "free" | "starter_9" | "pro_29" | "advanced_99" | "starter" | "pro" | "enterprise";


import React, { useMemo } from "react";
import type { Node, Edge } from "@xyflow/react";
import {
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Sparkles,
  Download,
  X,
  ArrowUpRight,
  CheckCircle2,
} from "lucide-react";

export type RiskGuardType =
  | "max_spread_gate" | "daily_drawdown_breaker" | "atr_position_sizer" | "session_window_filter";

export interface GuardAuditItem {
  id: RiskGuardType;
  label: string;
  description: string;
  defaultParams: Record<string, number | string>;
  present: boolean;
  severity: "critical" | "recommended";
}

interface PreExportRiskModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetFormat: ExportFormat;
  userTier: WorkspaceTierId;
  nodes: Node[];
  edges: Edge[];
  onConfirmExport: (updatedNodes: Node[], updatedEdges: Edge[]) => void;
}

const GUARD_DEFINITIONS: Omit<GuardAuditItem, "present">[] = [
  {
    id: "max_spread_gate",
    label: "Max Spread Gate",
    description: "Blocks market entries when live broker spread exceeds ceiling (e.g. 25 pts).",
    defaultParams: { maxSpreadPoints: 25 },
    severity: "critical",
  },
  {
    id: "daily_drawdown_breaker",
    label: "Daily Drawdown Circuit Breaker",
    description: "Halts new orders for the remainder of the server day if equity drawdown hits limit.",
    defaultParams: { maxDailyLossPct: 3.0 },
    severity: "critical",
  },
  {
    id: "atr_position_sizer",
    label: "ATR Volatility Position Sizer",
    description: "Scales lot size inversely with 14-period ATR to normalize volatility exposure.",
    defaultParams: { atrPeriod: 14, riskPerTradePct: 1.0 },
    severity: "recommended",
  },
  {
    id: "session_window_filter",
    label: "Session / Rollover Window Filter",
    description: "Restricts order execution to liquid session hours and skips daily rollover gaps.",
    defaultParams: { startHourUtc: 7, endHourUtc: 20 },
    severity: "recommended",
  },
];

export function auditStrategyGraph(nodes: Node[]): GuardAuditItem[] {
  const activeGuardTypes = new Set<string>();

  for (const node of nodes) {
    const guardType = (node.data as { guardType?: string; subType?: string })?.guardType || (node.data as { subType?: string })?.subType;
    if (guardType) {
      activeGuardTypes.add(guardType);
    }
  }

  return GUARD_DEFINITIONS.map((def) => ({
    ...def,
    present: activeGuardTypes.has(def.id),
  }));
}

export function injectMissingRiskGuards(
  nodes: Node[],
  edges: Edge[],
  missingGuards: GuardAuditItem[]
): { nodes: Node[]; edges: Edge[] } {
  if (missingGuards.length === 0) return { nodes, edges };

  // Locate primary execution node(s) to wire risk gates upstream
  const execNode =
    nodes.find((n) => n.type === "execution" || n.type === "orderExecution") || nodes[nodes.length - 1];

  const baseX = execNode ? execNode.position.x - 280 : 320;
  const baseY = execNode ? execNode.position.y - 120 : 120;

  const newNodes: Node[] = [...nodes];
  const newEdges: Edge[] = [...edges];

  missingGuards.forEach((guard, idx) => {
    const newNodeId = `guard_${guard.id}_${Date.now()}_${idx}`;
    newNodes.push({
      id: newNodeId,
      type: "riskGuard",
      position: { x: baseX, y: baseY + idx * 115 },
      data: {
        label: guard.label,
        guardType: guard.id,
        params: { ...guard.defaultParams },
        nonCustodialUtility: true,
      },
    });

    if (execNode && execNode.id !== newNodeId) {
      newEdges.push({
        id: `edge_${newNodeId}_to_${execNode.id}`,
        source: newNodeId,
        target: execNode.id,
        animated: true,
        style: { stroke: "#10b981", strokeWidth: 2 },
      });
    }
  });

  return { nodes: newNodes, edges: newEdges };
}

export default function PreExportRiskModal({
  isOpen,
  onClose,
  targetFormat,
  userTier,
  nodes,
  edges,
  onConfirmExport,
}: PreExportRiskModalProps) {
  const audit = useMemo(() => auditStrategyGraph(nodes), [nodes]);
  const missingGuards = useMemo(() => audit.filter((g) => !g.present), [audit]);
  const attachedCount = audit.length - missingGuards.length;
  const canAutoAttach = userTier === "pro" || userTier === "enterprise";

  if (!isOpen) return null;

  const formatLabel = targetFormat === "mql5" ? "MQL5 (.mq5)" : "Pine Script v6 (.pine)";

  const handleAutoAttachAndExport = () => {
    const { nodes: patchedNodes, edges: patchedEdges } = injectMissingRiskGuards(
      nodes,
      edges,
      missingGuards
    );
    onConfirmExport(patchedNodes, patchedEdges);
    onClose();
  };

  const handleExportCurrentGraph = () => {
    onConfirmExport(nodes, edges);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl rounded-2xl bg-slate-900 border border-slate-700 p-6 sm:p-7 shadow-2xl text-slate-100 my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close pre-export scan"
          className="absolute top-4 right-4 p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="pr-8 pb-5 border-b border-slate-800">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-1.5">
            <ShieldCheck className="w-4 h-4" />
            <span>Pre-Export Deterministic Risk Audit</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-white">
            {missingGuards.length === 0
              ? `All 4 Risk Guards Verified - Ready for ${formatLabel}`
              : `${missingGuards.length} Execution Risk Guard${
                  missingGuards.length > 1 ? "s" : ""
                } Missing Before Export`}
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Scanned <span className="text-slate-200 font-medium">{nodes.length} canvas nodes</span>{" "}
            and <span className="text-slate-200 font-medium">{edges.length} connections</span>{" "}
            prior to deterministic code generation.
          </p>
        </div>

        {/* Score Bar */}
        <div className="my-5 p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {missingGuards.length === 0 ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
            )}
            <span className="text-xs sm:text-sm font-medium text-slate-200">
              Guard Coverage: {attachedCount} / {audit.length} Active Modules
            </span>
          </div>
          <span
            className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
              missingGuards.length === 0
                ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                : "bg-amber-500/15 text-amber-300 border border-amber-500/30"
            }`}
          >
            {missingGuards.length === 0 ? "PASS" : "UNPROTECTED EXECUTION"}
          </span>
        </div>

        {/* Checklist */}
        <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
          {audit.map((item) => (
            <div
              key={item.id}
              className={`p-3.5 rounded-xl border flex items-start justify-between gap-3 ${
                item.present
                  ? "bg-slate-950/60 border-emerald-500/30"
                  : "bg-slate-950 border-slate-800"
              }`}
            >
              <div className="flex items-start gap-2.5">
                {item.present ? (
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="text-xs sm:text-sm font-semibold text-white flex items-center gap-2">
                    <span>{item.label}</span>
                    {!item.present && item.severity === "critical" && (
                      <span className="text-[10px] uppercase px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-300 border border-rose-500/30">
                        Recommended
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>

              <span
                className={`text-[11px] font-mono shrink-0 ${
                  item.present ? "text-emerald-400" : "text-slate-500"
                }`}
              >
                {item.present ? "ATTACHED" : "MISSING"}
              </span>
            </div>
          ))}
        </div>

        {/* Non-Custodial Notice */}
        <p className="mt-4 text-[11px] text-slate-500 leading-relaxed">
          All Pre-Flight Risk Guards are user-configured deterministic code blocks. Always verify
          parameters in MetaTrader 5 Strategy Tester or TradingView Replay before live deployment.
        </p>

        {/* Action Footer */}
        <div className="mt-6 pt-5 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleExportCurrentGraph}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 flex items-center justify-center gap-2 transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span>
              {missingGuards.length === 0
                ? `Compile & Export ${formatLabel}`
                : `Export Without Guards (${formatLabel})`}
            </span>
          </button>

          {missingGuards.length > 0 &&
            (canAutoAttach ? (
              <button
                type="button"
                onClick={handleAutoAttachAndExport}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-slate-950 flex items-center justify-center gap-2 transition shadow-lg shadow-emerald-950/40"
              >
                <Sparkles className="w-4 h-4" />
                <span>1-Click Attach All Guards &amp; Export</span>
              </button>
            ) : (
              <a
                href="/pricing"
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs font-semibold bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/40 flex items-center justify-center gap-1.5 transition"
              >
                <span>Unlock 1-Click Auto-Attach on Pro</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            ))}
        </div>
      </div>
    </div>
  );
}