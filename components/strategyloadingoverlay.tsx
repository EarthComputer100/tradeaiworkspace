"use client";

import { useEffect, useState } from "react";
interface StrategyLoadingOverlayProps {
  isLoading: boolean;
}

const STATUS_MESSAGES = [
  "Parsing plain-English trading logic...",
  "Mapping technical indicators & timeframes...",
  "Structuring entry and risk parameters...",
  "Generating Strategy Canvas nodes...",
];

export function StrategyLoadingOverlay({ isLoading }: StrategyLoadingOverlayProps) {
  const [progress, setProgress] = useState(0);
  const [statusIndex, setStatusIndex] = useState(0);

  useEffect(() => {
    if (!isLoading) {
      setProgress(0);
      setStatusIndex(0);
      return;
    }

    // Nasdaq-style trajectory: surge up -> slight pullback dip -> higher rally
    const milestones = [18, 34, 29, 52, 68, 63, 81, 89, 86, 94];
    let step = 0;

    setProgress(8);

    const interval = setInterval(() => {
      if (step < milestones.length) {
        setProgress(milestones[step]);
        setStatusIndex(Math.min(Math.floor(step / 2.5), STATUS_MESSAGES.length - 1));
        step++;
      } else {
        // Gentle micro-fluctuations near 95% until API resolves
        setProgress((prev) => (prev >= 96 ? 93 : prev + 1));
      }
    }, 650);

    return () => clearInterval(interval);
  }, [isLoading]);

  if (!isLoading) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md">
      <div className="w-full max-w-md p-8 mx-4 rounded-2xl bg-slate-950/95 border border-cyan-500/30 shadow-[0_0_50px_rgba(6,182,212,0.15)] flex flex-col items-center text-center">
        
        {/* Live Status & Percentage Readout */}
        <div className="w-full flex items-center justify-between text-xs font-mono tracking-wider uppercase mb-3">
          <span className="text-cyan-400 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            AI Engine Active
          </span>
          <span className="text-emerald-300 font-semibold">{progress}%</span>
        </div>

        {/* Progress Bar Track */}
        <div className="w-full h-3.5 bg-slate-900 rounded-full p-0.5 border border-slate-800 shadow-inner overflow-hidden relative">
          {/* Glowing Neon Fill */}
          <div
            className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-emerald-400 shadow-[0_0_15px_rgba(34,211,238,0.75),0_0_30px_rgba(59,130,246,0.45)] transition-all duration-500 ease-out relative overflow-hidden"
            style={{ width: `${progress}%` }}
          >
            {/* Shimmer Sweep Overlay */}
            <div className="absolute inset-0 w-1/2 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-shimmer-sweep" />
          </div>
        </div>

        {/* Rotating Step Description */}
        <p className="mt-4 text-sm text-slate-300 font-medium tracking-wide">
          {STATUS_MESSAGES[statusIndex]}
        </p>
      </div>
    </div>
  );
}