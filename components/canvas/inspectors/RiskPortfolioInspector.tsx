'use client';

import React, { useState } from 'react';
import type { RiskPortfolioNodeData } from '@/types/builder-v2';

interface RiskPortfolioInspectorProps {
  data: RiskPortfolioNodeData;
  onChange: (updated: RiskPortfolioNodeData) => void;
}

export function RiskPortfolioInspector({ data, onChange }: RiskPortfolioInspectorProps) {
  const [showConsentModal, setShowConsentModal] = useState(false);

  const clampedDrawdown = Math.min(15, Math.max(1, data.drawdownAlertPct || 5));
  const isHighRiskPerTrade = data.riskPerTradePct > 2.0;
  const isInvalidRisk = data.riskPerTradePct <= 0 || data.riskPerTradePct > 10;

  const handleAutoCloseToggle = (checked: boolean) => {
    if (checked) {
      // Require explicit user liability acceptance before activating auto-close
      setShowConsentModal(true);
    } else {
      onChange({
        ...data,
        userOptInAutoClose: false,
        userLiabilityAcceptedAt: undefined,
      });
    }
  };

  const confirmAutoCloseOptIn = () => {
    onChange({
      ...data,
      userOptInAutoClose: true,
      userLiabilityAcceptedAt: new Date().toISOString(),
    });
    setShowConsentModal(false);
  };

  return (
    <div className="space-y-4 rounded-lg border border-[#2A2F38] bg-[#181B20] p-4 text-xs text-[#E2E8F0]">
      <div className="flex items-center justify-between border-b border-[#2A2F38] pb-2">
        <span className="font-semibold tracking-wider text-[#2EBD85] uppercase">
          05 · Risk & Portfolio Inspector
        </span>
        <span className="rounded bg-[#22262E] px-2 py-0.5 text-[10px] text-[#94A3B8]">
          Non-Custodial
        </span>
      </div>

      {/* Per-Trade Position Sizing */}
      <div className="space-y-1.5">
        <label className="flex justify-between text-[#94A3B8]">
          <span>Risk Per Trade (%)</span>
          <span className="font-mono text-[#E2E8F0]">{data.riskPerTradePct.toFixed(1)}%</span>
        </label>
        <input
          type="number"
          step="0.1"
          min="0.1"
          max="10"
          value={data.riskPerTradePct}
          onChange={(e) =>
            onChange({ ...data, riskPerTradePct: parseFloat(e.target.value) || 0.5 })
          }
          className="w-full rounded border border-[#2A2F38] bg-[#121417] px-2.5 py-1.5 font-mono text-[#E2E8F0] focus:border-[#2EBD85] focus:outline-none"
        />

        {/* Hard Logic / Policy Error */}
        {isInvalidRisk && (
          <div className="rounded border border-[#D9534F]/40 bg-[#D9534F]/10 p-2 text-[11px] text-[#D9534F]">
            Policy Violation: Risk per trade must be between 0.1% and 10.0%.
          </div>
        )}

        {/* Advisory Recommendation (Distinct from Policy Error) */}
        {!isInvalidRisk && isHighRiskPerTrade && (
          <div className="rounded border border-[#D99B26]/40 bg-[#D99B26]/10 p-2 text-[11px] text-[#D99B26]">
            Advisory: Risk above 2.0% increases equity variance. Recommended range is 0.5%–1.5%.
          </div>
        )}
      </div>

      {/* Portfolio Exposure Caps */}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="mb-1 block text-[#94A3B8]">Max Open Positions</label>
          <input
            type="number"
            min="1"
            max="50"
            value={data.maxOpenPositions}
            onChange={(e) =>
              onChange({ ...data, maxOpenPositions: parseInt(e.target.value, 10) || 1 })
            }
            className="w-full rounded border border-[#2A2F38] bg-[#121417] px-2 py-1 font-mono text-[#E2E8F0]"
          />
        </div>
        <div>
          <label className="mb-1 block text-[#94A3B8]">Max Lot Cap</label>
          <input
            type="number"
            step="0.01"
            min="0.01"
            value={data.maxLotSize}
            onChange={(e) =>
              onChange({ ...data, maxLotSize: parseFloat(e.target.value) || 0.1 })
            }
            className="w-full rounded border border-[#2A2F38] bg-[#121417] px-2 py-1 font-mono text-[#E2E8F0]"
          />
        </div>
      </div>

      {/* 1% - 15% Drawdown Guardrail */}
      <div className="space-y-2 rounded-md border border-[#2A2F38] bg-[#14171C] p-3">
        <div className="flex items-center justify-between">
          <span className="font-medium text-[#E2E8F0]">Drawdown Alert Threshold</span>
          <span className="rounded bg-[#2EBD85]/15 px-2 py-0.5 font-mono font-semibold text-[#2EBD85]">
            {clampedDrawdown.toFixed(1)}%
          </span>
        </div>

        <input
          type="range"
          min="1"
          max="15"
          step="0.5"
          value={clampedDrawdown}
          onChange={(e) =>
            onChange({ ...data, drawdownAlertPct: parseFloat(e.target.value) })
          }
          className="w-full accent-[#2EBD85]"
        />
        <div className="flex justify-between text-[10px] text-[#64748B]">
          <span>1% (Tight)</span>
          <span>8% (Balanced)</span>
          <span>15% (Wide)</span>
        </div>

        {/* Notification Channels */}
        <div className="flex gap-4 pt-1">
          <label className="flex items-center gap-1.5 text-[#CBD5E1]">
            <input
              type="checkbox"
              checked={data.notifyPush}
              onChange={(e) => onChange({ ...data, notifyPush: e.target.checked })}
              className="accent-[#2EBD85]"
            />
            Push Alert
          </label>
          <label className="flex items-center gap-1.5 text-[#CBD5E1]">
            <input
              type="checkbox"
              checked={data.notifyEmail}
              onChange={(e) => onChange({ ...data, notifyEmail: e.target.checked })}
              className="accent-[#2EBD85]"
            />
            Email Alert
          </label>
        </div>

        <p className="text-[11px] leading-relaxed text-[#94A3B8]">
          Default: Sends alert notifications only so you retain full control to close positions manually on your broker terminal.
        </p>
      </div>

      {/* Opt-In Auto-Close Toggle */}
      <div className="rounded-md border border-[#D99B26]/30 bg-[#14171C] p-3">
        <label className="flex items-center justify-between cursor-pointer">
          <span className="font-medium text-[#E2E8F0]">
            Auto-Close Orders at {clampedDrawdown.toFixed(1)}% DD
          </span>
          <input
            type="checkbox"
            checked={data.userOptInAutoClose}
            onChange={(e) => handleAutoCloseToggle(e.target.checked)}
            className="h-4 w-4 accent-[#D99B26]"
          />
        </label>
        <p className="mt-1 text-[10px] text-[#D99B26]">
          {data.userOptInAutoClose
            ? `Enabled by user (${data.userLiabilityAcceptedAt?.slice(0, 10)}). Executes locally on your MT5/TradingView account.`
            : 'Off by default. Enable only if you want your compiled EA to liquidate open orders automatically.'}
        </p>
      </div>

      {/* Explicit User Liability Consent Modal */}
      {showConsentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="max-w-md space-y-3 rounded-lg border border-[#D99B26] bg-[#181B20] p-5 text-xs shadow-xl">
            <h3 className="text-sm font-semibold text-[#D99B26]">
              Confirm User-Configured Auto-Close Execution
            </h3>
            <p className="leading-relaxed text-[#CBD5E1]">
              By enabling <strong>Auto-Close Orders at {clampedDrawdown.toFixed(1)}% Drawdown</strong>,
              you are instructing your exported Expert Advisor to automatically close open trades on
              your own broker terminal when account equity declines by {clampedDrawdown.toFixed(1)}%.
            </p>
            <p className="leading-relaxed text-[#94A3B8]">
              TradeaiWorkSpace is a non-custodial software tool and does not execute trades or hold
              funds. Slippage, spread spikes, or realized losses triggered by this setting remain
              solely under your configuration and responsibility.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowConsentModal(false)}
                className="rounded border border-[#2A2F38] px-3 py-1.5 text-[#94A3B8] hover:text-white"
              >
                Keep Alert-Only (Recommended)
              </button>
              <button
                type="button"
                onClick={confirmAutoCloseOptIn}
                className="rounded bg-[#D99B26] px-3 py-1.5 font-semibold text-[#121417] hover:bg-[#e5a832]"
              >
                I Understand & Enable
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}