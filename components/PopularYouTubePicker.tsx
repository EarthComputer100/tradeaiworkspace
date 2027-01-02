"use client";

import React from "react";

export type PopularVideoStrategy = {
  id: string;
  title: string;
  channelLabel: string;
  duration: string;
  tag: string;
  summary: string;
  youtubeUrl: string;
  marketId: "gold" | "forex" | "indices" | "crypto" | "stocks";
  freqId: "frequent" | "balanced" | "selective";
  goalId: "preserve" | "steady" | "aggressive";
  styleId: "trend" | "breakout" | "reversal" | "range";
  fastPeriod: number;
  slowPeriod: number;
  rsiPeriod: number;
  drawdownPct: number;
  plainEnglishRule: string;
};

// Tip: Replace any youtubeUrl with a specific https://www.youtube.com/watch?v=VIDEO_ID link anytime.
export const POPULAR_STRATEGY_VIDEOS: PopularVideoStrategy[] = [
  {
    id: "yt-gold-ema",
    title: "Simple Gold (XAUUSD) 9/21 EMA Trend Strategy",
    channelLabel: "Popular Beginner Guide",
    duration: "11:42",
    tag: "Most Watched",
    summary: "Follows clear H1 gold trends while skipping flat sideways sessions.",
    youtubeUrl: "https://www.youtube.com/results?search_query=XAUUSD+9+21+EMA+crossover+strategy",
    marketId: "gold",
    freqId: "balanced",
    goalId: "preserve",
    styleId: "trend",
    fastPeriod: 9,
    slowPeriod: 21,
    rsiPeriod: 14,
    drawdownPct: 4,
    plainEnglishRule:
      "Trade XAUUSD on H1 when EMA 9 crosses above EMA 21 during active volatility. Skip flat chop and trigger a non-custodial drawdown warning alert at 4%.",
  },
  {
    id: "yt-rsi-pullback",
    title: "Gold RSI(14) Pullback Entry Without Chasing",
    channelLabel: "Risk-First Playbook",
    duration: "09:18",
    tag: "Low Risk",
    summary: "Waits for calm pullbacks into support instead of buying spikes.",
    youtubeUrl: "https://www.youtube.com/results?search_query=gold+RSI+14+pullback+trading+strategy",
    marketId: "gold",
    freqId: "selective",
    goalId: "preserve",
    styleId: "reversal",
    fastPeriod: 12,
    slowPeriod: 26,
    rsiPeriod: 14,
    drawdownPct: 3,
    plainEnglishRule:
      "Monitor XAUUSD for RSI(14) pullbacks recovering from oversold zones. Keep alert-only safety guardrail tight at 3% drawdown.",
  },
  {
    id: "yt-london-breakout",
    title: "London Session Breakout (EURUSD / GBPUSD)",
    channelLabel: "Intraday Favorite",
    duration: "14:05",
    tag: "Breakout",
    summary: "Targets crisp momentum expansions right after the London open.",
    youtubeUrl: "https://www.youtube.com/results?search_query=London+session+breakout+strategy+EURUSD",
    marketId: "forex",
    freqId: "frequent",
    goalId: "steady",
    styleId: "breakout",
    fastPeriod: 8,
    slowPeriod: 18,
    rsiPeriod: 10,
    drawdownPct: 6,
    plainEnglishRule:
      "Detect high-volume M15 breakouts during the London session using EMA 8/18 momentum filter. Send a warning alert at 6% account drawdown.",
  },
  {
    id: "yt-macd-momentum",
    title: "Swing Momentum with Default MACD & MA Filter",
    channelLabel: "Classic Trend",
    duration: "16:20",
    tag: "Swing",
    summary: "Filters false signals by aligning MACD shifts with a 20/50 trend baseline.",
    youtubeUrl: "https://www.youtube.com/results?search_query=MACD+20+50+EMA+trend+strategy",
    marketId: "indices",
    freqId: "balanced",
    goalId: "steady",
    styleId: "trend",
    fastPeriod: 20,
    slowPeriod: 50,
    rsiPeriod: 14,
    drawdownPct: 5,
    plainEnglishRule:
      "Align H1 momentum entries with the EMA 20/50 trend direction and MACD baseline. Alert only at 5% drawdown—never auto-close positions.",
  },
  {
    id: "yt-aapl-ema-rsi",
    title: "AAPL 20/50 EMA Pullback & RSI Trend Entry",
    channelLabel: "Stock Swing Favorite",
    duration: "12:14",
    tag: "AAPL · Stock",
    summary: "Tracks steady Apple pullbacks toward the 20 EMA while avoiding choppy earnings gaps.",
    youtubeUrl: "https://www.youtube.com/results?search_query=AAPL+stock+EMA+RSI+swing+trading+strategy",
    marketId: "stocks",
    freqId: "balanced",
    goalId: "preserve",
    styleId: "trend",
    fastPeriod: 20,
    slowPeriod: 50,
    rsiPeriod: 14,
    drawdownPct: 4,
    plainEnglishRule:
      "Monitor AAPL on H1/Daily when price pulls back near EMA 20 inside an EMA 20/50 uptrend with RSI(14) recovering. Trigger a non-custodial drawdown alert at 4%.",
  },
  {
    id: "yt-nvda-breakout",
    title: "NVDA Momentum Breakout with Volume Filter",
    channelLabel: "Tech Momentum",
    duration: "13:28",
    tag: "NVDA · Stock",
    summary: "Focuses on high-volume range breaks in NVIDIA after tight consolidation.",
    youtubeUrl: "https://www.youtube.com/results?search_query=NVDA+stock+breakout+trading+strategy",
    marketId: "stocks",
    freqId: "frequent",
    goalId: "steady",
    styleId: "breakout",
    fastPeriod: 9,
    slowPeriod: 21,
    rsiPeriod: 12,
    drawdownPct: 6,
    plainEnglishRule:
      "Detect NVDA breakouts above recent resistance when EMA 9 crosses above EMA 21 on rising volume. Send a warning alert only at 6% account drawdown.",
  },
  {
    id: "yt-tsla-range",
    title: "TSLA Mean Reversion & Oversold RSI Bounce",
    channelLabel: "Volatility Playbook",
    duration: "10:52",
    tag: "TSLA · Stock",
    summary: "Spots sharp intraday pullbacks in Tesla instead of chasing extended rallies.",
    youtubeUrl: "https://www.youtube.com/results?search_query=TSLA+stock+RSI+mean+reversion+strategy",
    marketId: "stocks",
    freqId: "selective",
    goalId: "preserve",
    styleId: "reversal",
    fastPeriod: 10,
    slowPeriod: 30,
    rsiPeriod: 14,
    drawdownPct: 5,
    plainEnglishRule:
      "Watch TSLA for stretched dips where RSI(14) turns back up from oversold zones near support. Keep an alert-only safety guardrail at 5% drawdown.",
  },
  {
    id: "yt-msft-swing",
    title: "MSFT Calm Swing Trend (EMA 12/26 + MACD)",
    channelLabel: "Blue-Chip Trend",
    duration: "15:06",
    tag: "MSFT · Stock",
    summary: "Built for slower, lower-noise Microsoft swings using classic trend confirmation.",
    youtubeUrl: "https://www.youtube.com/results?search_query=MSFT+stock+MACD+EMA+swing+strategy",
    marketId: "stocks",
    freqId: "selective",
    goalId: "preserve",
    styleId: "trend",
    fastPeriod: 12,
    slowPeriod: 26,
    rsiPeriod: 14,
    drawdownPct: 3,
    plainEnglishRule:
      "Follow MSFT trend continuation when EMA 12 stays above EMA 26 with positive MACD alignment. Trigger a conservative drawdown warning alert at 3%.",
  },
];

function computeScores(video: PopularVideoStrategy, comfortVal: number) {
  // Map video drawdownPct & style into an approximate 10..95 comfort target
  const baseTarget =
    video.styleId === "breakout" ? 72 : video.styleId === "trend" ? 46 : 30;
  const videoRiskTarget = Math.min(95, Math.max(10, baseTarget + (video.drawdownPct - 4) * 6));
  const distance = Math.abs(comfortVal - videoRiskTarget);
  const riskMatchPct = Math.round(Math.max(52, Math.min(99, 99 - distance * 0.65)));

  // Static rule-clarity score (mirrors Arena clarityScore concept)
  const clarityScore =
    video.drawdownPct <= 3
      ? 95
      : video.styleId === "trend"
      ? 93
      : video.styleId === "reversal"
      ? 91
      : 88;

  const marketFit =
    video.styleId === "breakout"
      ? "Breakout"
      : video.styleId === "reversal" || video.styleId === "range"
      ? "Ranging"
      : "Trending";

  return { riskMatchPct, clarityScore, marketFit };
}

function riskLabelFromComfort(comfortVal: number): string {
  if (comfortVal < 38) return "Low Risk";
  if (comfortVal < 68) return "Medium Risk";
  return "High Risk";
}

interface PopularYouTubePickerProps {
  comfortVal?: number;
  onSelectVideo: (video: PopularVideoStrategy) => void;
  onOpenSandbox?: (video: PopularVideoStrategy) => void;
}

export function PopularYouTubePicker({
  comfortVal = 50,
  onSelectVideo,
  onOpenSandbox,
}: PopularYouTubePickerProps) {
  const scoredVideos = [...POPULAR_STRATEGY_VIDEOS]
    .map((video) => ({
      video,
      ...computeScores(video, comfortVal),
    }))
    .sort((a, b) => b.riskMatchPct - a.riskMatchPct);

  const activeRiskLabel = riskLabelFromComfort(comfortVal);

  return (
    <section className="rounded-2xl border border-slate-800/90 bg-[#070d19] p-5 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/35 bg-rose-500/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-rose-300">
            ▶ Popular YouTube Strategies
          </span>
          <h2 className="mt-2 text-lg font-bold text-white">
            Pick a Popular Video, Then Test in Demo Sandbox
          </h2>
          <p className="text-xs text-slate-400">
            Scores correlate rule clarity and risk alignment with your current{" "}
            <span className="font-semibold text-cyan-300">{activeRiskLabel}</span>{" "}
            comfort setting—not predicted returns.
          </p>
        </div>
        <span className="text-[11px] text-slate-500">
          Sorted by Risk Match · {scoredVideos.length} starter videos
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {scoredVideos.map(({ video, riskMatchPct, clarityScore, marketFit }) => {
          const matchColor =
            riskMatchPct >= 88
              ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
              : riskMatchPct >= 75
              ? "border-cyan-500/40 bg-cyan-500/15 text-cyan-300"
              : "border-amber-500/40 bg-amber-500/15 text-amber-300";

          return (
            <div
              key={video.id}
              className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#0b1323] p-4 space-y-3 transition hover:border-cyan-500/50"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded bg-cyan-500/15 px-2 py-0.5 text-[10px] font-semibold text-cyan-300">
                    {video.tag}
                  </span>
                  <span className="font-mono text-[10px] text-slate-400">
                    {video.duration}
                  </span>
                </div>

                {/* Risk Match & Clarity Score Row */}
                <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono">
                  <span className={`rounded border px-1.5 py-0.5 font-semibold ${matchColor}`}>
                    Risk Match: {riskMatchPct}%
                  </span>
                  <span className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-slate-300">
                    Clarity: {clarityScore}
                  </span>
                  <span className="rounded bg-slate-800/80 px-1.5 py-0.5 text-slate-400">
                    {marketFit}
                  </span>
                </div>

                <h3 className="text-sm font-semibold text-white leading-snug">
                  {video.title}
                </h3>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  {video.summary}
                </p>
                <div className="text-[10px] font-mono text-slate-500">
                  EMA {video.fastPeriod}/{video.slowPeriod} · RSI({video.rsiPeriod}) · Alert {video.drawdownPct}%
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectVideo(video)}
                    className="flex-1 rounded-lg bg-gradient-to-r from-emerald-400 to-cyan-400 px-3 py-2 text-[11px] font-bold text-slate-950 transition hover:opacity-90"
                  >
                    Load into Canvas →
                  </button>
                  <a
                    href={video.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-[11px] font-medium text-slate-300 transition hover:border-slate-500 hover:text-white"
                    title="Open video search on YouTube"
                  >
                    Watch ↗
                  </a>
                </div>
                <button
                  type="button"
                  onClick={() => (onOpenSandbox ? onOpenSandbox(video) : onSelectVideo(video))}
                  className="w-full rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3 py-1.5 text-[10px] font-semibold text-emerald-300 transition hover:bg-emerald-500/20"
                >
                  Review &amp; Test in Demo Sandbox
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}