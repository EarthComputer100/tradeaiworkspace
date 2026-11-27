"use client";

import React, { useState } from "react";
import { RiskManagement } from "@/types/strategy";

interface PreExportRiskModalProps {
  isOpen: boolean;
  initialRisk: RiskManagement;
  onClose: () => void;
  onConfirmExport: (updatedRisk: RiskManagement) => void;
  isExporting: boolean;
}

export default function PreExportRiskModal({
  isOpen,
  initialRisk,
  onClose,
  onConfirmExport,
  isExporting,
}: PreExportRiskModalProps) {
  const [riskAlertPct, setRiskAlertPct] = useState<number>(
    Math.min(15, Math.max(1, initialRisk.riskAlertPct ?? 5))
  );
  const [notifyPush, setNotifyPush] = useState<boolean>(
    initialRisk.notifyPush ?? true
  );
  const [notifyEmail, setNotifyEmail] = useState<boolean>(
    initialRisk.notifyEmail ?? true
  );
  const [acknowledged, setAcknowledged] = useState<boolean>(false);

  if (!isOpen) return null;

  function handleConfirm(e: React.FormEvent) {
    e.preventDefault();
    if (!acknowledged) return;

    const clampedPct = Math.min(15, Math.max(1, Number(riskAlertPct) || 5));
    onConfirmExport({
      ...initialRisk,
      riskAlertPct: clampedPct,
      notifyPush,
      notifyEmail,
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
      <div className="w-full max-w-lg rounded-xl bg-slate-900 border border-slate-700 p-6 text-slate-100 shadow-2xl space-y-5">
        <div className="border-b border-slate-800 pb-3">
          <h2 className="text-lg font-bold text-white">
            Pre-Export Risk &amp; Alert Configuration
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Configure your account drawdown warning threshold (1% – 15%) before
            compiling your MQL5 Expert Advisor and Pine Script v6 code.
          </p>
        </div>

        <form onSubmit={handleConfirm} className="space-y-4">
          <div>
            <div className="flex justify-between text-sm font-medium mb-1">
              <label htmlFor="riskAlertSlider" className="text-slate-200">
                Drawdown Warning Threshold
              </label>
              <span className="text-emerald-400 font-semibold">
                {riskAlertPct}%
              </span>
            </div>
            <input
              id="riskAlertSlider"
              type="range"
              min={1}
              max={15}
              step={1}
              value={riskAlertPct}
              onChange={(e) => setRiskAlertPct(Number(e.target.value))}
              className="w-full accent-emerald-500 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-slate-500 mt-1">
              <span>1% (Conservative)</span>
              <span>8% (Moderate)</span>
              <span>15% (Aggressive)</span>
            </div>
          </div>

          <div className="space-y-2 pt-1">
            <span className="block text-sm font-medium text-slate-200">
              Notification Channels
            </span>
            <label className="flex items-center gap-2.5 text-sm text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={notifyPush}
                onChange={(e) => setNotifyPush(e.target.checked)}
                className="rounded border-slate-700 bg-slate-800 accent-emerald-500"
              />
              Send MetaTrader Mobile Push Notification (`SendNotification`)
            </label>
            <label className="flex items-center gap-2.5 text-sm text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={notifyEmail}
                onChange={(e) => setNotifyEmail(e.target.checked)}
                className="rounded border-slate-700 bg-slate-800 accent-emerald-500"
              />
              Send MetaTrader Email Alert (`SendMail`)
            </label>
          </div>

          <div className="rounded-lg bg-amber-950/40 border border-amber-700/60 p-3 text-xs text-amber-200 space-y-1">
            <p className="font-semibold">Alert-Only Non-Custodial Safeguard</p>
            <p className="text-amber-200/90">
              When floating drawdown reaches <strong>{riskAlertPct}%</strong>,
              your Expert Advisor sends a warning alert only. It{" "}
              <strong>never</strong> automatically closes your open positions,
              leaving full trade execution control with you.
            </p>
          </div>

          <label className="flex items-start gap-2.5 text-xs text-slate-300 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={acknowledged}
              onChange={(e) => setAcknowledged(e.target.checked)}
              className="mt-0.5 rounded border-slate-700 bg-slate-800 accent-emerald-500"
            />
            <span>
              I understand that drawdown alerts notify me at {riskAlertPct}% and
              do not automatically liquidate open positions, and I will verify
              the generated code in MetaEditor / Strategy Tester before live
              deployment.
            </span>
          </label>

          <div className="flex justify-end gap-3 border-t border-slate-800 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isExporting}
              className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!acknowledged || isExporting}
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-sm font-medium text-white"
            >
              {isExporting ? "Compiling..." : "Confirm & Compile Code"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}