"use client";

import React, { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useWorkspaceStore } from "@/store/useWorkspaceStore";

export type RegionChoice = "us" | "global";

interface RegionalSelectorModalProps {
 isOpen: boolean;
 onClose: () => void;
 onSelectRegion?: (region: RegionChoice) => void;
}

export function RegionalSelectorModal({
 isOpen,
 onClose,
 onSelectRegion,
}: RegionalSelectorModalProps) {
 const router = useRouter();
 const pathname = usePathname();
 const setBrowsingEdition = useWorkspaceStore((state) => state.setBrowsingEdition);

 useEffect(() => {
 if (!isOpen) return;

 const handleKeyDown = (event: KeyboardEvent) => {
 if (event.key === "Escape") {
 onClose();
 }
 };

 window.addEventListener("keydown", handleKeyDown);
 return () => window.removeEventListener("keydown", handleKeyDown);
 }, [isOpen, onClose]);

 if (!isOpen) return null;

 const currentRegion: RegionChoice = pathname?.startsWith("/us")
 ? "us"
 : "global";

 const handleChoose = (region: RegionChoice) => {
 setBrowsingEdition(region === "us" ? "US" : "GLOBAL");

 try {
 window.localStorage.setItem("tradeai_region", region);
 } catch {
 // Ignore storage restrictions in private browsing
 }

 onSelectRegion?.(region);
 onClose();
 router.push(region === "us" ? "/us" : "/global");
 };

 return (
 <div
 className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
 role="dialog"
 aria-modal="true"
 aria-labelledby="regional-selector-title"
 onClick={onClose}
 >
 <div
 className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl"
 onClick={(e) => e.stopPropagation()}
 >
 <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
 <div>
 <span className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-300">
 Region &amp; Workflow Routing
 </span>
 <h2
 id="regional-selector-title"
 className="mt-2 text-xl font-bold text-white"
 >
 Select Your Workspace Region
 </h2>
 <p className="mt-1 text-sm text-slate-400">
 Choose the market view that matches your contract set and session workflow.
 </p>
 </div>
 <button
 type="button"
 onClick={onClose}
 aria-label="Close regional selector"
 className="rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-300 transition hover:bg-slate-700 hover:text-white"
 >
 Esc
 </button>
 </div>

 <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
 <button
 type="button"
 onClick={() => handleChoose("us")}
 className={`rounded-xl border p-4 text-left transition ${
 currentRegion === "us"
 ? "border-emerald-400 bg-emerald-500/15"
 : "border-slate-800 bg-slate-950/60 hover:border-slate-700 hover:bg-slate-800/60"
 }`}
 >
 <div className="flex items-center justify-between">
 <span className="text-sm font-semibold text-white">US View (/us)</span>
 {currentRegion === "us" && (
 <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-emerald-300">
 Active
 </span>
 )}
 </div>
 <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
 US session hours, micro contracts (MES, MNQ, MGC, MCL), and non-custodial rule export.
 </p>
 </button>

 <button
 type="button"
 onClick={() => handleChoose("global")}
 className={`rounded-xl border p-4 text-left transition ${
 currentRegion === "global"
 ? "border-sky-400 bg-sky-500/15"
 : "border-slate-800 bg-slate-950/60 hover:border-slate-700 hover:bg-slate-800/60"
 }`}
 >
 <div className="flex items-center justify-between">
 <span className="text-sm font-semibold text-white">
 Global View (/global)
 </span>
 {currentRegion === "global" && (
 <span className="rounded bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-sky-300">
 Active
 </span>
 )}
 </div>
 <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
 Global FX, commodities, indices, and multi-session MQL5 / Pine Script v6 workflows.
 </p>
 </button>
 </div>

 <p className="mt-4 rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-xs leading-relaxed text-slate-400">
 TradeaiWorkSpace is a non-custodial software workflow tool. Drawdown alert thresholds (1%–15%) are informational notifications only and do not execute or close live orders. Spreads, slippage, and execution speeds vary depending on your broker.
 </p>
 </div>
 </div>
 );
}

export default RegionalSelectorModal;
