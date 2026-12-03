"use client";

import React, { useState } from "react";

const WALKTHROUGH_STEPS = [
 {
 step: 1,
 label: "STEP 1",
 title: "Describe Your Rule",
 description:
 "Write your entry trigger, market filter, and stop-loss rules in plain English or pick a starter template.",
 videoId: "sT4y1xdMhq8",
 },
 {
 step: 2,
 label: "STEP 2",
 title: "Slide Risk & Alert Bars",
 description:
 "Set your risk per trade and informational drawdown alert thresholds (1%–15%) with live position sizing.",
 videoId: "OmAZ45RM9Xs",
 },
 {
 step: 3,
 label: "STEP 3",
 title: "Export Clean Code",
 description:
 "Generate and export deterministic MQL5 or Pine Script v6 code ready for MetaTrader 5 or TradingView.",
 videoId: "sEqISZjuy6I",
 },
] as const;

export function UniformVideoPlaceholder() {
 const [activeIndex, setActiveIndex] = useState(0);
 const [collapsed, setCollapsed] = useState(false);

 const current = WALKTHROUGH_STEPS[activeIndex];

 return (
 <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 shadow-sm">
 <div className="flex flex-wrap items-center justify-between gap-3">
 <div>
 <h3 className="text-lg font-semibold text-slate-100">
 How to Make an Automation Robot in Easy Steps
 </h3>
 <p className="text-sm text-slate-400">
 Watch the 3-step walkthrough to build and export your trading robot
 </p>
 </div>

 <button
 type="button"
 onClick={() => setCollapsed((prev) => !prev)}
 className="rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700"
 >
 {collapsed ? "Expand Slot" : "Collapse Slot"}
 </button>
 </div>

 {!collapsed && (
 <div className="mt-4 space-y-4">
 <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-slate-800 bg-black">
 <iframe
 key={current.videoId}
 className="h-full w-full"
 src={`https://www.youtube.com/embed/${current.videoId}?rel=0`}
 title={`Video ${current.step} - ${current.title}`}
 allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
 allowFullScreen
 />
 </div>

 <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
 {WALKTHROUGH_STEPS.map((item, idx) => {
 const isActive = idx === activeIndex;
 return (
 <button
 key={item.videoId}
 type="button"
 onClick={() => setActiveIndex(idx)}
 className={`rounded-xl border px-3 py-2.5 text-left transition ${
 isActive
 ? "border-emerald-500/70 bg-emerald-500/10 text-emerald-200"
 : "border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700 hover:bg-slate-800/60"
 }`}
 >
 <div className="text-[11px] font-semibold uppercase tracking-wider opacity-80">
 {item.label}
 </div>
 <div className="mt-0.5 text-sm font-medium">{item.title}</div>
 </button>
 );
 })}
 </div>

 <p className="text-sm text-slate-300">
 <span className="font-semibold text-slate-100">
 Step {current.step} ({current.title}):
 </span>{" "}
 {current.description}
 </p>
 </div>
 )}
 </section>
 );
}

export default UniformVideoPlaceholder;
