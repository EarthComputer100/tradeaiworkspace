"use client";

import React, { useState, useEffect, useMemo } from "react";
import { SafetyComplianceControls, type ManagedRobot } from "@/components/admin/SafetyComplianceControls";
import { createClient } from "@/utils/supabase/client";
import {
  ShieldCheck,
  Power,
  DollarSign,
  Wrench,
  Server,
  Sliders,
  Terminal,
  Copy,
  Check,
  BookOpen,
  TrendingUp,
  Layers,
  RefreshCw,
} from "lucide-react";

type TabId = "controls" | "financials" | "runbook" | "maintenance";

interface SystemToggle {
  key: string;
  label: string;
  description: string;
  category: "Security" | "Risk & Compiler" | "Billing & Compute" | "Operations";
  enabled: boolean;
  impactNote: string;
}

const DEFAULT_TOGGLES: SystemToggle[] = [
  {
    key: "mobile_capture_shield",
    label: "Mobile Anti-Screenshot Blur & Dynamic Watermark",
    description:
      "Blurs .mq5 / .pine source previews on mobile app-switcher / blur events, blocks long-press copy, and stamps user email + date.",
    category: "Security",
    enabled: true,
    impactNote: "Protects proprietary code previews on iOS/Android & desktop browsers.",
  },
  {
    key: "pre_export_risk_audit",
    label: "Pre-Export 4-Guard Deterministic Risk Audit",
    description:
      "Scans React Flow graphs for Max Spread, Daily Drawdown, ATR Sizer, and Session Filter before .mq5/.ex5/.pine export.",
    category: "Risk & Compiler",
    enabled: true,
    impactNote: "Ensures every exported bot passes deterministic pre-flight verification.",
  },
  {
    key: "auto_attach_risk_guards",
    label: "1-Click Risk Guard Auto-Attach (Pro & Enterprise)",
    description:
      "Allows Pro ($29) and Enterprise ($99) users to inject missing deterministic risk guard nodes upstream of order execution.",
    category: "Risk & Compiler",
    enabled: true,
    impactNote: "Primary conversion driver from Free/Starter to Pro tier.",
  },
  {
    key: "ai_strategy_reader",
    label: "AI Strategy Reader (URL / Transcript / PDF Parser)",
    description:
      "Enables LLM parsing of trading rules into React Flow nodes. Turn OFF during LLM provider outages or API budget spikes.",
    category: "Billing & Compute",
    enabled: true,
    impactNote: "Consumes Workspace Credits + upstream LLM API tokens.",
  },
  {
    key: "paddle_billing_live",
    label: "Paddle MoR Checkout & Workspace Credit Top-Ups",
    description:
      "Enables subscription checkouts (1-mo free + 50% off Mo 2) and non-expiring Workspace Credit packs ($5 / $15 / $39).",
    category: "Billing & Compute",
    enabled: true,
    impactNote: "Connected to /api/webhooks/paddle and provision_paddle_credits RPC.",
  },
  {
    key: "strict_non_custodial_banner",
    label: "Non-Custodial Boundary & Global News Routing",
    description:
      "Enforces software-utility disclaimers across pricing/export modals and routes advanced users to Bloomberg, CNBC, Reuters, CNA.",
    category: "Operations",
    enabled: true,
    impactNote: "Maintains strict non-custodial compliance (no financial advice or liquidity custody).",
  },
  {
    key: "maintenance_mode",
    label: "Maintenance Mode (Pause Compilations & Exports)",
    description:
      "Temporarily pauses new code compilations and webhook credit deductions while you run database migrations or Vercel updates.",
    category: "Operations",
    enabled: false,
    impactNote: "Keep OFF during normal operation.",
  },
];

const RUNBOOK_ITEMS = [
  {
    title: "Fix Windows PowerShell UTF-8 Mojibake (Garbled Dashes / Checkmarks)",
    symptom: "Em-dashes (โ€”) or checkmarks (โ“) render as Thai/Latin characters (ยท or ยท",
    fixCommand: `$file = "app\\pricing\\page.tsx"
$text = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)
[System.IO.File]::WriteAllText($file, $text, (New-Object System.Text.UTF8Encoding($false)))`,
    explanation:
      "Always read and write TSX files with explicit UTF8Encoding($false) (UTF-8 without BOM) instead of bare Get-Content / Set-Content on Windows.",
  },
  {
    title: "Verify Paddle Webhook Signature & Idempotency",
    symptom: "User completed Paddle checkout, but workspace_credits did not increment in Supabase",
    fixCommand: `SELECT * FROM public.paddle_webhook_events ORDER BY processed_at DESC LIMIT 10;
SELECT * FROM public.credit_ledger ORDER BY created_at DESC LIMIT 10;`,
    explanation:
      "Check Vercel Runtime Logs for /api/webhooks/paddle (401 = PADDLE_WEBHOOK_SECRET mismatch; 200 with 'No matching userId' = guest checkout without custom_data.userId).",
  },
  {
    title: "Clear Stale Next.js / Turbopack Build Cache",
    symptom: "Module not found or stale component state after adding new TSX files",
    fixCommand: `Remove-Item -Recurse -Force .next -ErrorAction SilentlyContinue
npm run dev`,
    explanation:
      "Deletes corrupted Turbopack cache artifacts and forces a clean TypeScript + Next.js App Router rebuild.",
  },
];

export default function OperationsControlCenter() {
    const [luckyDrawWinner, setLuckyDrawWinner] = useState<string | null>(null);
  const runLuckyDraw = () => {
    const eligible = ["trader_alex (Rank #4)", "gold_bot_99 (Rank #5)", "quant_th (Rank #7)", "fx_mql5 (Rank #9)"];
    const pick = eligible[Math.floor(Math.random() * eligible.length)];
    setLuckyDrawWinner(pick);
  };
  const [safetyRobots, setSafetyRobots] = useState<ManagedRobot[]>([
    { id: "bot-001", userEmail: "trader@example.com", robotName: "Keystone Aurum v2", symbol: "XAUUSD", strategySummary: "H2 structure / H1 entry · MACD + ATR", status: "active", riskCapPct: 2 },
  ]);
  const supabase = useMemo(() => createClient(), []);
  const [activeTab, setActiveTab] = useState<TabId>("controls");
  const [toggles, setToggles] = useState<SystemToggle[]>(DEFAULT_TOGGLES);
  const [syncStatus, setSyncStatus] = useState<"synced" | "saving" | "local">("local");
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  // Financial Projection Simulator State
  const [freeUsers, setFreeUsers] = useState(400);
  const [starterUsers, setStarterUsers] = useState(65);
  const [proUsers, setProUsers] = useState(35);
  const [enterpriseUsers, setEnterpriseUsers] = useState(8);
  const [monthlyCreditTopupsUsd, setMonthlyCreditTopupsUsd] = useState(420);
  const [introDiscountSharePct, setIntroDiscountSharePct] = useState(25);
  const [infraAndAiCostUsd, setInfraAndAiCostUsd] = useState(195);

  // Load persisted switch states from Supabase if table exists
  useEffect(() => {
    let mounted = true;
    async function loadControls() {
      const { data, error } = await supabase.from("system_controls").select("key, enabled");
      if (!mounted) return;
      if (!error && data && data.length > 0) {
        const map = new Map(data.map((r: { key: string; enabled: boolean }) => [r.key, r.enabled]));
        setToggles((prev) =>
          prev.map((t) => (map.has(t.key) ? { ...t, enabled: Boolean(map.get(t.key)) } : t))
        );
        setSyncStatus("synced");
      }
    }
    loadControls();
    return () => {
      mounted = false;
    };
  }, [supabase]);

  const handleToggleSwitch = async (key: string) => {
    const target = toggles.find((t) => t.key === key);
    if (!target) return;
    const nextValue = !target.enabled;

    setToggles((prev) => prev.map((t) => (t.key === key ? { ...t, enabled: nextValue } : t)));
    setSyncStatus("saving");

    const { error } = await supabase
      .from("system_controls")
      .update({ enabled: nextValue, updated_at: new Date().toISOString() })
      .eq("key", key);

    setSyncStatus(error ? "local" : "synced");
  };

  // Financial Unit Economics Calculation
  const financials = useMemo(() => {
    const grossSubMrr = starterUsers * 9 + proUsers * 29 + enterpriseUsers * 99;
    // Account for users currently in 1-mo free trial or 50% off Month 2 promo
    const effectiveSubMrr = grossSubMrr * (1 - (introDiscountSharePct / 100) * 0.65);
    const totalGrossRevenue = effectiveSubMrr + monthlyCreditTopupsUsd;

    const paidTxCount = starterUsers + proUsers + enterpriseUsers + Math.round(monthlyCreditTopupsUsd / 15);
    // Paddle Merchant of Record fee (~5% + $0.50 per transaction, includes global VAT/Sales Tax handling)
    const paddleMorFees = totalGrossRevenue * 0.05 + paidTxCount * 0.5;

    // 30% of one-time credit pack revenue held as unearned deferred liability until credits are burned
    const deferredCreditReserve = monthlyCreditTopupsUsd * 0.3;

    const netOperatingProfit = totalGrossRevenue - paddleMorFees - infraAndAiCostUsd;
    const grossMarginPct =
      totalGrossRevenue > 0 ? Math.round((netOperatingProfit / totalGrossRevenue) * 100) : 0;

    return {
      grossSubMrr: Math.round(grossSubMrr),
      effectiveSubMrr: Math.round(effectiveSubMrr),
      totalGrossRevenue: Math.round(totalGrossRevenue),
      paddleMorFees: Math.round(paddleMorFees),
      deferredCreditReserve: Math.round(deferredCreditReserve),
      netOperatingProfit: Math.round(netOperatingProfit),
      grossMarginPct,
      annualRunRate: Math.round(netOperatingProfit * 12),
    };
  }, [
    starterUsers,
    proUsers,
    enterpriseUsers,
    monthlyCreditTopupsUsd,
    introDiscountSharePct,
    infraAndAiCostUsd,
  ]);

  const handleCopyCommand = (cmd: string, idx: number) => {
    navigator.clipboard.writeText(cmd);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1800);
  };

  const activeSwitchCount = toggles.filter((t) => t.enabled && t.key !== "maintenance_mode").length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Top Command Header */}
        <header className="rounded-2xl bg-slate-900 border border-slate-800 p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-1">
              <Server className="w-4 h-4" />
              <span>TradeaiWorkSpace ยท Backend Operations &amp; Financial Command</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">
              System Control Center &amp; Operations Manual
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Manage live feature switches, monitor non-custodial risk guards, troubleshoot builds,
              and model SaaS cash flow.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-slate-300">
                {activeSwitchCount} Active Modules
              </span>
            </div>
            <div className="px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs flex items-center gap-2">
              <RefreshCw className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-slate-300">
                State:{" "}
                <strong className="text-emerald-400 uppercase">{syncStatus}</strong>
              </span>
            </div>
          </div>
        </header>

        {/* Navigation Tabs */}
        <nav className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {[
            { id: "controls", label: "1. Live ON/OFF Controls", icon: Power },
            { id: "financials", label: "2. Financial Projections", icon: DollarSign },
            { id: "runbook", label: "3. Fix & Debug Runbook", icon: Wrench },
            { id: "maintenance", label: "4. Maintenance & Rules", icon: BookOpen },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as TabId)}
                className={`p-3.5 rounded-xl border text-left transition flex items-center gap-2.5 ${
                  isActive
                    ? "bg-emerald-500/15 border-emerald-500/50 text-white shadow-lg shadow-emerald-950/30"
                    : "bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700"
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-emerald-400" : ""}`} />
                <span className="text-xs sm:text-sm font-semibold">{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* TAB 1: LIVE ON/OFF CONTROLS */}
        {activeTab === "controls" && (
          <section className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {toggles.map((item) => {
                const isDangerToggle = item.key === "maintenance_mode";
                return (
                  <div
                    key={item.key}
                    className={`rounded-2xl border p-5 transition flex flex-col justify-between gap-4 ${
                      item.enabled
                        ? isDangerToggle
                          ? "bg-amber-950/20 border-amber-500/40"
                          : "bg-slate-900 border-slate-800"
                        : "bg-slate-900/50 border-slate-800/70 opacity-85"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <span className="inline-block text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-800 text-slate-300 mb-2">
                          {item.category}
                        </span>
                        <h3 className="text-base font-bold text-white">{item.label}</h3>
                        <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                          {item.description}
                        </p>
                      </div>

                      {/* Tactile ON / OFF Switch */}
                      <button
                        type="button"
                        role="switch"
                        aria-checked={item.enabled}
                        onClick={() => handleToggleSwitch(item.key)}
                        className={`relative inline-flex h-8 w-16 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                          item.enabled
                            ? isDangerToggle
                              ? "bg-amber-500"
                              : "bg-emerald-500"
                            : "bg-slate-700"
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-7 w-7 transform rounded-full bg-slate-950 shadow-md transition duration-200 ease-in-out flex items-center justify-center text-[9px] font-bold ${
                            item.enabled
                              ? "translate-x-8 text-emerald-400"
                              : "translate-x-0 text-slate-400"
                          }`}
                        >
                          {item.enabled ? "ON" : "OFF"}
                        </span>
                      </button>
                    </div>

                    <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
                      <span className="text-slate-400">{item.impactNote}</span>
                      <span
                        className={`font-mono font-semibold ${
                          item.enabled
                            ? isDangerToggle
                              ? "text-amber-400"
                              : "text-emerald-400"
                            : "text-slate-500"
                        }`}
                      >
                        {item.enabled ? "โ— ENABLED" : "โ— DISABLED"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* TAB 2: FINANCIAL MANAGEMENT & FUTURE PROJECTIONS */}
        {activeTab === "financials" && (
          <section className="space-y-6">
            {/* Top KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5">
                <span className="text-xs text-slate-400">Net Effective Monthly Revenue</span>
                <div className="text-2xl font-bold text-white mt-1">
                  ${financials.totalGrossRevenue.toLocaleString()}
                  <span className="text-xs font-normal text-slate-400"> / mo</span>
                </div>
                <p className="text-[11px] text-emerald-400 mt-1">
                  List MRR ${financials.grossSubMrr.toLocaleString()} + ${monthlyCreditTopupsUsd} top-ups
                </p>
              </div>

              <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5">
                <span className="text-xs text-slate-400">Net Operating Profit</span>
                <div className="text-2xl font-bold text-emerald-400 mt-1">
                  ${financials.netOperatingProfit.toLocaleString()}
                  <span className="text-xs font-normal text-slate-400"> / mo</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  {financials.grossMarginPct}% net margin after Paddle &amp; API burn
                </p>
              </div>

              <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5">
                <span className="text-xs text-slate-400">Projected 12-Mo Net Run Rate</span>
                <div className="text-2xl font-bold text-white mt-1">
                  ${financials.annualRunRate.toLocaleString()}
                  <span className="text-xs font-normal text-slate-400"> / yr</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Paddle MoR fees est. ${financials.paddleMorFees}/mo (tax handled)
                </p>
              </div>

              <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5">
                <span className="text-xs text-slate-400">Deferred Credit Liability Reserve</span>
                <div className="text-2xl font-bold text-amber-300 mt-1">
                  ${financials.deferredCreditReserve.toLocaleString()}
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  30% reserve for unburned non-expiring Workspace Credits
                </p>
              </div>
            </div>

            {/* Interactive Subscriber & Cost Sliders */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-2xl bg-slate-900 border border-slate-800 p-6 space-y-4">
                <div className="flex items-center gap-2 text-sm font-bold text-white">
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                  <span>Active Subscriber &amp; Credit Pack Mix</span>
                </div>

                {[
                  { label: "Free Tier Users ($0/mo)", val: freeUsers, set: setFreeUsers, max: 5000, step: 25 },
                  { label: "Starter Subscribers ($9/mo)", val: starterUsers, set: setStarterUsers, max: 1000, step: 5 },
                  { label: "Pro Subscribers ($29/mo)", val: proUsers, set: setProUsers, max: 500, step: 5 },
                  { label: "Enterprise Subscribers ($99/mo)", val: enterpriseUsers, set: setEnterpriseUsers, max: 200, step: 1 },
                  { label: "One-Time Workspace Credit Packs ($/mo)", val: monthlyCreditTopupsUsd, set: setMonthlyCreditTopupsUsd, max: 5000, step: 20 },
                ].map((s) => (
                  <div key={s.label} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-300">{s.label}</span>
                      <span className="font-mono font-semibold text-emerald-400">{s.val}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={s.max}
                      step={s.step}
                      value={s.val}
                      onChange={(e) => s.set(Number(e.target.value))}
                      className="w-full accent-emerald-500 cursor-pointer"
                    />
                  </div>
                ))}
              </div>

              <div className="rounded-2xl bg-slate-900 border border-slate-800 p-6 space-y-5">
                <div className="flex items-center gap-2 text-sm font-bold text-white">
                  <Sliders className="w-4 h-4 text-emerald-400" />
                  <span>Promotional Cohort &amp; Infrastructure Burn</span>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-300">
                      Users in Intro Offer (1-Mo Free + 50% Off Mo 2)
                    </span>
                    <span className="font-mono font-semibold text-amber-300">
                      {introDiscountSharePct}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={80}
                    step={5}
                    value={introDiscountSharePct}
                    onChange={(e) => setIntroDiscountSharePct(Number(e.target.value))}
                    className="w-full accent-amber-400 cursor-pointer"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-300">
                      Monthly Fixed Burn (Vercel + Supabase + LLM API Tokens)
                    </span>
                    <span className="font-mono font-semibold text-rose-300">
                      ${infraAndAiCostUsd}/mo
                    </span>
                  </div>
                  <input
                    type="range"
                    min={25}
                    max={2500}
                    step={15}
                    value={infraAndAiCostUsd}
                    onChange={(e) => setInfraAndAiCostUsd(Number(e.target.value))}
                    className="w-full accent-rose-400 cursor-pointer"
                  />
                </div>

                <div className="rounded-xl bg-slate-950 border border-slate-800 p-4 text-xs text-slate-300 space-y-2">
                  <p className="font-semibold text-white">Accounting &amp; Cash-Flow Rules:</p>
                  <ul className="list-disc pl-4 space-y-1 text-slate-400">
                    <li>
                      <strong>Paddle Merchant of Record:</strong> Paddle collects and remits global
                      VAT/GST/Sales Tax before payout, keeping Thai &amp; overseas compliance clean.
                    </li>
                    <li>
                      <strong>Non-Expiring Credits:</strong> Keep at least 25โ€“30% of top-up revenue
                      in reserve to cover future LLM Strategy Reader token usage.
                    </li>
                    <li>
                      <strong>Reinvestment Allocation:</strong> Transfer monthly net surplus after
                      tax &amp; API reserve according to your capital allocation plan.
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* TAB 3: FIX & DEBUG RUNBOOK */}
        {activeTab === "runbook" && (
          <section className="space-y-4">
            {RUNBOOK_ITEMS.map((item, idx) => (
              <div
                key={item.title}
                className="rounded-2xl bg-slate-900 border border-slate-800 p-5 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{item.title}</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => handleCopyCommand(item.fixCommand, idx)}
                    className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 transition"
                  >
                    {copiedIdx === idx ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Copied Fix</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Command</span>
                      </>
                    )}
                  </button>
                </div>

                <p className="text-xs text-amber-300">
                  <strong>Symptom:</strong> {item.symptom}
                </p>

                <pre className="overflow-x-auto rounded-xl bg-slate-950 border border-slate-800 p-3.5 font-mono text-xs text-emerald-300">
                  {item.fixCommand}
                </pre>

                <p className="text-xs text-slate-400">{item.explanation}</p>
              </div>
            ))}
          </section>
        )}

        {/* TAB 4: ROUTINE MAINTENANCE & COMPLIANCE MANUAL */}
        {activeTab === "maintenance" && (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-2xl bg-slate-900 border border-slate-800 p-6 space-y-4">
              <div className="flex items-center gap-2 text-base font-bold text-white">
                <Layers className="w-4 h-4 text-emerald-400" />
                <span>Weekly &amp; Monthly Maintenance Cadence</span>
              </div>
              <ul className="space-y-3 text-xs text-slate-300">
                <li className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <strong className="text-emerald-400 block mb-0.5">
                    Weekly ยท Webhook &amp; Credit Ledger Audit
                  </strong>
                  Verify zero failed deliveries in Paddle Developer Tools โ’ Notifications and confirm{" "}
                  <code className="text-slate-200">credit_ledger</code> balances match active users.
                </li>
                <li className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <strong className="text-emerald-400 block mb-0.5">
                    Bi-Weekly ยท Compiler &amp; Risk Guard Regression Test
                  </strong>
                  Export one sample <code className="text-slate-200">.mq5</code> and{" "}
                  <code className="text-slate-200">.pine</code> strategy with all 4 Pre-Flight Risk
                  Guards attached and verify clean compilation in MetaEditor 5 &amp; TradingView.
                </li>
                <li className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <strong className="text-emerald-400 block mb-0.5">
                    Monthly ยท Vercel, Supabase &amp; LLM Token Review
                  </strong>
                  Compare monthly LLM Strategy Reader token spend against Workspace Credit pack
                  redemptions and adjust credit costs per parse if needed.
                </li>
              </ul>
            </div>

            <div className="rounded-2xl bg-slate-900 border border-slate-800 p-6 space-y-4">
              <div className="flex items-center gap-2 text-base font-bold text-white">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Non-Custodial Boundaries &amp; Platform Rules</span>
              </div>
              <ul className="space-y-3 text-xs text-slate-300">
                <li className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <strong className="text-white block mb-0.5">
                    1. Strictly Non-Custodial Software Utility
                  </strong>
                  TradeaiWorkSpace never holds user funds, connects to live broker APIs to execute
                  trades, or assumes liability for user liquidity or accounting value.
                </li>
                <li className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <strong className="text-white block mb-0.5">
                    2. Zero Profit-Projection Visuals
                  </strong>
                  Never display guaranteed equity curves or simulated profit-projection images. All
                  risk tools (Max Spread, Daily DD, ATR Sizer, Session Filter) are user-configured
                  deterministic code blocks.
                </li>
                <li className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <strong className="text-white block mb-0.5">
                    3. Advanced-Tier Global Market Coverage
                  </strong>
                  Direct advanced-tier users to global financial news coverage (Bloomberg, CNBC,
                  Reuters, CNA) rather than local bank advisory channels.
                </li>
              </ul>
            </div>
          </section>
        )}
                      <section className="mt-6 rounded-xl border border-amber-500/30 bg-slate-950 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-white">Robot Development Robot Development Robot Development Arena Lucky Draw (Outside Top 3)</h3>
              <p className="text-xs text-slate-400">
                Picks a random eligible participant ranked #4 or below for non-cash platform rewards (Workspace Credits or 1-month Cloud VPS).
              </p>
            </div>
            <button
              type="button"
              onClick={runLuckyDraw}
              className="rounded-lg bg-amber-400 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-300"
            >
              Run Lucky Draw
            </button>
          </div>
          {luckyDrawWinner && (
            <div className="mt-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
              Winner selected: <strong className="text-white">{luckyDrawWinner}</strong>
            </div>
          )}
        </section>

        <section className="mt-6">
          <SafetyComplianceControls
            robots={safetyRobots}
            onPauseRobot={(robotId, reason) => {
              console.log("Paused:", robotId, reason);
              setSafetyRobots((prev) => prev.map((r) => (r.id === robotId ? { ...r, status: "paused_safety" } : r)));
            }}
            onResumeRobot={(robotId) => {
              setSafetyRobots((prev) => prev.map((r) => (r.id === robotId ? { ...r, status: "active" } : r)));
            }}
            onAdjustRiskCap={(robotId, newCapPct, note) => {
              console.log("Adjusted cap:", robotId, newCapPct, note);
              setSafetyRobots((prev) => prev.map((r) => (r.id === robotId ? { ...r, riskCapPct: newCapPct } : r)));
            }}
          />
        </section>
      </div>
    </div>
  );
}




