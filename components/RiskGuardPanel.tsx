"use client";

import { useState } from "react";
import {
  GOLD_MACD_PRESETS,
  GoldMacdPresetId,
  RiskGuardMode,
  calcPlannedR,
} from "@/lib/risk-guard-presets";

interface RiskGuardPanelProps {
  initialPresetId?: GoldMacdPresetId;
  onChange?: (state: {
    presetId: GoldMacdPresetId;
    riskGuardOn: boolean;
    riskGuardMode: RiskGuardMode;
    drawdownPct: number;
    tpUsd: number;
    slUsd: number;
    alerts: { popup: boolean; push: boolean; email: boolean };
  }) => void;
}

export function RiskGuardPanel({
  initialPresetId = "gold_macd_30m_10m",
  onChange,
}: RiskGuardPanelProps) {
  const initial =
    GOLD_MACD_PRESETS.find((p) => p.id === initialPresetId) ??
    GOLD_MACD_PRESETS[0];

  const [riskGuardOn, setRiskGuardOn] = useState(true);
  const [riskGuardMode, setRiskGuardMode] =
    useState<RiskGuardMode>("alert_only");
  const [presetId, setPresetId] = useState<GoldMacdPresetId>(initial.id);
  const [drawdownPct, setDrawdownPct] = useState(5);
  const [tpUsd, setTpUsd] = useState(initial.tpUsd);
  const [slUsd, setSlUsd] = useState(initial.slUsd);
  const [alerts, setAlerts] = useState({
    popup: true,
    push: true,
    email: false,
  });

  const activePreset =
    GOLD_MACD_PRESETS.find((p) => p.id === presetId) ?? GOLD_MACD_PRESETS[0];

  const enabledAlertCount = Object.values(alerts).filter(Boolean).length;

  function emit(
    next: Partial<{
      presetId: GoldMacdPresetId;
      riskGuardOn: boolean;
      riskGuardMode: RiskGuardMode;
      drawdownPct: number;
      tpUsd: number;
      slUsd: number;
      alerts: { popup: boolean; push: boolean; email: boolean };
    }>
  ) {
    onChange?.({
      presetId: next.presetId ?? presetId,
      riskGuardOn: next.riskGuardOn ?? riskGuardOn,
      riskGuardMode: next.riskGuardMode ?? riskGuardMode,
      drawdownPct: next.drawdownPct ?? drawdownPct,
      tpUsd: next.tpUsd ?? tpUsd,
      slUsd: next.slUsd ?? slUsd,
      alerts: next.alerts ?? alerts,
    });
  }

  function selectPreset(id: GoldMacdPresetId) {
    const p = GOLD_MACD_PRESETS.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setTpUsd(p.tpUsd);
    setSlUsd(p.slUsd);
    emit({ presetId: p.id, tpUsd: p.tpUsd, slUsd: p.slUsd });
  }

  return (
    <div className="space-y-4 text-slate-100">
      {/* RISK GUARD CARD */}
      <div className="rounded-xl border border-emerald-500/30 bg-[#0b1220] p-4 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold tracking-wider text-emerald-400">
                TRADEAIWORKSPACE RISK GUARD
              </span>
              <span className="rounded border border-emerald-500/40 bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                {riskGuardOn ? "ON" : "OFF"}
              </span>
              <span className="rounded border border-sky-500/40 bg-sky-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-sky-300">
                AI DETECT
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-300">
              {activePreset.subtitle} Exits remain active.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              const next = !riskGuardOn;
              setRiskGuardOn(next);
              emit({ riskGuardOn: next });
            }}
            className={`h-6 w-11 rounded-full transition-colors ${
              riskGuardOn ? "bg-emerald-500" : "bg-slate-600"
            }`}
            aria-label="Toggle Risk Guard"
          >
            <span
              className={`block h-5 w-5 rounded-full bg-white transition-transform ${
                riskGuardOn ? "translate-x-5" : "translate-x-0.5"
              }`}
            />
          </button>
        </div>

        {/* 2-Option Risk Guard Mode */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              setRiskGuardMode("alert_only");
              emit({ riskGuardMode: "alert_only" });
            }}
            className={`rounded-lg border px-3 py-2 text-left text-xs transition ${
              riskGuardMode === "alert_only"
                ? "border-emerald-500 bg-emerald-500/15 text-emerald-200"
                : "border-slate-700 bg-slate-900/60 text-slate-400"
            }`}
          >
            <div className="font-semibold">Alert Only (Default)</div>
            <div className="text-[11px] opacity-80">Never auto-close positions</div>
          </button>

          <button
            type="button"
            onClick={() => {
              setRiskGuardMode("hard_stop");
              emit({ riskGuardMode: "hard_stop" });
            }}
            className={`rounded-lg border px-3 py-2 text-left text-xs transition ${
              riskGuardMode === "hard_stop"
                ? "border-amber-500 bg-amber-500/15 text-amber-200"
                : "border-slate-700 bg-slate-900/60 text-slate-400"
            }`}
          >
            <div className="font-semibold">Auto-Pause Entries</div>
            <div className="text-[11px] opacity-80">Stops new entries at limit</div>
          </button>
        </div>

        {/* Drawdown Threshold Slider */}
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-slate-200">Drawdown Alert Threshold</span>
            <span className="font-semibold text-emerald-400">
              {drawdownPct}% ({riskGuardMode === "alert_only" ? "Alert Only" : "Auto-Pause"})
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={15}
            step={1}
            value={drawdownPct}
            onChange={(e) => {
              const val = Number(e.target.value);
              setDrawdownPct(val);
              emit({ drawdownPct: val });
            }}
            className="w-full accent-emerald-500"
          />
          <div className="flex justify-between text-[11px] text-slate-400">
            <span>1% Tight</span>
            <span>5% Default</span>
            <span>15% Wide</span>
          </div>
        </div>

        {/* MT5 Drawdown Alerts */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs">
            <span className="font-medium text-slate-200">MT5 drawdown alerts</span>
            <span className="text-slate-400">{enabledAlertCount}/3 Enabled</span>
          </div>

          {[
            { key: "popup" as const, label: "1. Terminal Popup & Sound Alert" },
            { key: "push" as const, label: "2. Mobile Push Notification" },
            { key: "email" as const, label: "3. Email drawdown alert" },
          ].map((item) => (
            <label
              key={item.key}
              className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2 text-xs cursor-pointer"
            >
              <span>{item.label}</span>
              <input
                type="checkbox"
                checked={alerts[item.key]}
                onChange={(e) => {
                  const nextAlerts = { ...alerts, [item.key]: e.target.checked };
                  setAlerts(nextAlerts);
                  emit({ alerts: nextAlerts });
                }}
                className="accent-emerald-500"
              />
            </label>
          ))}
        </div>

        {/* Planned Reward Readout */}
        <div className="rounded-lg border border-slate-800 bg-slate-900/80 p-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-300">Planned reward per unit risk</span>
            <span className="font-bold text-slate-100">
              {calcPlannedR(tpUsd, slUsd)}
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-400">
            Target distance divided by stop distance, before costs. Account loss
            depends on lot size and pip value. Set up TradingView alerts separately.
          </p>
        </div>
      </div>

      {/* AI DETECT: 3 GOLD MACD STRATEGIES */}
      <div className="rounded-xl border border-sky-500/30 bg-[#0b1220] p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold tracking-wider text-sky-400">
            GOLD MACD &amp; TIMEFRAME (AI DETECT)
          </span>
          <span className="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 text-[11px] font-semibold">
            MACD 12/26/9
          </span>
        </div>

        <div className="space-y-2">
          {GOLD_MACD_PRESETS.map((p) => {
            const selected = p.id === presetId;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => selectPreset(p.id)}
                className={`w-full rounded-lg border p-3 text-left transition ${
                  selected
                    ? "border-sky-400 bg-sky-500/15"
                    : "border-slate-800 bg-slate-900/60 hover:border-slate-600"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-100">
                    {p.title}
                  </span>
                  {p.badge && (
                    <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                      {p.badge}
                    </span>
                  )}
                </div>
                <div className="mt-1 flex items-center justify-between text-[11px] text-slate-400">
                  <span>
                    {p.symbol} • {p.structureFrame} / {p.entryFrame}
                  </span>
                  <span className="font-mono text-slate-200">
                    TP ${p.tpUsd} / SL ${p.slUsd} ({p.plannedR.toFixed(2)}R)
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Manual Override Inputs */}
        <div className="grid grid-cols-2 gap-3 pt-1">
          <label className="block text-xs">
            <span className="text-slate-400">Stop Loss ($)</span>
            <input
              type="number"
              step="0.5"
              min="0.5"
              value={slUsd}
              onChange={(e) => {
                const val = Number(e.target.value);
                setSlUsd(val);
                emit({ slUsd: val });
              }}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100"
            />
          </label>

          <label className="block text-xs">
            <span className="text-slate-400">Take Profit ($)</span>
            <input
              type="number"
              step="0.5"
              min="0.5"
              value={tpUsd}
              onChange={(e) => {
                const val = Number(e.target.value);
                setTpUsd(val);
                emit({ tpUsd: val });
              }}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
