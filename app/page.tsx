"use client";

import React, { useState, useEffect, useRef } from "react";
import { z } from "zod";
import { createClient } from "@/utils/supabase/client";
import { SubscriptionTierEnum } from "@/lib/schemas/strategyPreset";
import { generatePineScriptV6 } from "@/lib/compilers/pineScriptGenerator";
import { generateMql5Code } from "@/lib/compilers/mql5Generator";
import StrategyCanvas from "@/components/StrategyCanvas";
type SubscriptionTier = z.infer<typeof SubscriptionTierEnum>;

const MARKETS = [
  { id: "gold", name: "Gold", ticker: "XAUUSD", icon: "🪙", desc: "Safe-haven precious metal", atrBase: 1.8 },
  { id: "forex", name: "Forex", ticker: "EURUSD", icon: "💱", desc: "Major currency pairs", atrBase: 0.0012 },
  { id: "crypto", name: "Crypto", ticker: "BTCUSD", icon: "₿", desc: "24/7 digital assets", atrBase: 320.0 },
  { id: "stocks", name: "Stocks", ticker: "NVDA", icon: "📈", desc: "Leading US equities", atrBase: 0.85 },
  { id: "indices", name: "Indices", ticker: "NAS100", icon: "🏛️", desc: "Broad market benchmarks", atrBase: 28.0 },
] as const;

const FREQUENCIES = [
  { id: "frequent", name: "Frequent", icon: "⚡", subtitle: "Multiple setups daily", timeframe: "M15", holdTime: "1–4 Hours", fast: 8, slow: 18 },
  { id: "balanced", name: "Balanced", icon: "📅", subtitle: "Several setups weekly", timeframe: "H1", holdTime: "1–2 Days", fast: 9, slow: 21 },
  { id: "selective", name: "Selective", icon: "🎯", subtitle: "Only highest-conviction moves", timeframe: "H4", holdTime: "3–7 Days", fast: 20, slow: 50 },
] as const;

const GOALS = [
  { id: "preserve", name: "Preserve Capital", icon: "🛡️", subtitle: "Stricter noise filter & early alerts", drawdown: 4, atrMult: 1.25, riskLabel: "Conservative" },
  { id: "steady", name: "Steady Growth", icon: "📈", subtitle: "Balanced protection & opportunity", drawdown: 6, atrMult: 1.0, riskLabel: "Moderate" },
  { id: "aggressive", name: "Aggressive Growth", icon: "🚀", subtitle: "Wider alert threshold & faster entries", drawdown: 11, atrMult: 0.75, riskLabel: "Elevated" },
] as const;

const STYLES = [
  { id: "ai", name: "Let AI Choose", icon: "🤖", badge: "Recommended", desc: "Automatically matches the highest-clarity rule to your market" },
  { id: "trend", name: "Follow Trends", icon: "📈", badge: "", desc: "Rides sustained upward or downward momentum waves" },
  { id: "breakout", name: "Trade Breakouts", icon: "💥", badge: "", desc: "Enters when price breaks cleanly out of quiet consolidation" },
  { id: "range", name: "Trade Ranges", icon: "↔️", badge: "", desc: "Buys near support floors and sells near resistance ceilings" },
  { id: "reversal", name: "Reversals", icon: "🔄", badge: "", desc: "Spots overextended moves snapping back toward average value" },
] as const;

const POPULAR_PRESETS = [
  { title: "Gold Trend Rider (XAUUSD)", tag: "Most Popular", icon: "🪙", marketId: "gold", freqId: "balanced", goalId: "preserve", styleId: "trend", summary: "Captures steady Gold trends while filtering out low-volume chop." },
  { title: "London Breakout (EURUSD)", tag: "Forex Favorite", icon: "💱", marketId: "forex", freqId: "frequent", goalId: "steady", styleId: "breakout", summary: "Targets crisp EURUSD momentum expansions during active sessions." },
  { title: "NASDAQ Momentum (NAS100)", tag: "Tech Momentum", icon: "🏛️", marketId: "indices", freqId: "balanced", goalId: "steady", styleId: "trend", summary: "Follows strong institutional trend waves on NAS100." },
  { title: "BTC Weekend Trend (BTCUSD)", tag: "24/7 Crypto", icon: "₿", marketId: "crypto", freqId: "selective", goalId: "preserve", styleId: "trend", summary: "Filters noisy crypto swings to focus on major directional moves." },
  { title: "NVDA Earnings Momentum (NVDA)", tag: "US Stocks", icon: "📈", marketId: "stocks", freqId: "balanced", goalId: "steady", styleId: "trend", summary: "Rides sustained tech stock momentum with strict chop filtering." },
  { title: "Gold Safe-Haven Pullback (XAUUSD)", tag: "Conservative", icon: "🛡️", marketId: "gold", freqId: "selective", goalId: "preserve", styleId: "reversal", summary: "Waits for calm pullbacks on Gold before signaling entries." },
  { title: "EURUSD Range Guardian (EURUSD)", tag: "Low Volatility", icon: "↔️", marketId: "forex", freqId: "balanced", goalId: "preserve", styleId: "range", summary: "Designed for steady sideways sessions with early 4% alerts." },
  { title: "ETH Trend & Breakout (BTCUSD)", tag: "Crypto Swing", icon: "⚡", marketId: "crypto", freqId: "balanced", goalId: "steady", styleId: "breakout", summary: "Captures high-energy crypto breakouts while skipping flat weekends." },
] as const;

const DEMO_CHAPTERS = [
  {
    badge: "CHAPTER 1 OF 4 • 0:00 – 0:08",
    title: "1. The 3-Click Beginner Setup",
    desc: "Pick Gold, Balanced Frequency, and Preserve Capital. No empty prompt boxes and zero indicator math required on screen one.",
    pills: ["🪙 Market: Gold", "📅 Pace: Balanced", "🛡️ Goal: Preserve Capital"],
  },
  {
    badge: "CHAPTER 2 OF 4 • 0:08 – 0:22",
    title: "2. Plain-English Visual Graph & Health Score",
    desc: "Inspect your connected Trend Detector and Noise Protection nodes, click ? Explain This on any step, and verify your 92/100 Strategy Health Score.",
    pills: ["📈 Trend Detector", "🛡️ Noise Protection", "📊 Health Score: 92/100"],
  },
  {
    badge: "CHAPTER 3 OF 4 • 0:22 – 0:34",
    title: "3. Non-Custodial Drawdown Peace of Mind",
    desc: "Set your personal warning threshold (1%–15%). Your robot sends instant Push/Email alerts and never auto-closes your positions.",
    pills: ["🔔 Push & Email Alerts", "🔒 Non-Custodial Design", "✋ You Stay in Control"],
  },
  {
    badge: "CHAPTER 4 OF 4 • 0:34 – 0:45",
    title: "4. One-Click MT5 & TradingView Export",
    desc: "Confirm your non-custodial understanding and download clean, ready-to-compile .ex5, .mq5, and .pine strategy files in seconds.",
    pills: ["⬇ MetaTrader 5 (.ex5/.mq5)", "⬇ TradingView (.pine)", "✓ Validated Output"],
  },
];

export default function TradeaiWorkSpaceStudio() {
  // Live Supabase User & Subscription State
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [liveTier, setLiveTier] = useState<SubscriptionTier>("free");
  const [hasServerConsent, setHasServerConsent] = useState(false);

  // Main Navigation & Wizard State
  const [mainView, setMainView] = useState<"builder" | "howto">("builder");
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [experienceMode, setExperienceMode] = useState<"beginner" | "expert">("beginner");
  const [canvasView, setCanvasView] = useState<"graph" | "freeform" | "inputs">("graph");

  // Source Importer & Presets
  const [showAllPresets, setShowAllPresets] = useState(false);
  const [heroSourceType, setHeroSourceType] = useState<"youtube" | "tradingview" | "photo" | "url">("tradingview");
  const [heroUrl, setHeroUrl] = useState("https://www.tradingview.com/chart/XAUUSD/9kLmP2-Liquidity");
  const [studioUrl, setStudioUrl] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Strategy Configuration State
  const [marketId, setMarketId] = useState<string>("gold");
  const [freqId, setFreqId] = useState<string>("balanced");
  const [goalId, setGoalId] = useState<string>("preserve");
  const [styleId, setStyleId] = useState<string>("ai");
  const [logicEngine, setLogicEngine] = useState<"ema" | "rsi">("ema");
  const [customRobotName, setCustomRobotName] = useState("Gold Trend Rider");
  const [timeframe, setTimeframe] = useState("H1");
  const [fastPeriod, setFastPeriod] = useState(9);
  const [slowPeriod, setSlowPeriod] = useState(21);
  const [rsiPeriod, setRsiPeriod] = useState(14);
  const [rsiOversold, setRsiOversold] = useState(30);
  const [atrThreshold, setAtrThreshold] = useState(2.25);
  const [drawdownPct, setDrawdownPct] = useState(4);
  const [comfortVal, setComfortVal] = useState(45);
  const [naturalRule, setNaturalRule] = useState(
    "Buy Gold on H1 when 9 EMA crosses above 21 EMA and ATR(14) is above 2.25, alert at 4% drawdown"
  );
  const [assemblyIndex, setAssemblyIndex] = useState(0);

  // Export, Code Drawer & Alerts
  const [pushAlert, setPushAlert] = useState(true);
  const [emailAlert, setEmailAlert] = useState(true);
  const [consentChecked, setConsentChecked] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [codeDrawerOpen, setCodeDrawerOpen] = useState(false);
  const [codeTab, setCodeTab] = useState<"mql5" | "pine">("mql5");

  // Modals, AI Drawer & Toast
  const [explainKey, setExplainKey] = useState<string | null>(null);
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const [demoChapter, setDemoChapter] = useState(0);
  const [proModalOpen, setProModalOpen] = useState(false);
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);
  const [aiInput, setAiInput] = useState("");
  const [aiMessages, setAiMessages] = useState<{ sender: "ai" | "user"; text: string; ticketId?: string | null; originalIssue?: string; escalated?: boolean }[]>([
    {
      sender: "ai",
      text: "Hi! I am your TradeaiWorkSpace AI Co-Pilot. Ask me anything about your robot’s Trend Detector, Noise Protection filter, or non-custodial drawdown alerts.",
    },
  ]);
  const [walkthroughChapter, setWalkthroughChapter] = useState(0);
  const [howToFilter, setHowToFilter] = useState("all");
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3400);
  };

  // Sync live Supabase Auth, credit_wallets tier, and legal_consents
  useEffect(() => {
    const supabase = createClient();
    const syncAccount = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setUserEmail(null);
        setLiveTier("free");
        setHasServerConsent(false);
        return;
      }

      setUserEmail(user.email ?? "Authenticated User");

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
      const accepted = Boolean(consentRes.data);
      setHasServerConsent(accepted);
      if (accepted) setConsentChecked(true);
    };

    syncAccount();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      syncAccount();
    });

    return () => subscription.unsubscribe();
  }, []);

  // Step 4 AI Assembly Animation
  useEffect(() => {
    if (wizardStep !== 4) return;
    setAssemblyIndex(0);
    const interval = setInterval(() => {
      setAssemblyIndex((prev) => {
        if (prev >= 4) {
          clearInterval(interval);
          setTimeout(() => setWizardStep(5), 600);
          return 4;
        }
        return prev + 1;
      });
    }, 340);
    return () => clearInterval(interval);
  }, [wizardStep]);

  const activeMarket = MARKETS.find((m) => m.id === marketId) || MARKETS[0];
  const activeFreq = FREQUENCIES.find((f) => f.id === freqId) || FREQUENCIES[1];
  const activeGoal = GOALS.find((g) => g.id === goalId) || GOALS[0];

  const effectiveStyleName =
    styleId === "ai"
      ? marketId === "forex"
        ? "Breakout & Momentum"
        : "Trend Following"
      : STYLES.find((s) => s.id === styleId)?.name || "Trend Following";

  const applyWizardToParams = (mId = marketId, fId = freqId, gId = goalId, sId = styleId) => {
    const m = MARKETS.find((x) => x.id === mId) || MARKETS[0];
    const f = FREQUENCIES.find((x) => x.id === fId) || FREQUENCIES[1];
    const g = GOALS.find((x) => x.id === gId) || GOALS[0];

    setTimeframe(f.timeframe);
    setFastPeriod(f.fast);
    setSlowPeriod(f.slow);
    setLogicEngine(sId === "reversal" || sId === "range" ? "rsi" : "ema");
    const scaledAtr = m.atrBase * g.atrMult;
    setAtrThreshold(m.atrBase < 0.01 ? Number(scaledAtr.toFixed(4)) : Number(scaledAtr.toFixed(2)));
    setDrawdownPct(g.drawdown);
  };

  const handleSelectPreset = (p: (typeof POPULAR_PRESETS)[number]) => {
    setMarketId(p.marketId);
    setFreqId(p.freqId);
    setGoalId(p.goalId);
    setStyleId(p.styleId);
    setCustomRobotName(p.title);
    applyWizardToParams(p.marketId, p.freqId, p.goalId, p.styleId);
    setWizardStep(5);
    showToast(`Loaded "${p.title}" preset`);
  };

  const handleUrlExtract = (raw: string) => {
    const lower = raw.toLowerCase();
    let nextMarket = "forex";
    let nextName = "Extracted URL Strategy";
    if (lower.includes("xau") || lower.includes("gold")) {
      nextMarket = "gold";
      nextName = "Extracted Gold EMA Strategy";
    } else if (lower.includes("btc") || lower.includes("crypto")) {
      nextMarket = "crypto";
      nextName = "Extracted Crypto Momentum";
    } else if (lower.includes("nas") || lower.includes("us100")) {
      nextMarket = "indices";
      nextName = "Extracted NASDAQ Strategy";
    } else if (lower.includes("nvda") || lower.includes("stock")) {
      nextMarket = "stocks";
      nextName = "Extracted Equity Momentum";
    }
    setMarketId(nextMarket);
    setCustomRobotName(nextName);
    applyWizardToParams(nextMarket, freqId, goalId, styleId);
    setWizardStep(5);
    showToast(`Extracted "${nextName}" rules & safety guardrails`);
  };

  const handleParseNaturalRule = () => {
    const lower = naturalRule.toLowerCase();
    if (lower.includes("gold") || lower.includes("xau")) setMarketId("gold");
    else if (lower.includes("forex") || lower.includes("eur")) setMarketId("forex");
    else if (lower.includes("crypto") || lower.includes("btc")) setMarketId("crypto");
    else if (lower.includes("stock") || lower.includes("nvda")) setMarketId("stocks");
    else if (lower.includes("nas") || lower.includes("index")) setMarketId("indices");

    const tfMatch = naturalRule.match(/\b(M5|M15|M30|H1|H4|D1)\b/i);
    if (tfMatch) setTimeframe(tfMatch[1].toUpperCase());

    if (lower.includes("rsi") || lower.includes("reversal")) {
      setLogicEngine("rsi");
      setStyleId("reversal");
      const rsiMatch = naturalRule.match(/rsi\s*\(?\s*(\d{1,2})\s*\)?/i);
      if (rsiMatch) setRsiPeriod(Math.max(5, Math.min(50, Number(rsiMatch[1]))));
    } else {
      setLogicEngine("ema");
      setStyleId("trend");
      const emaMatch = naturalRule.match(/(\d{1,3})\s*(?:ema)?\s*(?:crosses|\/)\s*(?:above)?\s*(\d{1,3})/i);
      if (emaMatch) {
        const a = Number(emaMatch[1]);
        const b = Number(emaMatch[2]);
        setFastPeriod(Math.min(a, b));
        setSlowPeriod(Math.max(a, b));
      }
    }

    const atrMatch = naturalRule.match(/atr(?:\(\d+\))?\s*(?:is\s*)?(?:above|>)\s*(\d+(?:\.\d+)?)/i);
    if (atrMatch) setAtrThreshold(Number(atrMatch[1]));

    const ddMatch = naturalRule.match(/(\d{1,2})\s*%\s*(?:drawdown|alert)/i) || naturalRule.match(/alert\s*(?:at)?\s*(\d{1,2})\s*%/i);
    if (ddMatch) setDrawdownPct(Math.max(1, Math.min(15, Number(ddMatch[1]))));

    showToast("Parsed & updated visual strategy nodes");
  };

  const handleComfortChange = (val: number) => {
    setComfortVal(val);
    const fast = Math.max(5, Math.round(18 - (val / 100) * 12));
    const slow = Math.max(fast + 8, Math.round(45 - (val / 100) * 28));
    const atrFactor = 1.45 - (val / 100) * 0.85;
    const rawAtr = activeMarket.atrBase * atrFactor;
    const dd = Math.max(2, Math.min(14, Math.round(3 + (val / 100) * 10)));

    setFastPeriod(fast);
    setSlowPeriod(slow);
    setAtrThreshold(activeMarket.atrBase < 0.01 ? Number(rawAtr.toFixed(4)) : Number(rawAtr.toFixed(2)));
    setDrawdownPct(dd);
  };

  // Health Score Calculation
  let healthScore = 94;
  const warnings: string[] = [];
  if (slowPeriod - fastPeriod < 6) {
    healthScore -= 12;
    warnings.push("Fast trend speed is very close to slow baseline — may trigger frequent signals.");
  }
  if (drawdownPct > 12) {
    healthScore -= 10;
    warnings.push(`Drawdown alert set at ${drawdownPct}% (above 12%) — higher account swing tolerance.`);
  }
  if (atrThreshold > activeMarket.atrBase * 1.8) {
    healthScore -= 8;
    warnings.push("Noise protection filter is very strict — fewer trades expected.");
  }
  healthScore = Math.max(55, Math.min(98, healthScore));

  // Build Strategy Config Payload for Backend Compilers
  const buildCompilerConfig = () => ({
    tierCode: "tier_2_core_session",
    archetype: effectiveStyleName,
    symbols: [activeMarket.ticker],
    entryTimeframe: timeframe,
    indicators: {
      fastEma: fastPeriod,
      slowEma: slowPeriod,
      atrPeriod: 14,
      minAtrThreshold: atrThreshold,
      rsiPeriod,
      rsiOversold,
    },
    riskGuardrails: {
      maxRiskPerTradePct: 1.0,
      drawdownAlertPct: drawdownPct,
      drawdownAction: "alert_only",
      enablePushAlert: pushAlert,
      enableEmailAlert: emailAlert,
      rolloverPauseStartUtc: "21:50",
      rolloverPauseEndUtc: "22:15",
    },
  });

  // Real Backend Export Handler (.ex5, .mq5, or Pine Script v6)
  const handleRealExport = async (target: "ex5_compiled" | "mq5_source" | "pine_script_v6") => {
    if (!consentChecked) {
      showToast("Please check the non-custodial confirmation box first");
      return;
    }

    if (target === "mq5_source" && liveTier !== "advanced_99") {
      showToast("Raw .MQ5 source requires the Advanced ($99/mo) plan. Use .EX5 or Pine v6 on Free!");
      return;
    }

    setIsExporting(true);
    try {
      // Record legal consent on backend if signed in and not yet saved
      if (userEmail && !hasServerConsent) {
        await fetch("/api/legal-consent", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            acceptedTerms: true,
            acceptedNoAdvice: true,
            acceptedHypotheticalRisk: true,
          }),
        });
        setHasServerConsent(true);
      }

      const safeName = customRobotName.replace(/[^a-zA-Z0-9_-]/g, "_") || `TradeaiWorkSpace_${activeMarket.ticker}`;
      const config = buildCompilerConfig();

      if (target === "pine_script_v6") {
        const pineCode = generatePineScriptV6(config, {
          strategyName: safeName,
          userIdWatermark: userEmail ? "tws_verified" : "tws_free",
        });
        const blob = new Blob([pineCode], { type: "text/plain;charset=utf-8" });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${safeName}.pine`;
        a.click();
        window.URL.revokeObjectURL(url);
        showToast(`Downloaded ${safeName}.pine (Pine Script v6)`);
        setIsExporting(false);
        return;
      }

      const res = await fetch("/api/strategies/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          strategyName: safeName,
          format: target,
          config,
        }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error ?? "EXPORT_BLOCKED");
      }

      const blob = await res.blob();
      const ext = target === "mq5_source" ? "mq5" : "ex5";
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${safeName}.${ext}`;
      a.click();
      window.URL.revokeObjectURL(url);
      showToast(`Downloaded ${safeName}.${ext} (Non-Custodial Alert Mode)`);
    } catch (err: unknown) {
      showToast(`Export blocked: ${err instanceof Error ? err.message : "Error"}`);
    } finally {
      setIsExporting(false);
    }
  };

  const previewPineCode = generatePineScriptV6(buildCompilerConfig(), {
    strategyName: customRobotName.replace(/[^a-zA-Z0-9_-]/g, "_"),
    userIdWatermark: "tws_preview",
  });

  const previewMql5Code = generateMql5Code(buildCompilerConfig(), {
    strategyName: customRobotName,
  });

  const handleSendAi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiInput.trim()) return;
    const question = aiInput.trim();
    setAiMessages((prev) => [...prev, { sender: "user", text: question }]);
    setAiInput("");

    try {
      const res = await fetch("/api/support/triage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "triage",
          userIssue: question,
          workspaceContext: {
            tier: liveTier,
            market: activeMarket.ticker,
            timeframe,
            drawdownPct,
            lastError: toastMsg,
          },
        }),
      });
      const data = await res.json();
      setAiMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text:
            data.resolution ||
            `Your ${activeMarket.name} (${activeMarket.ticker}) robot uses a ${fastPeriod}/${slowPeriod} Trend Detector with a ${drawdownPct}% non-custodial drawdown alert.`,
          ticketId: data.ticketId ?? null,
          originalIssue: question,
          escalated: false,
        },
      ]);
    } catch {
      setAiMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text: "I encountered a connection hiccup, but you can escalate this directly to our Backoffice team below.",
          originalIssue: question,
          escalated: false,
        },
      ]);
    }
  };

  const handleEscalateTicket = async (msgIndex: number, ticketId?: string | null, originalIssue?: string) => {
    try {
      const res = await fetch("/api/support/triage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "escalate",
          ticketId,
          userIssue: originalIssue || "User requested backoffice escalation",
          workspaceContext: {
            tier: liveTier,
            market: activeMarket.ticker,
            timeframe,
            drawdownPct,
          },
        }),
      });
      const data = await res.json();
      setAiMessages((prev) =>
        prev.map((m, idx) =>
          idx === msgIndex
            ? {
                ...m,
                escalated: true,
                text: `${m.text}\n\n📋 Escalated to Backoffice (Ticket #${String(data.ticketId || "").slice(0, 8)}). An AI-assisted root-cause & action plan has been attached for our support engineers.`,
              }
            : m
        )
      );
      showToast("Reported to Backoffice with AI Action Plan");
    } catch {
      showToast("Could not reach backoffice endpoint");
    }
  };

  return (
    <div className="obsidian-grid-bg min-h-screen text-slate-200 antialiased selection:bg-cyan-500/30 selection:text-cyan-200 overflow-x-hidden">
      {/* TOP NAVIGATION BAR */}
      <header className="border-b border-cyan-500/15 bg-[#050912]/90 backdrop-blur-xl sticky top-0 z-30">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            <button
              type="button"
              onClick={() => {
                setMainView("builder");
                setWizardStep(1);
              }}
              className="flex items-center gap-3 text-left group focus:outline-none"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 via-cyan-400 to-indigo-500 p-[1px] shadow-lg shadow-cyan-500/20 group-hover:scale-105 transition-transform">
                <div className="w-full h-full rounded-[11px] bg-[#060b14] flex items-center justify-center font-bold text-sm text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 to-cyan-300">
                  TW
                </div>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-bold tracking-tight text-white text-lg">
                  Trade<span className="text-cyan-400">ai</span>WorkSpace
                </span>
                <span className="px-2.5 py-0.5 text-[10px] font-mono uppercase tracking-wider rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">
                  Guided Algo Studio
                </span>
              </div>
            </button>

            <nav className="inline-flex items-center rounded-xl bg-[#09101d] p-1 border border-slate-800/90">
              <button
                type="button"
                onClick={() => setMainView("builder")}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  mainView === "builder"
                    ? "bg-cyan-500/15 text-cyan-200 border border-cyan-400/45 shadow-sm"
                    : "text-slate-400 hover:text-slate-200 border border-transparent"
                }`}
              >
                Strategy Builder
              </button>
              <button
                type="button"
                onClick={() => setMainView("howto")}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                  mainView === "howto"
                    ? "bg-cyan-500/15 text-cyan-200 border border-cyan-400/45 shadow-sm"
                    : "text-slate-400 hover:text-slate-200 border border-transparent"
                }`}
              >
                <span>How-To &amp; Walkthroughs</span>
                <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-emerald-500/15 text-emerald-300 border border-emerald-400/30">
                  NEW
                </span>
              </button>
            </nav>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            {/* Live Plan Badge & Login Link */}
            <a
              href="/login"
              className="px-3 py-1.5 rounded-xl bg-[#09101d] border border-emerald-500/35 text-xs font-mono text-emerald-300 hover:bg-slate-800 transition-all"
            >
              {userEmail ? `Plan: ${liveTier.toUpperCase()}` : "Plan: FREE · Sign In"}
            </a>

            {/* Beginner / Expert Toggle */}
            <div className="inline-flex items-center rounded-xl bg-[#09101d] p-1 border border-slate-800">
              <button
                type="button"
                onClick={() => setExperienceMode("beginner")}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  experienceMode === "beginner"
                    ? "bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 text-cyan-200 border border-cyan-400/45"
                    : "text-slate-400 hover:text-slate-200 border border-transparent"
                }`}
              >
                Beginner Mode
              </button>
              <button
                type="button"
                onClick={() => {
                  setExperienceMode("expert");
                  if (wizardStep === 5) setCodeDrawerOpen(true);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  experienceMode === "expert"
                    ? "bg-gradient-to-r from-indigo-500/25 to-cyan-500/25 text-cyan-200 border border-cyan-400/45"
                    : "text-slate-400 hover:text-slate-200 border border-transparent"
                }`}
              >
                Expert Mode
              </button>
            </div>

            <button
              type="button"
              onClick={() => setAiDrawerOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-500/20 via-teal-500/20 to-emerald-500/20 hover:from-cyan-500/30 hover:to-emerald-500/30 border border-cyan-400/50 text-cyan-200 text-xs font-semibold flex items-center gap-1.5 shadow-[0_0_16px_rgba(6,182,212,0.2)] transition-all"
            >
              <span>✦ Ask our AI</span>
            </button>
          </div>
        </div>
      </header>

      {/* WIZARD PROGRESS STEPPER BAR */}
      {mainView === "builder" && (
        <div className="border-b border-slate-800/70 bg-[#070c17]/80 backdrop-blur-md">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-1 sm:pb-0">
              {[
                { num: 1, label: "Welcome" },
                { num: 2, label: "Market & Pace" },
                { num: 3, label: "Goal & Style" },
                { num: 4, label: "AI Assembly" },
                { num: 5, label: "Meet Your Robot" },
              ].map((st, idx) => (
                <React.Fragment key={st.num}>
                  {idx > 0 && <span className="text-slate-700 text-xs">→</span>}
                  <button
                    type="button"
                    onClick={() => setWizardStep(st.num as 1 | 2 | 3 | 4 | 5)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs transition-all ${
                      wizardStep === st.num
                        ? "font-semibold bg-cyan-500/15 text-cyan-200 border border-cyan-400/50"
                        : st.num < wizardStep
                        ? "font-medium text-emerald-300 border border-emerald-500/25 bg-emerald-500/10"
                        : "font-medium text-slate-400 hover:text-slate-200 border border-transparent"
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center font-mono text-[11px] font-bold ${
                        wizardStep === st.num
                          ? "bg-cyan-400 text-slate-950"
                          : st.num < wizardStep
                          ? "bg-emerald-500/25 text-emerald-300"
                          : "bg-slate-800 text-slate-400"
                      }`}
                    >
                      {st.num}
                    </span>
                    <span>{st.label}</span>
                  </button>
                </React.Fragment>
              ))}
            </div>

            <div className="flex items-center gap-3 text-xs">
              <span className="hidden lg:inline-flex items-center gap-1.5 text-slate-400 font-mono text-[11px]">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span>Non-Custodial Alert Architecture</span>
              </span>
              <button
                type="button"
                onClick={() => setWizardStep(5)}
                className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-cyan-300 font-medium transition-all"
              >
                Skip to Visual Studio →
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {mainView === "builder" ? (
          <>
            {/* STEP 1: WELCOME HERO & ONE-CLICK PRESETS */}
            {wizardStep === 1 && (
              <section className="space-y-8">
                <div className="cyber-panel rounded-3xl p-6 sm:p-10 lg:p-12 relative overflow-hidden">
                  <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-center relative z-10">
                    <div className="xl:col-span-7 space-y-6">
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-400/30 text-emerald-300 text-xs font-mono">
                        <span>✦</span>
                        <span>Guided Step-by-Step Strategy Builder</span>
                      </div>

                      <h1 className="text-3xl sm:text-5xl font-bold text-white tracking-tight leading-[1.12]">
                        Build Your Trading Robot
                        <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-cyan-300 to-indigo-400">
                          In Under 5 Minutes
                        </span>
                      </h1>

                      <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
                        No coding. No confusing indicators. Answer three quick questions about what you want to trade and your comfort with risk—our AI designs, checks, and packages your robot for MetaTrader 5 and TradingView.
                      </p>

                      <div className="flex flex-wrap items-center gap-3.5 pt-1">
                        <button
                          type="button"
                          onClick={() => setWizardStep(2)}
                          className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-emerald-400 via-cyan-400 to-indigo-500 hover:brightness-110 text-slate-950 font-bold text-sm tracking-wide shadow-[0_0_28px_rgba(34,211,238,0.35)] transition-all"
                        >
                          Start Guided Wizard →
                        </button>
                        <button
                          type="button"
                          onClick={() => setWizardStep(5)}
                          className="px-5 py-3.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-slate-200 font-medium text-sm transition-all"
                        >
                          Open Visual Node Studio
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDemoChapter(0);
                            setDemoModalOpen(true);
                          }}
                          className="px-4 py-3.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 font-medium text-sm flex items-center gap-2 transition-all"
                        >
                          <span className="w-5 h-5 rounded-full bg-cyan-400 text-slate-950 flex items-center justify-center text-[10px] font-bold">
                            ▶
                          </span>
                          <span>Watch 45-Sec Demo</span>
                        </button>
                      </div>

                      <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-300">
                        <span className="flex items-center gap-1.5">
                          <strong className="text-emerald-400">✓</strong> MT5 (.ex5 / .mq5) Compatible
                        </span>
                        <span className="flex items-center gap-1.5">
                          <strong className="text-emerald-400">✓</strong> TradingView (.pine) Ready
                        </span>
                        <span className="flex items-center gap-1.5">
                          <strong className="text-emerald-400">✓</strong> Plain-English Explanations
                        </span>
                        <span className="flex items-center gap-1.5">
                          <strong className="text-emerald-400">✓</strong> Non-Custodial Protection
                        </span>
                      </div>
                    </div>

                    {/* Right Column: AI Guided Blueprint + Import Source Strategy */}
                    <div className="xl:col-span-5 flex flex-col items-stretch space-y-4">
                      <div className="w-full p-5 rounded-2xl bg-[#070d19]/95 border border-cyan-500/30 shadow-2xl space-y-3.5">
                        <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                          <span>AI GUIDED BLUEPRINT</span>
                          <span className="text-emerald-400 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            <span>READY</span>
                          </span>
                        </div>
                        <div className="space-y-2.5 text-xs">
                          <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between">
                            <span className="text-slate-300">1. Choose Market</span>
                            <span className="text-cyan-300 font-mono font-medium">Gold / Forex</span>
                          </div>
                          <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between">
                            <span className="text-slate-300">2. Set Risk Comfort</span>
                            <span className="text-emerald-300 font-mono font-medium">Protected</span>
                          </div>
                          <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between">
                            <span className="text-slate-300">3. Health Check</span>
                            <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-400/30 font-mono font-semibold">
                              92 / 100
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="w-full p-5 rounded-2xl bg-[#070d19]/95 border border-slate-800/95 shadow-2xl space-y-3.5">
                        <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                          <span className="text-slate-200 font-semibold tracking-wider">IMPORT SOURCE STRATEGY</span>
                          <span className="text-[10px] text-cyan-400 shrink-0">AI RULE PARSER</span>
                        </div>

                        <div className="grid grid-cols-4 gap-1.5">
                          {(
                            [
                              { id: "youtube", icon: "▶", label: "YouTube" },
                              { id: "tradingview", icon: "◈", label: "TradingView" },
                              { id: "photo", icon: "🖼", label: "Photo" },
                              { id: "url", icon: "🔗", label: "URL" },
                            ] as const
                          ).map((pill) => (
                            <button
                              key={pill.id}
                              type="button"
                              onClick={() => {
                                setHeroSourceType(pill.id);
                                if (pill.id === "photo") fileInputRef.current?.click();
                                else if (pill.id === "youtube")
                                  setHeroUrl("https://www.youtube.com/watch?v=XAUUSD-9EMA-Strategy");
                                else if (pill.id === "tradingview")
                                  setHeroUrl("https://www.tradingview.com/chart/XAUUSD/9kLmP2-Liquidity");
                                else setHeroUrl("https://www.mql5.com/en/code/mt5/experts/ema-atr-guard");
                              }}
                              className={`px-2 py-1.5 rounded-lg text-[11px] font-mono font-medium border flex items-center justify-center gap-1 transition-all ${
                                heroSourceType === pill.id
                                  ? "border-cyan-400/75 bg-cyan-500/15 text-cyan-200 shadow-[0_0_14px_rgba(6,182,212,0.25)]"
                                  : "border-slate-800 bg-[#04070d] text-slate-400 hover:text-slate-200"
                              }`}
                            >
                              <span>{pill.icon}</span>
                              <span>{pill.label}</span>
                            </button>
                          ))}
                        </div>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) {
                              setHeroUrl(`[Photo] ${f.name}`);
                              showToast(`Chart screenshot "${f.name}" loaded`);
                            }
                          }}
                        />

                        <label className="text-xs text-slate-400 block">
                          Paste a YouTube, TradingView Idea, chart photo, or strategy URL:
                        </label>

                        <div className="rounded-xl bg-[#04070d] border border-cyan-500/35 focus-within:border-cyan-400 p-1.5 flex items-center gap-2">
                          <span className="px-2.5 py-1.5 rounded-lg bg-cyan-500/10 border border-cyan-400/40 text-cyan-300 font-mono text-[11px] font-semibold shrink-0">
                            {heroSourceType === "youtube"
                              ? "YT"
                              : heroSourceType === "tradingview"
                              ? "TV"
                              : heroSourceType === "photo"
                              ? "IMG"
                              : "URL"}
                          </span>
                          <input
                            type="text"
                            value={heroUrl}
                            onChange={(e) => setHeroUrl(e.target.value)}
                            className="min-w-0 flex-1 bg-transparent text-xs font-mono text-cyan-300 placeholder-slate-500 outline-none truncate"
                          />
                          <button
                            type="button"
                            onClick={() => handleUrlExtract(heroUrl)}
                            className="px-3.5 py-2 rounded-lg bg-[#06b6d4] hover:bg-cyan-400 text-slate-950 font-bold text-xs whitespace-nowrap shadow-[0_0_14px_rgba(6,182,212,0.35)] transition-all shrink-0"
                          >
                            Extract Rules
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Platform Compatibility Strip */}
                <div className="rounded-2xl bg-[#070c17]/90 border border-slate-800/90 px-5 py-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
                    <span className="text-[11px] font-mono uppercase tracking-widest text-slate-400">
                      COMPATIBLE WITH / EXPORT FOR:
                    </span>
                    <span className="text-slate-200 font-semibold text-sm">◈ TradingView</span>
                    <span className="text-slate-200 font-semibold text-sm">⬡ MetaTrader 5 / MT5</span>
                    <span className="text-slate-200 font-semibold text-sm">❖ Binance</span>
                    <span className="text-slate-200 font-semibold text-sm">❖ FTMO</span>
                    <span className="text-slate-200 font-semibold text-sm">▮ IC Funded</span>
                  </div>
                  <p className="text-center text-[11px] text-slate-500">
                    Exports standalone strategy files compatible with these platforms • Non-custodial &amp; independent software
                  </p>
                </div>

                {/* One-Click Popular Marketplace Presets */}
                <div className="space-y-4 pt-1">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                    <div className="space-y-1">
                      <h2 className="text-lg sm:text-xl font-bold text-white">
                        Or Jump Right In With a Popular One-Click Preset
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-400">
                        Pre-configured by our AI for beginners—click any card to inspect and customize your robot immediately.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowAllPresets((prev) => !prev)}
                      className="self-start sm:self-auto px-3 py-1.5 rounded-lg bg-[#09101d] hover:bg-slate-800 border border-slate-800 text-xs font-mono text-cyan-300 transition-all shrink-0"
                    >
                      {showAllPresets ? "Show Top 4 Templates ↑" : "Show All 8 Templates ↓"}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {(showAllPresets ? POPULAR_PRESETS : POPULAR_PRESETS.slice(0, 4)).map((p) => (
                      <button
                        key={p.title}
                        type="button"
                        onClick={() => handleSelectPreset(p)}
                        className="choice-card rounded-2xl p-4 text-left flex flex-col justify-between space-y-3 group"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xl">{p.icon}</span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">
                              {p.tag}
                            </span>
                          </div>
                          <h3 className="text-sm font-bold text-white group-hover:text-cyan-300 transition-colors">
                            {p.title}
                          </h3>
                          <p className="text-xs text-slate-400 leading-relaxed">{p.summary}</p>
                        </div>
                        <span className="text-[11px] font-mono text-emerald-300 pt-1">Customize Robot →</span>
                      </button>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* STEP 2: MARKET & PACE */}
            {wizardStep === 2 && (
              <section className="max-w-4xl mx-auto space-y-6">
                <div className="cyber-panel rounded-3xl p-6 sm:p-8 space-y-8">
                  <div className="space-y-1.5">
                    <span className="text-xs font-mono uppercase tracking-wider text-cyan-400">
                      Step 2 of 5 • Market &amp; Pace
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-bold text-white">What do you want to trade?</h2>
                    <p className="text-xs sm:text-sm text-slate-400">
                      Pick one market below. Our AI automatically adjusts volatility guards and pip/point scaling for you.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5">
                    {MARKETS.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          setMarketId(m.id);
                          setCustomRobotName(`${m.name} Guided Robot`);
                        }}
                        className={`choice-card ${marketId === m.id ? "selected" : ""} rounded-2xl p-4 text-left space-y-2`}
                      >
                        <div className="text-2xl">{m.icon}</div>
                        <div className="text-sm font-bold text-white">{m.name}</div>
                        <div className="text-[11px] font-mono text-cyan-300">{m.ticker}</div>
                        <div className="text-[11px] text-slate-400 leading-snug">{m.desc}</div>
                      </button>
                    ))}
                  </div>

                  <div className="space-y-3 pt-2 border-t border-slate-800/80">
                    <div>
                      <h3 className="text-lg font-semibold text-white">How often do you want trades?</h3>
                      <p className="text-xs text-slate-400">
                        We map your preferred pace into optimal chart timeframes behind the scenes.
                      </p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                      {FREQUENCIES.map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setFreqId(f.id)}
                          className={`choice-card ${freqId === f.id ? "selected" : ""} rounded-2xl p-4 text-left space-y-1.5`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xl">{f.icon}</span>
                            <span className="text-[11px] font-mono text-slate-400">Hold: {f.holdTime}</span>
                          </div>
                          <div className="text-sm font-bold text-white">{f.name}</div>
                          <div className="text-xs text-slate-400">{f.subtitle}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 flex items-center justify-between border-t border-slate-800/80">
                    <button
                      type="button"
                      onClick={() => setWizardStep(1)}
                      className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-slate-300"
                    >
                      ← Back
                    </button>
                    <button
                      type="button"
                      onClick={() => setWizardStep(3)}
                      className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 hover:brightness-110 text-slate-950 font-bold text-xs sm:text-sm shadow-lg shadow-cyan-500/20"
                    >
                      Next: Goal &amp; Style →
                    </button>
                  </div>
                </div>
              </section>
            )}

            {/* STEP 3: GOAL & STYLE */}
            {wizardStep === 3 && (
              <section className="max-w-4xl mx-auto space-y-6">
                <div className="cyber-panel rounded-3xl p-6 sm:p-8 space-y-8">
                  <div className="space-y-1.5">
                    <span className="text-xs font-mono uppercase tracking-wider text-cyan-400">
                      Step 3 of 5 • Risk &amp; Approach
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-bold text-white">What is your primary goal?</h2>
                    <p className="text-xs sm:text-sm text-slate-400">
                      This automatically configures your noise protection filter and non-custodial drawdown alert threshold.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                    {GOALS.map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => setGoalId(g.id)}
                        className={`choice-card ${goalId === g.id ? "selected" : ""} rounded-2xl p-4 text-left space-y-1.5`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xl">{g.icon}</span>
                          <span className="text-[11px] font-mono text-emerald-300">{g.drawdown}% Alert</span>
                        </div>
                        <div className="text-sm font-bold text-white">{g.name}</div>
                        <div className="text-xs text-slate-400">{g.subtitle}</div>
                      </button>
                    ))}
                  </div>

                  <div className="space-y-3 pt-2 border-t border-slate-800/80">
                    <div>
                      <h3 className="text-lg font-semibold text-white">Pick a trading style</h3>
                      <p className="text-xs text-slate-400">
                        Not sure? Leave <strong className="text-cyan-300">Let AI Choose</strong> selected—it pairs the strongest style with your market.
                      </p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                      {STYLES.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setStyleId(s.id)}
                          className={`choice-card ${styleId === s.id ? "selected" : ""} rounded-2xl p-4 text-left space-y-1.5`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xl">{s.icon}</span>
                            {s.badge && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/15 text-emerald-300 border border-emerald-400/35">
                                {s.badge}
                              </span>
                            )}
                          </div>
                          <div className="text-sm font-bold text-white">{s.name}</div>
                          <div className="text-xs text-slate-400 leading-snug">{s.desc}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 flex items-center justify-between border-t border-slate-800/80">
                    <button
                      type="button"
                      onClick={() => setWizardStep(2)}
                      className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-slate-300"
                    >
                      ← Back
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        applyWizardToParams();
                        setWizardStep(4);
                      }}
                      className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-400 via-cyan-400 to-indigo-500 hover:brightness-110 text-slate-950 font-bold text-xs sm:text-sm shadow-[0_0_24px_rgba(34,211,238,0.35)]"
                    >
                      ✦ Build My Trading Robot →
                    </button>
                  </div>
                </div>
              </section>
            )}

            {/* STEP 4: AI ASSEMBLY SEQUENCE */}
            {wizardStep === 4 && (
              <section className="max-w-2xl mx-auto">
                <div className="cyber-panel rounded-3xl p-8 sm:p-10 text-center space-y-6">
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-emerald-400/20 to-cyan-500/20 border border-cyan-400/50 flex items-center justify-center text-2xl shadow-[0_0_30px_rgba(34,211,238,0.3)] animate-pulse">
                    🤖
                  </div>
                  <div className="space-y-1.5">
                    <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">
                      Step 4 of 5 • AI Assembly Engine
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-bold text-white">Assembling Your Custom Robot...</h2>
                    <p className="text-xs sm:text-sm text-slate-400">
                      Customizing {activeMarket.name} ({activeMarket.ticker}) rules for {activeGoal.name.toLowerCase()}...
                    </p>
                  </div>

                  <div className="max-w-md mx-auto text-left space-y-2.5 bg-[#060b14] border border-slate-800/90 rounded-2xl p-5">
                    {[
                      `Market selected: ${activeMarket.name} (${activeMarket.ticker})`,
                      `Risk profile generated: ${activeGoal.name} (${drawdownPct}% alert threshold)`,
                      `Strategy chosen: ${effectiveStyleName}`,
                      `Non-custodial safety added: Warning alerts only (never auto-closes)`,
                      `Robot assembled & verified for MT5 + TradingView`,
                    ]
                      .slice(0, assemblyIndex + 1)
                      .map((stepTxt) => (
                        <div key={stepTxt} className="flex items-center gap-3 text-xs sm:text-sm text-slate-200">
                          <span className="w-5 h-5 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 flex items-center justify-center text-xs font-bold shrink-0">
                            ✓
                          </span>
                          <span>{stepTxt}</span>
                        </div>
                      ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setWizardStep(5)}
                    className="text-xs font-mono text-cyan-400 hover:text-cyan-300 underline"
                  >
                    Open Robot Workspace Now →
                  </button>
                </div>
              </section>
            )}

            {/* STEP 5: MEET YOUR ROBOT STUDIO & REAL BACKEND EXPORT */}
            {wizardStep === 5 && (
              <section className="space-y-6">
                {/* TOP SUMMARY ROW */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                  <div className="lg:col-span-7 cyber-panel rounded-2xl p-5 sm:p-6 flex flex-col justify-between space-y-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider bg-emerald-500/15 text-emerald-300 border border-emerald-400/35">
                            Meet Your Robot
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-slate-800/90 text-slate-300 border border-slate-700">
                            AI Rule Interpretation Preview
                          </span>
                        </div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight pt-1">
                          {customRobotName}
                        </h1>
                        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                          Monitors {activeMarket.name} ({activeMarket.ticker}) for high-clarity{" "}
                          {effectiveStyleName.toLowerCase()} opportunities, pauses during flat market noise, and sends you a non-custodial warning alert if drawdown reaches {drawdownPct}%.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => setWizardStep(2)}
                        className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs text-slate-300 font-medium shrink-0"
                      >
                        ↺ Re-run Wizard
                      </button>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-800/80">
                      <div className="rounded-xl bg-[#070d19] border border-slate-800/90 p-3">
                        <span className="text-[10px] font-mono uppercase text-slate-400 block">Trading Style</span>
                        <strong className="text-xs sm:text-sm font-semibold text-white mt-0.5 block">
                          {effectiveStyleName}
                        </strong>
                      </div>
                      <div className="rounded-xl bg-[#070d19] border border-slate-800/90 p-3">
                        <span className="text-[10px] font-mono uppercase text-slate-400 block">Trade Frequency</span>
                        <strong className="text-xs sm:text-sm font-semibold text-cyan-300 mt-0.5 block">
                          {experienceMode === "expert" ? `${activeFreq.name} (${timeframe})` : activeFreq.name}
                        </strong>
                      </div>
                      <div className="rounded-xl bg-[#070d19] border border-slate-800/90 p-3">
                        <span className="text-[10px] font-mono uppercase text-slate-400 block">Risk Level</span>
                        <strong className="text-xs sm:text-sm font-semibold text-emerald-300 mt-0.5 block">
                          {activeGoal.riskLabel}
                        </strong>
                      </div>
                      <div className="rounded-xl bg-[#070d19] border border-slate-800/90 p-3">
                        <span className="text-[10px] font-mono uppercase text-slate-400 block">Typical Hold Time</span>
                        <strong className="text-xs sm:text-sm font-semibold text-indigo-300 mt-0.5 block">
                          {activeFreq.holdTime}
                        </strong>
                      </div>
                    </div>
                  </div>

                  {/* Health Score Card */}
                  <div className="lg:col-span-5 cyber-panel rounded-2xl p-5 sm:p-6 flex flex-col justify-between space-y-4">
                    <div className="flex items-center justify-between gap-4">
                      <div className="space-y-1">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-400">
                          Strategy Health Check
                        </span>
                        <h2 className="text-lg font-bold text-white">Beginner Confidence Score</h2>
                        <p className="text-xs text-slate-400">Real-time coherence &amp; safety evaluation</p>
                      </div>

                      <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
                        <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
                          <circle cx="40" cy="40" r="32" stroke="rgba(30,41,59,0.9)" strokeWidth="7" fill="none" />
                          <circle
                            cx="40"
                            cy="40"
                            r="32"
                            stroke={healthScore >= 85 ? "#10b981" : healthScore >= 72 ? "#22d3ee" : "#f59e0b"}
                            strokeWidth="7"
                            fill="none"
                            strokeDasharray="201"
                            strokeDashoffset={201 - (healthScore / 100) * 201}
                            strokeLinecap="round"
                            className="transition-all duration-500"
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <span className="text-xl font-bold text-white leading-none">{healthScore}</span>
                          <span className="text-[9px] font-mono text-slate-400">/ 100</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1.5 text-xs">
                      <div className="flex items-center gap-2 text-emerald-300">
                        <span>✓</span>
                        <span className="text-slate-200">Entry &amp; exit momentum rules clearly defined</span>
                      </div>
                      <div className="flex items-center gap-2 text-emerald-300">
                        <span>✓</span>
                        <span className="text-slate-200">Market noise protection filter active</span>
                      </div>
                      <div className="flex items-center gap-2 text-emerald-300">
                        <span>✓</span>
                        <span className="text-slate-200">Non-custodial {drawdownPct}% drawdown alert active</span>
                      </div>
                      {warnings.map((w) => (
                        <div
                          key={w}
                          className="flex items-start gap-2 text-amber-300 bg-amber-500/10 border border-amber-500/25 rounded-lg px-2.5 py-1.5 mt-1"
                        >
                          <span>⚠</span>
                          <span>{w}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* VISUAL NODE FLOW CANVAS */}
                <div className="cyber-panel rounded-2xl p-5 sm:p-6 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-[0_0_10px_#22d3ee]" />
                        <h2 className="text-base sm:text-lg font-bold text-white">
                          Understand &amp; Fine-Tune Your Robot
                        </h2>
                      </div>
                      <p className="text-xs text-slate-400">
                        Click <strong className="text-cyan-300">?</strong> on any step to see what it does in everyday language.
                      </p>
                    </div>

                    <div className="inline-flex rounded-xl bg-[#050912] p-1 border border-slate-800">
                      <button
                        type="button"
                        onClick={() => setCanvasView("graph")}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                          canvasView === "graph"
                            ? "bg-cyan-500/20 text-cyan-200 border border-cyan-400/50"
                            : "text-slate-400 hover:text-slate-200 border border-transparent"
                        }`}
                      >
                        Visual Flow
                      </button>
                      <button
                        type="button"
                        onClick={() => setCanvasView("freeform")}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                          canvasView === "freeform"
                            ? "bg-cyan-500/20 text-cyan-200 border border-cyan-400/50"
                            : "text-slate-400 hover:text-slate-200 border border-transparent"
                        }`}
                      >
                        Interactive Node Canvas
                      </button>
                      <button
                        type="button"
                        onClick={() => setCanvasView("inputs")}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                          canvasView === "inputs"
                            ? "bg-cyan-500/20 text-cyan-200 border border-cyan-400/50"
                            : "text-slate-400 hover:text-slate-200 border border-transparent"
                        }`}
                      >
                        Fine-Tune Inputs
                      </button>
                    </div>
                  </div>

                  {/* Source URL Importer */}
                  <div className="rounded-xl bg-[#070d19] border border-slate-800/90 p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 shrink-0">
                      <span className="px-2 py-0.5 rounded font-mono text-[10px] bg-cyan-500/15 text-cyan-300 border border-cyan-400/35">
                        SOURCE IMPORT
                      </span>
                      <span className="text-xs text-slate-300">Paste a YouTube, TradingView Idea, or MQL strategy URL:</span>
                    </div>
                    <div className="flex items-center gap-2 flex-1 max-w-xl">
                      <input
                        type="url"
                        value={studioUrl}
                        onChange={(e) => setStudioUrl(e.target.value)}
                        placeholder="https://www.tradingview.com/chart/XAUUSD/..."
                        className="flex-1 rounded-lg bg-[#04070d] border border-slate-700 focus:border-cyan-400 px-3 py-1.5 text-xs font-mono text-cyan-200 outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleUrlExtract(studioUrl || heroUrl)}
                        className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-emerald-400 hover:brightness-110 text-slate-950 font-bold text-xs whitespace-nowrap transition-all"
                      >
                        Extract Rules
                      </button>
                    </div>
                  </div>

                  {/* Plain-English Rule Parser */}
                  <div className="rounded-2xl bg-[#070d19] border border-indigo-500/35 p-4 sm:p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded font-mono text-[10px] bg-indigo-500/20 text-indigo-300 border border-indigo-400/40">
                          P0 AI RULE PARSER
                        </span>
                        <h3 className="text-sm font-bold text-white">Describe or Edit Strategy Rules in Plain English</h3>
                      </div>
                      <span className="text-[11px] font-mono text-emerald-400">
                        Engine: {logicEngine === "rsi" ? `RSI(${rsiPeriod}) Reversal` : `EMA(${fastPeriod}/${slowPeriod}) Crossover`}
                      </span>
                    </div>

                    <div className="flex flex-col md:flex-row gap-2.5">
                      <input
                        type="text"
                        value={naturalRule}
                        onChange={(e) => setNaturalRule(e.target.value)}
                        className="flex-1 rounded-xl bg-[#04070d] border border-slate-700 focus:border-cyan-400 px-3.5 py-2.5 text-xs font-mono text-slate-200 outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleParseNaturalRule}
                        className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 via-cyan-500 to-emerald-400 hover:brightness-110 text-slate-950 font-bold text-xs whitespace-nowrap shadow-[0_0_16px_rgba(34,211,238,0.25)] transition-all"
                      >
                        ✦ Interpret &amp; Update Nodes
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
                      <div className="rounded-lg bg-[#091120] border border-slate-800 px-3 py-2">
                        <span className="text-[9px] font-mono text-slate-400 block">ENTRY TRIGGER</span>
                        <strong className="text-xs font-mono text-cyan-200 block mt-0.5">
                          {logicEngine === "rsi" ? `RSI(${rsiPeriod}) > ${rsiOversold}` : `EMA ${fastPeriod} > EMA ${slowPeriod}`}
                        </strong>
                      </div>
                      <div className="rounded-lg bg-[#091120] border border-slate-800 px-3 py-2">
                        <span className="text-[9px] font-mono text-slate-400 block">VOLATILITY GUARD</span>
                        <strong className="text-xs font-mono text-cyan-200 block mt-0.5">
                          ATR(14) ≥ {atrThreshold}
                        </strong>
                      </div>
                      <div className="rounded-lg bg-[#091120] border border-slate-800 px-3 py-2">
                        <span className="text-[9px] font-mono text-slate-400 block">ROLLOVER PROTECTION</span>
                        <strong className="text-xs font-mono text-cyan-200 block mt-0.5">21:50–22:15 UTC Pause</strong>
                      </div>
                      <div className="rounded-lg bg-[#091120] border border-slate-800 px-3 py-2">
                        <span className="text-[9px] font-mono text-slate-400 block">NON-CUSTODIAL ALERT</span>
                        <strong className="text-xs font-mono text-cyan-200 block mt-0.5">
                          {drawdownPct}% Equity Drop Warning
                        </strong>
                      </div>
                    </div>
                  </div>

                  {/* Safety & Opportunity Slider */}
                  <div className="rounded-xl bg-[#070d19] border border-slate-800/90 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-0.5">
                      <span className="text-xs font-semibold text-white block">Safety &amp; Opportunity Balance</span>
                      <span className="text-[11px] text-cyan-300 font-mono">
                        {comfortVal < 38
                          ? "Maximum Protection • High Noise Filter & Early Alert"
                          : comfortVal < 68
                          ? "Balanced Protection • Steady Trend & Noise Guard"
                          : "More Opportunities • Faster Reaction & Wider Alert"}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 flex-1 max-w-xl">
                      <span className="text-[11px] font-medium text-emerald-300 whitespace-nowrap">🛡️ Protect Me More</span>
                      <input
                        type="range"
                        min={10}
                        max={95}
                        value={comfortVal}
                        onChange={(e) => handleComfortChange(Number(e.target.value))}
                        className="w-full cursor-pointer accent-cyan-400"
                      />
                      <span className="text-[11px] font-medium text-amber-300 whitespace-nowrap">More Opportunities ⚡</span>
                    </div>
                  </div>

                  {/* Graph View vs Fine-Tune Inputs */}
                  {canvasView === "graph" ? (
                    <div className="rounded-2xl bg-dot-matrix border border-slate-800/90 p-4 sm:p-6 relative overflow-hidden">
                      <svg
                        className="hidden lg:block absolute inset-x-8 top-1/2 -translate-y-1/2 w-[calc(100%-4rem)] h-6 pointer-events-none z-0"
                        viewBox="0 0 1000 24"
                        fill="none"
                        preserveAspectRatio="none"
                      >
                        <line x1="20" y1="12" x2="980" y2="12" stroke="#22d3ee" strokeWidth="2" className="circuit-line" />
                      </svg>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 relative z-10">
                        {[
                          {
                            step: "01",
                            border: "border-cyan-500/45",
                            badge: "bg-cyan-500/15 text-cyan-300",
                            title: experienceMode === "expert" ? `Market Feed (${activeMarket.ticker})` : "Market Input",
                            metric: `${activeMarket.name} (${activeMarket.ticker})`,
                            sub: `Timeframe: ${timeframe}`,
                            key: "input",
                          },
                          {
                            step: "02",
                            border: "border-indigo-500/45",
                            badge: "bg-indigo-500/15 text-indigo-300",
                            title: experienceMode === "expert" ? `EMA ${fastPeriod}/${slowPeriod}` : "Trend Detector",
                            metric: `Fast ${fastPeriod} / Slow ${slowPeriod}`,
                            sub: "Spots upward & downward waves",
                            key: "trend",
                          },
                          {
                            step: "03",
                            border: "border-emerald-500/45",
                            badge: "bg-emerald-500/15 text-emerald-300",
                            title: experienceMode === "expert" ? `ATR(14) > ${atrThreshold}` : "Noise Protection",
                            metric: `Min ATR: ${atrThreshold}`,
                            sub: "Skips flat, sideways markets",
                            key: "noise",
                          },
                          {
                            step: "04",
                            border: "border-rose-500/45",
                            badge: "bg-rose-500/15 text-rose-300",
                            title: "Drawdown Safety Alert",
                            metric: `${drawdownPct}% Warning Trigger`,
                            sub: "Alert only • Never auto-closes",
                            key: "safety",
                          },
                          {
                            step: "05",
                            border: "border-amber-500/45",
                            badge: "bg-amber-500/15 text-amber-300",
                            title: "Robot Action",
                            metric: "Ready to Export",
                            sub: "MT5 & TradingView compatible",
                            key: "action",
                          },
                        ].map((n) => (
                          <div
                            key={n.step}
                            className={`rounded-xl bg-[#0b1323]/95 border ${n.border} p-4 flex flex-col justify-between space-y-3 shadow-lg`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className={`px-2 py-0.5 rounded font-mono text-[10px] font-semibold ${n.badge}`}>
                                STEP {n.step}
                              </span>
                              <button
                                type="button"
                                onClick={() => setExplainKey(n.key)}
                                className="w-6 h-6 rounded-full bg-slate-800 hover:bg-cyan-500/20 border border-slate-700 text-slate-300 hover:text-cyan-200 font-mono text-xs flex items-center justify-center"
                              >
                                ?
                              </button>
                            </div>
                            <div className="space-y-1">
                              <h3 className="text-sm font-bold text-white">{n.title}</h3>
                              <div className="text-xs font-mono text-cyan-200 font-semibold">{n.metric}</div>
                              <p className="text-[11px] text-slate-400 leading-snug">{n.sub}</p>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="mt-5 rounded-xl bg-gradient-to-r from-cyan-950/50 via-slate-900/90 to-emerald-950/40 border border-cyan-500/30 p-3.5 flex items-start gap-3 text-xs text-cyan-100/90">
                        <span className="text-base">🛡️</span>
                        <p>
                          <strong>Non-Custodial Protection Active:</strong> Warning Alert Only at{" "}
                          <strong className="text-cyan-300 underline font-mono">{drawdownPct}% drawdown</strong> (configurable 1%–15%) — your robot sends you an instant alert and{" "}
                          <strong>never auto-closes your positions</strong> without your explicit action.
                        </p>
                      </div>
                    </div>
                  ) : canvasView === "freeform" ? (
                    <StrategyCanvas />
                  ) : (
                    <div className="rounded-2xl bg-[#050912] border border-slate-800/90 p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className="rounded-xl bg-[#0b1323] border border-slate-800 p-3.5 space-y-1.5">
                        <label className="text-xs font-medium text-slate-300 block">Fast Trend Speed</label>
                        <input
                          type="number"
                          min={2}
                          max={100}
                          value={fastPeriod}
                          onChange={(e) => setFastPeriod(Math.max(2, Number(e.target.value) || 9))}
                          className="w-full rounded-lg bg-[#050912] border border-slate-700 px-3 py-2 text-xs font-mono text-white"
                        />
                      </div>
                      <div className="rounded-xl bg-[#0b1323] border border-slate-800 p-3.5 space-y-1.5">
                        <label className="text-xs font-medium text-slate-300 block">Slow Trend Baseline</label>
                        <input
                          type="number"
                          min={5}
                          max={300}
                          value={slowPeriod}
                          onChange={(e) => setSlowPeriod(Math.max(5, Number(e.target.value) || 21))}
                          className="w-full rounded-lg bg-[#050912] border border-slate-700 px-3 py-2 text-xs font-mono text-white"
                        />
                      </div>
                      <div className="rounded-xl bg-[#0b1323] border border-slate-800 p-3.5 space-y-1.5">
                        <label className="text-xs font-medium text-slate-300 block">Noise Protection Level (ATR)</label>
                        <input
                          type="number"
                          step={0.0002}
                          value={atrThreshold}
                          onChange={(e) => setAtrThreshold(Math.max(0.0001, Number(e.target.value) || 0.001))}
                          className="w-full rounded-lg bg-[#050912] border border-slate-700 px-3 py-2 text-xs font-mono text-emerald-300"
                        />
                      </div>
                      <div className="rounded-xl bg-[#0b1323] border border-slate-800 p-3.5 space-y-1.5">
                        <label className="text-xs font-medium text-slate-300 block">Drawdown Alert (1–15%)</label>
                        <input
                          type="number"
                          min={1}
                          max={15}
                          value={drawdownPct}
                          onChange={(e) => setDrawdownPct(Math.max(1, Math.min(15, Number(e.target.value) || 5)))}
                          className="w-full rounded-lg bg-[#050912] border border-slate-700 px-3 py-2 text-xs font-mono text-rose-400 font-bold"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* BOTTOM ROW: VERIFIED EXPORT PACKAGE + PRO AI UPSELL */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <div className="lg:col-span-7 cyber-panel rounded-2xl p-5 sm:p-6 space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400">
                          Step 5 • Verified Package
                        </span>
                        <h2 className="text-xl font-bold text-white">Your Trading Robot Is Ready</h2>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-[11px] font-mono text-emerald-300">
                        Plan: {liveTier.toUpperCase()}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 text-xs">
                      <div className="rounded-xl bg-[#070d19] border border-slate-800/90 p-3 flex items-center gap-2 text-slate-200">
                        <span className="text-emerald-400 font-bold">✓</span>
                        <span>Entry &amp; Exit Rules Generated</span>
                      </div>
                      <div className="rounded-xl bg-[#070d19] border border-slate-800/90 p-3 flex items-center gap-2 text-slate-200">
                        <span className="text-emerald-400 font-bold">✓</span>
                        <span>Non-Custodial Risk Alerts Added</span>
                      </div>
                      <div className="rounded-xl bg-[#070d19] border border-slate-800/90 p-3 flex items-center gap-2 text-slate-200">
                        <span className="text-emerald-400 font-bold">✓</span>
                        <span>MetaTrader 5 (.ex5 / .mq5) Ready</span>
                      </div>
                      <div className="rounded-xl bg-[#070d19] border border-slate-800/90 p-3 flex items-center gap-2 text-slate-200">
                        <span className="text-emerald-400 font-bold">✓</span>
                        <span>TradingView (.pine) Version Ready</span>
                      </div>
                    </div>

                    {/* Alert Channels + Non-Custodial Consent */}
                    <div className="rounded-xl bg-[#070d19] border border-slate-800 p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-800/80">
                        <span className="text-xs font-medium text-slate-300">Alert Notification Channels:</span>
                        <div className="flex items-center gap-4 text-xs text-slate-200">
                          <label className="flex items-center gap-1.5 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={pushAlert}
                              onChange={(e) => setPushAlert(e.target.checked)}
                              className="rounded border-slate-600 bg-slate-900 text-cyan-400"
                            />
                            <span>Push Notification</span>
                          </label>
                          <label className="flex items-center gap-1.5 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={emailAlert}
                              onChange={(e) => setEmailAlert(e.target.checked)}
                              className="rounded border-slate-600 bg-slate-900 text-cyan-400"
                            />
                            <span>Email Alert</span>
                          </label>
                        </div>
                      </div>

                      <label className="flex items-start gap-3 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={consentChecked}
                          onChange={(e) => setConsentChecked(e.target.checked)}
                          className="mt-0.5 w-4 h-4 rounded border-slate-600 bg-slate-900 text-emerald-400 cursor-pointer"
                        />
                        <span className="text-xs text-slate-300 leading-relaxed">
                          <strong>I understand &amp; confirm non-custodial operation:</strong> This robot sends warning alerts at my configured drawdown threshold (
                          <span className="font-mono text-cyan-300">{drawdownPct}%</span>) and <strong>never</strong> automatically closes open positions or holds custody of my funds.
                        </span>
                      </label>
                    </div>

                    {/* 3 Real Export Buttons (.EX5, .PINE, .MQ5) */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <button
                        type="button"
                        disabled={!consentChecked || isExporting}
                        onClick={() => handleRealExport("ex5_compiled")}
                        className={`py-3 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                          consentChecked
                            ? "bg-gradient-to-r from-emerald-400 to-cyan-400 hover:brightness-110 text-slate-950 shadow-[0_0_20px_rgba(16,185,129,0.35)]"
                            : "bg-slate-800/90 text-slate-500 border border-slate-700/80 cursor-not-allowed"
                        }`}
                      >
                        <span>⬇ MT5 Compiled (.ex5)</span>
                      </button>

                      <button
                        type="button"
                        disabled={!consentChecked || isExporting}
                        onClick={() => handleRealExport("pine_script_v6")}
                        className={`py-3 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                          consentChecked
                            ? "bg-gradient-to-r from-cyan-400 to-indigo-400 hover:brightness-110 text-slate-950 shadow-[0_0_20px_rgba(34,211,238,0.35)]"
                            : "bg-slate-800/90 text-slate-500 border border-slate-700/80 cursor-not-allowed"
                        }`}
                      >
                        <span>⬇ TradingView (.pine)</span>
                      </button>

                      <button
                        type="button"
                        disabled={!consentChecked || isExporting || liveTier !== "advanced_99"}
                        onClick={() => handleRealExport("mq5_source")}
                        title={liveTier !== "advanced_99" ? "Requires Advanced ($99/mo) subscription" : ""}
                        className={`py-3 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                          consentChecked && liveTier === "advanced_99"
                            ? "bg-gradient-to-r from-indigo-500 to-purple-500 hover:brightness-110 text-white"
                            : "bg-slate-800/90 text-slate-500 border border-slate-700/80 cursor-not-allowed"
                        }`}
                      >
                        <span>{liveTier === "advanced_99" ? "⬇ Raw Source (.mq5)" : "🔒 .MQ5 ($99 Plan)"}</span>
                      </button>
                    </div>

                    {/* Collapsible Advanced Code Preview */}
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() => setCodeDrawerOpen((prev) => !prev)}
                        className="text-xs font-mono text-cyan-400 hover:text-cyan-300 flex items-center gap-1.5"
                      >
                        <span>{codeDrawerOpen ? "▾" : "▸"}</span>
                        <span>{codeDrawerOpen ? "Hide Advanced Code" : "Show Advanced Code (MQL5 & Pine Script v6)"}</span>
                      </button>

                      {codeDrawerOpen && (
                        <div className="mt-3 space-y-3">
                          <div className="inline-flex rounded-lg bg-[#050912] p-1 border border-slate-800">
                            <button
                              type="button"
                              onClick={() => setCodeTab("mql5")}
                              className={`px-3 py-1 rounded text-xs font-mono ${
                                codeTab === "mql5"
                                  ? "bg-indigo-500/20 text-indigo-200 border border-indigo-400/50"
                                  : "text-slate-400"
                              }`}
                            >
                              MetaTrader 5 (.mq5)
                            </button>
                            <button
                              type="button"
                              onClick={() => setCodeTab("pine")}
                              className={`px-3 py-1 rounded text-xs font-mono ${
                                codeTab === "pine"
                                  ? "bg-indigo-500/20 text-indigo-200 border border-indigo-400/50"
                                  : "text-slate-400"
                              }`}
                            >
                              Pine Script v6 (.pine)
                            </button>
                          </div>
                          <pre className="rounded-xl bg-[#04070d] border border-slate-800/90 p-4 text-[11px] font-mono text-cyan-100/90 overflow-x-auto max-h-72 leading-relaxed">
                            {codeTab === "mql5" ? previewMql5Code : previewPineCode}
                          </pre>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right: Pro AI Engine Upsell */}
                  <div className="lg:col-span-5 cyber-panel rounded-2xl p-5 sm:p-6 border-indigo-500/35 space-y-5">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-400/40">
                        Advanced AI Engine
                      </span>
                      <span className="font-bold text-white text-sm">
                        $99 <span className="text-xs font-normal text-slate-400">/ month</span>
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <h3 className="text-xl font-bold text-white">Want Raw .MQ5 Source &amp; AI Optimization?</h3>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        Unlock full editable MQL5 source exports, multi-pair divergence presets, and walk-forward regime tuning.
                      </p>
                    </div>

                    <ul className="space-y-2.5 text-xs text-slate-200">
                      <li className="flex items-center gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-emerald-500/15 text-emerald-300 flex items-center justify-center text-[11px]">
                          ✓
                        </span>
                        <span>Full editable MetaTrader 5 (.mq5) source code download</span>
                      </li>
                      <li className="flex items-center gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-emerald-500/15 text-emerald-300 flex items-center justify-center text-[11px]">
                          ✓
                        </span>
                        <span>Multi-asset divergence &amp; cross-pair correlation presets</span>
                      </li>
                      <li className="flex items-center gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-emerald-500/15 text-emerald-300 flex items-center justify-center text-[11px]">
                          ✓
                        </span>
                        <span>Walk-forward parameter stress-testing across market regimes</span>
                      </li>
                    </ul>

                    <button
                      type="button"
                      onClick={() => setProModalOpen(true)}
                      className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500 hover:brightness-110 text-white font-bold text-xs sm:text-sm shadow-[0_0_24px_rgba(99,102,241,0.35)] transition-all"
                    >
                      ✦ Preview AI Strategy Optimization
                    </button>
                  </div>
                </div>
              </section>
            )}
          </>
        ) : (
          /* HOW-TO & WALKTHROUGHS VIEW */
          <section className="space-y-8">
            <div className="cyber-panel rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 text-xs font-mono">
                  <span>📘</span>
                  <span>BEGINNER ACADEMY &amp; VIDEO WALKTHROUGHS</span>
                </div>
                <h1 className="text-2xl sm:text-4xl font-bold text-white tracking-tight">
                  How to Build, Verify &amp; Deploy Your Robot
                </h1>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Short 45-second micro-clips, plain-English indicator callouts, and step-by-step MetaTrader 5 &amp; TradingView setup guides.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMainView("builder");
                  setWizardStep(2);
                }}
                className="px-5 py-3 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 text-slate-950 font-bold text-xs sm:text-sm shrink-0"
              >
                Launch Wizard →
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {["all", "getting-started", "safety", "deployment"].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setHowToFilter(cat)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold capitalize ${
                    howToFilter === cat
                      ? "bg-cyan-500/20 text-cyan-200 border border-cyan-400/50"
                      : "bg-[#09101d] text-slate-400 border border-slate-800"
                  }`}
                >
                  {cat.replace("-", " ")}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {(howToFilter === "all" || howToFilter === "getting-started") && (
                <article className="cyber-panel rounded-2xl p-6 space-y-3">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase bg-cyan-500/15 text-cyan-300 border border-cyan-400/35">
                    Concept Guide
                  </span>
                  <h3 className="text-lg font-bold text-white">How Plain-English Nodes Work</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    <strong>Trend Detector</strong> = Fast &amp; Slow EMA Crossover. <strong>Noise Protection</strong> = 14-Period ATR Volatility Filter that skips flat sideways chop.
                  </p>
                </article>
              )}

              {(howToFilter === "all" || howToFilter === "safety") && (
                <article className="cyber-panel rounded-2xl p-6 space-y-3">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase bg-amber-500/15 text-amber-300 border border-amber-400/35">
                    Safety &amp; Risk Note
                  </span>
                  <h3 className="text-lg font-bold text-white">Non-Custodial Protection Explained</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    TradeaiWorkSpace never holds client funds or broker API keys. When drawdown reaches 1%–15%, your EA sends a warning notification and never auto-closes positions.
                  </p>
                </article>
              )}

              {(howToFilter === "all" || howToFilter === "deployment") && (
                <article className="cyber-panel rounded-2xl p-6 space-y-3 md:col-span-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase bg-indigo-500/15 text-indigo-300 border border-indigo-400/35">
                    Deployment Guide
                  </span>
                  <h3 className="text-lg font-bold text-white">Installing in MetaTrader 5 &amp; TradingView</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    In MT5, open <strong>File → Open Data Folder → MQL5 → Experts</strong>, paste your downloaded file, and attach it to a Demo chart first. In TradingView, paste your <code>.pine</code> file into <strong>Pine Editor → Add to Chart</strong>.
                  </p>
                </article>
              )}
            </div>
          </section>
        )}
      </main>

      {/* EXPLAIN THIS (?) MODAL */}
      {explainKey && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          onClick={() => setExplainKey(null)}
        >
          <div
            className="cyber-panel rounded-2xl max-w-md w-full p-6 space-y-4 border-cyan-400/50"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded font-mono text-[10px] uppercase bg-cyan-500/15 text-cyan-300 border border-cyan-400/40">
                Plain-English Guide
              </span>
              <button type="button" onClick={() => setExplainKey(null)} className="text-slate-400 hover:text-white">
                ✕
              </button>
            </div>
            <h3 className="text-lg font-bold text-white capitalize">{explainKey} Node Explained</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              This block continuously evaluates live {activeMarket.ticker} ({timeframe}) market conditions and enforces your non-custodial {drawdownPct}% alert-only safety guardrail.
            </p>
            <button
              type="button"
              onClick={() => setExplainKey(null)}
              className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold"
            >
              Got It
            </button>
          </div>
        </div>
      )}

      {/* 45-SEC DEMO MODAL */}
      {demoModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
          onClick={() => setDemoModalOpen(false)}
        >
          <div
            className="cyber-panel rounded-3xl max-w-2xl w-full p-6 sm:p-7 space-y-5 border-cyan-400/50"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">TradeaiWorkSpace — 45-Second Guided Walkthrough</h3>
              <button type="button" onClick={() => setDemoModalOpen(false)} className="text-slate-400 hover:text-white">
                ✕
              </button>
            </div>
            <div className="rounded-2xl bg-dot-matrix border border-slate-800 p-5 space-y-3">
              <span className="px-2.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-400/40 text-[11px] font-mono">
                {DEMO_CHAPTERS[demoChapter].badge}
              </span>
              <h4 className="text-xl font-bold text-white">{DEMO_CHAPTERS[demoChapter].title}</h4>
              <p className="text-xs sm:text-sm text-slate-300">{DEMO_CHAPTERS[demoChapter].desc}</p>
              <div className="grid grid-cols-3 gap-2 pt-2 text-[11px] font-mono">
                {DEMO_CHAPTERS[demoChapter].pills.map((p) => (
                  <div key={p} className="rounded-xl bg-[#070d19] border border-cyan-500/30 px-3 py-2 text-cyan-200 text-center">
                    {p}
                  </div>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {DEMO_CHAPTERS.map((ch, idx) => (
                <button
                  key={ch.title}
                  type="button"
                  onClick={() => setDemoChapter(idx)}
                  className={`p-2 rounded-xl text-left border text-xs ${
                    demoChapter === idx
                      ? "border-cyan-400/60 bg-cyan-500/15 text-white"
                      : "border-slate-800 bg-[#070d19] text-slate-400"
                  }`}
                >
                  Chapter {idx + 1}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* PRO OPTIMIZATION MODAL */}
      {proModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          onClick={() => setProModalOpen(false)}
        >
          <div
            className="cyber-panel rounded-2xl max-w-lg w-full p-6 space-y-5 border-indigo-400/50"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-xl font-bold text-white">AI Optimization Preview</h3>
            <p className="text-xs text-slate-400">
              Apply a balanced volatility &amp; trend tune to your current robot configuration.
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setProModalOpen(false)}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-200 text-xs font-semibold"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setGoalId("steady");
                  applyWizardToParams(marketId, freqId, "steady", styleId);
                  setProModalOpen(false);
                  showToast("Applied Balanced AI Tune to your robot");
                }}
                className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 text-slate-950 text-xs font-bold"
              >
                Apply Balanced Tune Free
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SLIDE-OVER AI CO-PILOT DRAWER */}
      {aiDrawerOpen && (
        <div className="fixed inset-y-0 right-0 w-full max-w-md bg-[#070c17]/95 backdrop-blur-xl border-l border-cyan-500/30 shadow-2xl z-50 flex flex-col">
          <div className="p-4 border-b border-slate-800 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-white">✦ TradeaiWorkSpace AI Co-Pilot</h3>
              <span className="text-[10px] font-mono text-emerald-400">● Plain-English Strategy Assistant</span>
            </div>
            <button type="button" onClick={() => setAiDrawerOpen(false)} className="text-slate-400 hover:text-white">
              ✕
            </button>
          </div>
          <div className="p-4 flex-1 overflow-y-auto space-y-3 text-xs">
            {aiMessages.map((m, i) => (
              <div
                key={i}
                className={`rounded-xl p-3 leading-relaxed ${
                  m.sender === "user"
                    ? "bg-cyan-500/15 border border-cyan-400/35 text-cyan-100 ml-6"
                    : "bg-[#0c1526] border border-slate-800 text-slate-300 mr-6"
                }`}
              >
                <div className="whitespace-pre-line">{m.text}</div>
                {m.sender === "ai" && m.originalIssue && !m.escalated && (
                  <div className="mt-2.5 pt-2 border-t border-slate-700/80 flex items-center justify-between gap-2">
                    <span className="text-[10px] text-slate-400">Didn&apos;t solve it?</span>
                    <button
                      type="button"
                      onClick={() => handleEscalateTicket(i, m.ticketId, m.originalIssue)}
                      className="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-200 text-[10px] font-mono font-semibold transition-all"
                    >
                      Report to Backoffice →
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
          <form onSubmit={handleSendAi} className="p-3 border-t border-slate-800 flex gap-2">
            <input
              type="text"
              value={aiInput}
              onChange={(e) => setAiInput(e.target.value)}
              placeholder="Ask how your robot works..."
              className="flex-1 rounded-lg bg-[#04070d] border border-slate-700 px-3 py-2 text-xs text-white outline-none focus:border-cyan-400"
            />
            <button
              type="submit"
              className="px-3.5 py-2 rounded-lg bg-gradient-to-r from-emerald-400 to-cyan-400 text-slate-950 font-semibold text-xs"
            >
              Send
            </button>
          </form>
        </div>
      )}

      {/* TOAST BANNER */}
      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-[#0b1526] border border-emerald-400/60 text-xs font-mono text-emerald-200 shadow-[0_0_25px_rgba(16,185,129,0.3)]">
          <span>✓</span>
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
}







