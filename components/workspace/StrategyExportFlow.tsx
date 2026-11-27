"use client";

import React, { useState, useEffect } from "react";
import { z } from "zod";
import { createClient } from "@/utils/supabase/client";
import { RISK_TIER_PRESETS } from "@/lib/seeds/riskTierPresets";
import {
  RiskTierCodeEnum,
  SubscriptionTierEnum,
} from "@/lib/schemas/strategyPreset";
import { generatePineScriptV6 } from "@/lib/compilers/pineScriptGenerator";

type RiskTierCode = z.infer<typeof RiskTierCodeEnum>;
type SubscriptionTier = z.infer<typeof SubscriptionTierEnum>;
type PresetItem = (typeof RISK_TIER_PRESETS)[RiskTierCode];
type ExportFormat = "ex5_compiled" | "mq5_source" | "pine_script_v6";

interface StrategyExportFlowProps {
  userTier?: SubscriptionTier;
  initialConsentAccepted?: boolean;
}

const TIER_BADGES: Record<RiskTierCode, { label: string; minPlan: string; badgeClass: string }> = {
  tier_1_capital_preservation: {
    label: "Tier 1 · Capital Preservation",
    minPlan: "Pro ($29)",
    badgeClass: "border-emerald-600/30 bg-emerald-50 text-emerald-800",
  },
  tier_2_core_session: {
    label: "Tier 2 · Core Session",
    minPlan: "Free",
    badgeClass: "border-teal-600/30 bg-teal-50 text-teal-800",
  },
  tier_3_multi_asset_divergence: {
    label: "Tier 3 · Multi-Asset Divergence",
    minPlan: "Advanced ($99)",
    badgeClass: "border-amber-600/30 bg-amber-50 text-amber-900",
  },
  tier_4_high_freq_volatility: {
    label: "Tier 4 · High-Frequency Volatility",
    minPlan: "Free",
    badgeClass: "border-stone-400/40 bg-stone-100 text-stone-800",
  },
};

function getField<T>(obj: unknown, key: string, fallback: T): T {
  if (typeof obj === "object" && obj !== null && Object.prototype.hasOwnProperty.call(obj, key)) {
    return (obj as Record<string, T>)[key];
  }
  return fallback;
}

function getDefaultDrawdown(preset: PresetItem): number {
  const nested = getField<Record<string, unknown> | undefined>(preset, "riskGuardrails", undefined);
  if (nested && typeof nested.drawdownAlertPct === "number") return nested.drawdownAlertPct;
  return getField<number>(preset, "drawdownAlertPct", 5.0);
}

function getMaxRisk(preset: PresetItem): number {
  const nested = getField<Record<string, unknown> | undefined>(preset, "riskGuardrails", undefined);
  if (nested && typeof nested.maxRiskPerTradePct === "number") return nested.maxRiskPerTradePct;
  return getField<number>(preset, "maxRiskPerTradePct", 1.0);
}

function getTimeframeLabel(preset: PresetItem): string {
  return (
    getField<string | undefined>(preset, "timeframe", undefined) ??
    getField<string | undefined>(preset, "entryTimeframe", undefined) ??
    "M15"
  );
}

function getRolloverWindow(preset: PresetItem): string {
  const nested = getField<Record<string, unknown> | undefined>(preset, "riskGuardrails", undefined);
  const start =
    (nested?.rolloverPauseStartUtc as string | undefined) ??
    getField<string>(preset, "rolloverPauseStartUtc", "21:50");
  const end =
    (nested?.rolloverPauseEndUtc as string | undefined) ??
    getField<string>(preset, "rolloverPauseEndUtc", "22:15");
  return `${start}–${end} UTC`;
}

export function StrategyExportFlow({
  userTier = "free",
  initialConsentAccepted = false,
}: StrategyExportFlowProps) {
  const [liveTier, setLiveTier] = useState<SubscriptionTier>(userTier);
  const [selectedTier, setSelectedTier] = useState<RiskTierCode>("tier_2_core_session");
  const preset: PresetItem = RISK_TIER_PRESETS[selectedTier];

  const [strategyName, setStrategyName] = useState("MyFirstBot_v1");
  const [drawdownAlertPct, setDrawdownAlertPct] = useState<number>(() =>
    getDefaultDrawdown(preset)
  );
  const [exportFormat, setExportFormat] = useState<ExportFormat>("ex5_compiled");

  // Legal Click-Wrap State
  const [hasConsent, setHasConsent] = useState(initialConsentAccepted);
  const [showConsentModal, setShowConsentModal] = useState(false);
  const [cTerms, setCTerms] = useState(false);
  const [cNoAdvice, setCNoAdvice] = useState(false);
  const [cRisk, setCRisk] = useState(false);

  // Export & Post-Export Deployment Card State
  const [isExporting, setIsExporting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [exportedFileName, setExportedFileName] = useState<string | null>(null);
  const [pinePreview, setPinePreview] = useState<string | null>(null);
  const [copiedPine, setCopiedPine] = useState(false);

  // Sync live Supabase Auth, credit_wallets tier, and legal_consents status
  useEffect(() => {
    const supabase = createClient();

    const syncUserAccount = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setLiveTier("free");
        setHasConsent(false);
        return;
      }

      const [walletRes, consentRes] = await Promise.all([
        supabase
          .from("credit_wallets")
          .select("subscription_tier")
          .eq("user_id", user.id)
          .maybeSingle(),
        supabase
          .from("legal_consents")
          .select("id")
          .eq("user_id", user.id)
          .eq("accepted_terms", true)
          .eq("accepted_no_advice", true)
          .eq("accepted_hypothetical_risk", true)
          .limit(1)
          .maybeSingle(),
      ]);

      const parsedTier = SubscriptionTierEnum.safeParse(walletRes.data?.subscription_tier);
      setLiveTier(parsedTier.success ? parsedTier.data : "free");
      setHasConsent(Boolean(consentRes.data));
    };

    syncUserAccount();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      syncUserAccount();
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (liveTier !== "advanced_99" && exportFormat === "mq5_source") {
      setExportFormat("ex5_compiled");
    }
  }, [liveTier, exportFormat]);

  const handleSelectPreset = (tierCode: RiskTierCode) => {
    setSelectedTier(tierCode);
    setDrawdownAlertPct(getDefaultDrawdown(RISK_TIER_PRESETS[tierCode]));
    setErrorMsg(null);
    setPinePreview(null);
  };

  const buildUpdatedConfig = () => {
    const existingGuardrails = getField<Record<string, unknown> | undefined>(
      preset,
      "riskGuardrails",
      undefined
    );

    return existingGuardrails
      ? {
          ...preset,
          riskGuardrails: {
            ...existingGuardrails,
            drawdownAlertPct,
            drawdownAction: "alert_only",
          },
        }
      : {
          ...preset,
          drawdownAlertPct,
          drawdownAction: "alert_only",
        };
  };

  const triggerDownload = async () => {
    setIsExporting(true);
    setErrorMsg(null);
    setPinePreview(null);

    try {
      const updatedConfig = buildUpdatedConfig();

      if (exportFormat === "pine_script_v6") {
        const pineCode = generatePineScriptV6(updatedConfig, {
          strategyName,
          userIdWatermark: "tws_verified",
        });

        const safeFile = `${strategyName.replace(/[^a-zA-Z0-9_-]/g, "_")}.pine`;
        const blob = new Blob([pineCode], { type: "text/plain;charset=utf-8" });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = safeFile;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);

        setPinePreview(pineCode);
        setExportedFileName(safeFile);
        setIsExporting(false);
        return;
      }

      const res = await fetch("/api/strategies/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          strategyName,
          format: exportFormat,
          config: updatedConfig,
        }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error ?? "EXPORT_FAILED");
      }

      const blob = await res.blob();
      const ext = exportFormat === "mq5_source" ? "mq5" : "ex5";
      const safeFile = `${strategyName.replace(/[^a-zA-Z0-9_-]/g, "_")}.${ext}`;

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = safeFile;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);

      setExportedFileName(safeFile);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Export failed");
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportClick = () => {
    if (!hasConsent) {
      setShowConsentModal(true);
      return;
    }
    triggerDownload();
  };

  const handleAcceptConsent = async () => {
    setIsExporting(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/legal-consent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          acceptedTerms: cTerms,
          acceptedNoAdvice: cNoAdvice,
          acceptedHypotheticalRisk: cRisk,
        }),
      });
      if (!res.ok) throw new Error("CONSENT_SAVE_FAILED");

      setHasConsent(true);
      setShowConsentModal(false);
      await triggerDownload();
    } catch {
      setErrorMsg("Could not record legal consent. Please sign in and try again.");
      setIsExporting(false);
    }
  };

  const handleCopyPine = async () => {
    if (!pinePreview) return;
    await navigator.clipboard.writeText(pinePreview);
    setCopiedPine(true);
    setTimeout(() => setCopiedPine(false), 2000);
  };

  const isSourceLocked = liveTier !== "advanced_99";

  return (
    <div
      style={{
        backgroundColor: "var(--bg-surface, #ffffff)",
        borderColor: "var(--border-color, #e5e0d8)",
        color: "var(--text-primary, #1c1917)",
      }}
      className="mx-auto max-w-5xl space-y-6 rounded-2xl border p-6 shadow-sm sm:p-8"
    >
      {/* Header */}
      <div
        style={{ borderColor: "var(--border-color, #e5e0d8)" }}
        className="flex flex-wrap items-center justify-between gap-4 border-b pb-4"
      >
        <div>
          <span className="inline-block rounded-full bg-emerald-100/80 px-3 py-0.5 text-xs font-semibold text-emerald-800">
            Step 3 · Mechanical Risk Tiers & Multi-Platform Export
          </span>
          <h2 className="mt-2 text-xl font-bold tracking-tight text-stone-900">
            Select Risk Profile & Compile Your Strategy
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-emerald-600/30 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-900">
            Plan: {liveTier.toUpperCase()}
          </span>
          <span
            style={{
              backgroundColor: "var(--bg-subtle, #f5f2eb)",
              borderColor: "var(--border-color, #e5e0d8)",
            }}
            className="rounded-full border px-3.5 py-1 text-xs font-medium text-stone-700"
          >
            Non-Custodial · Alert-Only (1%–15%)
          </span>
        </div>
      </div>

      {/* Step 1: 4 Risk Tier Cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        {(Object.keys(RISK_TIER_PRESETS) as RiskTierCode[]).map((tierCode) => {
          const item = RISK_TIER_PRESETS[tierCode];
          const meta = TIER_BADGES[tierCode];
          const active = selectedTier === tierCode;

          return (
            <button
              key={tierCode}
              type="button"
              onClick={() => handleSelectPreset(tierCode)}
              style={{
                backgroundColor: active ? "#f0fdf4" : "var(--bg-subtle, #f7f4ed)",
                borderColor: active ? "#047857" : "var(--border-color, #e5e0d8)",
              }}
              className={`flex flex-col justify-between rounded-xl border p-4 text-left transition ${
                active ? "ring-2 ring-emerald-700/20" : "hover:border-stone-400"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}>
                    {meta.label}
                  </span>
                  <span className="text-xs font-medium text-stone-500">{meta.minPlan}</span>
                </div>
                <p className="mt-2.5 text-sm font-semibold text-stone-900">{item.archetype}</p>
                <p className="mt-1 text-xs text-stone-600">
                  Symbols: {item.symbols.join(", ")} · TF: {getTimeframeLabel(item)}
                </p>
              </div>
              <div
                style={{ borderColor: "var(--border-color, #e5e0d8)" }}
                className="mt-3 flex items-center justify-between border-t pt-2 text-[11px] font-medium text-stone-600"
              >
                <span>Max Risk/Trade: {getMaxRisk(item)}%</span>
                <span>Default DD Alert: {getDefaultDrawdown(item)}%</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Step 2: Guardrail & Export Format Controls */}
      <div
        style={{
          backgroundColor: "var(--bg-subtle, #f7f4ed)",
          borderColor: "var(--border-color, #e5e0d8)",
        }}
        className="grid grid-cols-1 gap-5 rounded-xl border p-5 sm:grid-cols-3"
      >
        <div>
          <label className="block text-xs font-semibold text-stone-700">Strategy File Name</label>
          <input
            type="text"
            value={strategyName}
            onChange={(e) => setStrategyName(e.target.value)}
            style={{ borderColor: "var(--border-color, #d6d0c4)" }}
            className="mt-1.5 w-full rounded-lg border bg-white px-3 py-2 text-sm text-stone-900 focus:border-emerald-700 focus:outline-none"
          />
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-stone-700">
              Drawdown Alert (1%–15%)
            </label>
            <span className="text-xs font-bold text-emerald-800">
              {drawdownAlertPct.toFixed(1)}% (Alert Only)
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={15}
            step={0.5}
            value={drawdownAlertPct}
            onChange={(e) => setDrawdownAlertPct(parseFloat(e.target.value))}
            className="mt-3 w-full accent-emerald-700"
          />
          <p className="mt-1 text-[11px] text-stone-500">
            Sends MT5 / TradingView alert; never force-closes positions.
          </p>
        </div>

        <div>
          <label className="block text-xs font-semibold text-stone-700">Target Platform Format</label>
          <div className="mt-1.5 grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => setExportFormat("ex5_compiled")}
              className={`rounded-lg border px-2 py-2 text-xs font-semibold transition ${
                exportFormat === "ex5_compiled"
                  ? "border-emerald-700 bg-emerald-700 text-white"
                  : "border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
              }`}
            >
              MT5 .EX5
            </button>
            <button
              type="button"
              onClick={() => setExportFormat("pine_script_v6")}
              className={`rounded-lg border px-2 py-2 text-xs font-semibold transition ${
                exportFormat === "pine_script_v6"
                  ? "border-emerald-700 bg-emerald-700 text-white"
                  : "border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
              }`}
            >
              Pine v6
            </button>
            <button
              type="button"
              disabled={isSourceLocked}
              onClick={() => setExportFormat("mq5_source")}
              title={isSourceLocked ? "Upgrade to Advanced ($99/mo) for raw .mq5 source" : ""}
              className={`rounded-lg border px-2 py-2 text-xs font-semibold transition ${
                isSourceLocked
                  ? "cursor-not-allowed border-stone-200 bg-stone-100 text-stone-400"
                  : exportFormat === "mq5_source"
                  ? "border-emerald-700 bg-emerald-700 text-white"
                  : "border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
              }`}
            >
              {isSourceLocked ? ".MQ5 ($99)" : "MT5 .MQ5"}
            </button>
          </div>
        </div>
      </div>

      {/* Error Banner */}
      {errorMsg && (
        <div className="rounded-lg border border-rose-300 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-800">
          Export blocked: {errorMsg}
        </div>
      )}

      {/* Primary Action Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-stone-500">
          Includes UTC rollover spread filter ({getRolloverWindow(preset)}).
        </p>
        <button
          type="button"
          disabled={isExporting}
          onClick={handleExportClick}
          className="rounded-xl bg-emerald-800 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-900 disabled:opacity-50"
        >
          {isExporting
            ? "Compiling..."
            : exportFormat === "pine_script_v6"
            ? "Generate & Download Pine Script v6 (.pine) →"
            : exportFormat === "mq5_source"
            ? "Generate & Download Raw .MQ5 →"
            : "Generate & Download Compiled .EX5 →"}
        </button>
      </div>

      {/* Pine Script v6 Preview Box */}
      {pinePreview && (
        <div
          style={{
            backgroundColor: "var(--bg-subtle, #f7f4ed)",
            borderColor: "var(--border-color, #e5e0d8)",
          }}
          className="rounded-xl border p-4"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-900">
              TradingView Pine Script v6 Ready — Paste into Pine Editor
            </span>
            <button
              type="button"
              onClick={handleCopyPine}
              className="rounded-lg border border-emerald-700 bg-white px-3 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-50"
            >
              {copiedPine ? "Copied!" : "Copy Pine v6 Code"}
            </button>
          </div>
          <pre className="mt-3 max-h-64 overflow-auto rounded-lg border border-stone-200 bg-white p-3 font-mono text-xs leading-relaxed text-stone-800">
            {pinePreview}
          </pre>
        </div>
      )}

      {/* Post-Export Broker & MT5 VPS Deployment Card */}
      {exportedFileName && (
        <div className="rounded-xl border border-emerald-600/30 bg-emerald-50/70 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-emerald-950">
                Export Ready: {exportedFileName}
              </h3>
              <p className="mt-0.5 text-xs text-stone-700">
                Deploy your self-hosted strategy into your own MetaTrader 5 or TradingView account.
              </p>
            </div>
            <span className="rounded-full border border-emerald-600/30 bg-white px-3 py-1 text-[11px] font-semibold text-emerald-900">
              Self-Hosted Execution
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-stone-200 bg-white p-3.5 shadow-2xs">
              <p className="text-xs font-bold text-stone-900">1. Raw Spread Execution</p>
              <p className="mt-1 text-[11px] text-stone-600">
                Recommended for XAUUSD & major pairs on Equinix NY4/LD5 low-latency servers.
              </p>
              <a
                href="https://www.icmarkets.com"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2.5 inline-block text-xs font-semibold text-emerald-800 hover:underline"
              >
                Open IC Markets MT5 →
              </a>
            </div>

            <div className="rounded-lg border border-stone-200 bg-white p-3.5 shadow-2xs">
              <p className="text-xs font-bold text-stone-900">2. Multi-Asset MT5 Broker</p>
              <p className="mt-1 text-[11px] text-stone-600">
                Alternative Tier-1 ECN execution environment for indices and FX.
              </p>
              <a
                href="https://pepperstone.com"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2.5 inline-block text-xs font-semibold text-emerald-800 hover:underline"
              >
                Open Pepperstone MT5 →
              </a>
            </div>

            <div className="rounded-lg border border-stone-200 bg-white p-3.5 shadow-2xs">
              <p className="text-xs font-bold text-stone-900">3. 24/5 Cloud Uptime</p>
              <p className="mt-1 text-[11px] text-stone-600">
                Right-click your MT5 account → Register a Virtual Server for uninterrupted execution.
              </p>
              <span className="mt-2.5 inline-block text-xs font-semibold text-stone-700">
                Built-in MetaTrader VPS
              </span>
            </div>
          </div>

          <p className="mt-3 text-[11px] text-stone-500">
            Disclosure: TradeaiWorkSpace LLC is a non-custodial software tool. We never hold funds
            or execute trades on your behalf. Partner links may earn an affiliate commission at no
            extra cost to you.
          </p>
        </div>
      )}

      {/* Click-Wrap Compliance Modal */}
      {showConsentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/75 p-4 backdrop-blur-xs">
          <div
            style={{ backgroundColor: "#ffffff", color: "#1c1917" }}
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-stone-300 p-6 shadow-2xl"
          >
            <h3 className="text-lg font-bold text-stone-900">
              Non-Custodial Software & Risk Acknowledgment
            </h3>
            <p className="mt-1 text-xs text-stone-600">
              Required once before exporting strategies from TradeaiWorkSpace LLC.
            </p>

            <div className="mt-4 space-y-3.5 text-xs leading-relaxed text-stone-800">
              <label
                style={{ whiteSpace: "normal", display: "flex" }}
                className="cursor-pointer items-start gap-2.5"
              >
                <input
                  type="checkbox"
                  checked={cTerms}
                  onChange={(e) => setCTerms(e.target.checked)}
                  className="mt-0.5 shrink-0 accent-emerald-700"
                />
                <span style={{ whiteSpace: "normal" }}>
                  I understand TradeaiWorkSpace provides self-hosted software tools only and never
                  holds client funds, manages accounts, or executes trades.
                </span>
              </label>

              <label
                style={{ whiteSpace: "normal", display: "flex" }}
                className="cursor-pointer items-start gap-2.5"
              >
                <input
                  type="checkbox"
                  checked={cNoAdvice}
                  onChange={(e) => setCNoAdvice(e.target.checked)}
                  className="mt-0.5 shrink-0 accent-emerald-700"
                />
                <span style={{ whiteSpace: "normal" }}>
                  I acknowledge that strategy presets and generated code do not constitute
                  investment, financial, or regulated brokerage advice.
                </span>
              </label>

              <label
                style={{ whiteSpace: "normal", display: "flex" }}
                className="cursor-pointer items-start gap-2.5"
              >
                <input
                  type="checkbox"
                  checked={cRisk}
                  onChange={(e) => setCRisk(e.target.checked)}
                  className="mt-0.5 shrink-0 accent-emerald-700"
                />
                <span style={{ whiteSpace: "normal" }}>
                  I understand backtested performance is hypothetical, drawdown thresholds send
                  alerts only without auto-closing positions, and I will test on a Demo account
                  first.
                </span>
              </label>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowConsentModal(false)}
                className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-xs font-medium text-stone-700 hover:bg-stone-100"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!cTerms || !cNoAdvice || !cRisk || isExporting}
                onClick={handleAcceptConsent}
                className="rounded-lg bg-emerald-800 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-900 disabled:opacity-40"
              >
                Accept & Download Strategy
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}