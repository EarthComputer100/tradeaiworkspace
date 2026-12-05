"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { RegionalSelectorModal } from "@/components/workspace/RegionalSelectorModal";
import { useWorkspaceStore } from "@/store/useWorkspaceStore";
import { RegionalProofAndAnalyzerSection } from "@/components/landing/RegionalProofAndAnalyzerSection";

export default function UsRegionPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const setBrowsingEdition = useWorkspaceStore((state) => state.setBrowsingEdition);

  useEffect(() => {
    setBrowsingEdition("US");
  }, [setBrowsingEdition]);

  return (
    <main className="mx-auto max-w-4xl space-y-6 px-6 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="space-y-2">
          <span className="inline-block rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-700">
            US Region View
          </span>
          <div>
            <h1 className="inline-block rounded-lg bg-slate-900 px-3 py-1.5 text-2xl font-bold !text-white">
              US Market &amp; Strategy Builder
            </h1>
          </div>
          <p className="text-sm text-slate-600">
            Configured for US session hours, micro contracts (MES, MNQ, MGC, MCL), and non-custodial rule export.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 hover:bg-slate-100"
          >
            Select Region
          </button>
          <Link
            href="/global"
            onClick={() => setBrowsingEdition("GLOBAL")}
            className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-medium text-slate-100 hover:bg-slate-700"
          >
            Switch to Global &rarr;
          </Link>
        </div>
      </div>

      <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 space-y-2">
        <h2 className="text-base font-semibold text-white">Non-Custodial Reminder</h2>
        <p className="text-sm text-slate-300">
          TradeaiWorkSpace generates standalone strategy scripts and informational drawdown alerts (1%-15%) without brokerage custody or automatic order execution.
        </p>
      </section>

      <RegionalSelectorModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
      />
          <RegionalProofAndAnalyzerSection edition="us" />
    </main>
  );
}
