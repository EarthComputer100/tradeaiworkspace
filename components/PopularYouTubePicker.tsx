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
];

interface PopularYouTubePickerProps {
  onSelectVideo: (video: PopularVideoStrategy) => void;
}

export function PopularYouTubePicker({
  onSelectVideo,
}: PopularYouTubePickerProps) {
  return (
    <section className="rounded-2xl border border-slate-800/90 bg-[#070d19] p-5 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/35 bg-rose-500/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-rose-300">
            ▶ Popular YouTube Strategies
          </span>
          <h2 className="mt-2 text-lg font-bold text-white">
            Pick a Popular Video, Then Adjust on the Canvas
          </h2>
          <p className="text-xs text-slate-400">
            Click any starter video below to pre-load its plain-English rule and tune every slider for your own robot.
          </p>
        </div>
        <span className="text-[11px] text-slate-500">
          {POPULAR_STRATEGY_VIDEOS.length} curated starter strategies
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {POPULAR_STRATEGY_VIDEOS.map((video) => (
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

            <div className="flex items-center gap-2 pt-1">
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
          </div>
        ))}
      </div>
    </section>
  );
}