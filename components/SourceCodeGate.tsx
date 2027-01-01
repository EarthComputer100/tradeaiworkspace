"use client";

import React from "react";
import {
  PlanId,
  RAW_SOURCE_UNLOCK_CREDITS,
  canAccessRawSource,
} from "@/lib/workspace-credits";

interface SourceCodeGateProps {
  plan: PlanId;
  hasPaidUnlock?: boolean;
  onUnlockWithCredits?: () => void;
  onUpgradePlan?: () => void;
  children: React.ReactNode;
}

export function SourceCodeGate({
  plan,
  hasPaidUnlock = false,
  onUnlockWithCredits,
  onUpgradePlan,
  children,
}: SourceCodeGateProps) {
  const unlocked = canAccessRawSource(plan, hasPaidUnlock);

  if (unlocked) {
    return <>{children}</>;
  }

  return (
    <div className="relative overflow-hidden rounded-xl border border-white/10 bg-[#0B0F14] p-6">
      {/* Blurred placeholder preview - never render real source code here */}
      <pre
        aria-hidden="true"
        className="pointer-events-none select-none blur-sm text-xs leading-relaxed text-emerald-300/40"
      >
{`// Protected TradeaiWorkSpace Strategy Export
// Upgrade or unlock with workspace credits to view raw source
input double RiskPercent = 2.0;
input double MaxDrawdownAlert = 15.0;
void OnTick() {
  // Regime guard + execution logic hidden
}`}
      </pre>

      <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0B0F14]/80 px-6 text-center backdrop-blur-[2px]">
        <p className="text-xs font-medium uppercase tracking-wider text-emerald-400">
          Protected Strategy Source
        </p>
        <h3 className="mt-2 text-lg font-semibold text-white">
          Unlock raw .mq5 / Pine Script v6 export
        </h3>
        <p className="mt-1 max-w-md text-sm text-zinc-400">
          Keep running the bot with live regime monitoring and risk alerts, or
          unlock the editable source code below.
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          {plan === "base" && (
            <button
              type="button"
              onClick={onUnlockWithCredits}
              className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-zinc-950 transition hover:bg-emerald-400"
            >
              Unlock for {RAW_SOURCE_UNLOCK_CREDITS} workspace credits
            </button>
          )}
          <button
            type="button"
            onClick={onUpgradePlan}
            className="rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/10"
          >
            {plan === "preview" ? "View Base & Pro plans" : "Upgrade to Pro"}
          </button>
        </div>
      </div>
    </div>
  );
}
