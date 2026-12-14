"use client";

import React, { useEffect, useState } from "react";
import { Shield, Lock, EyeOff } from "lucide-react";

interface ProtectedCodePreviewProps {
  code: string;
  language: "mql5" | "pine";
  userIdentifier?: string;
  isLocked?: boolean;
  onUpgradeClick?: () => void;
}

export default function ProtectedCodePreview({
  code,
  language,
  userIdentifier = "Authenticated User",
  isLocked = true,
  onUpgradeClick,
}: ProtectedCodePreviewProps) {
  const [isObscured, setIsObscured] = useState(false);

  useEffect(() => {
    if (!isLocked) return;

    const handleBlur = () => setIsObscured(true);
    const handleFocus = () => setIsObscured(false);
    const handleVisibilityChange = () => {
      setIsObscured(document.hidden);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      // Deter PrintScreen and Save/Print shortcuts while viewing protected source
      if (
        e.key === "PrintScreen" ||
        ((e.ctrlKey || e.metaKey) && ["s", "p", "u"].includes(e.key.toLowerCase()))
      ) {
        setIsObscured(true);
        if (navigator.clipboard?.writeText) {
          navigator.clipboard.writeText("Protected TradeaiWorkSpace Source Code").catch(() => {});
        }
        setTimeout(() => setIsObscured(false), 1800);
      }
    };

    window.addEventListener("blur", handleBlur);
    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("blur", handleBlur);
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isLocked]);

  const watermarkStamp = `${userIdentifier} • TradeaiWorkSpace • ${new Date()
    .toISOString()
    .slice(0, 10)}`;

  return (
    <div
      onContextMenu={(e) => {
        if (isLocked) e.preventDefault();
      }}
      onCopy={(e) => {
        if (isLocked) e.preventDefault();
      }}
      style={
        isLocked
          ? ({
              WebkitTouchCallout: "none",
              WebkitUserSelect: "none",
              userSelect: "none",
            } as React.CSSProperties)
          : undefined
      }
      className="relative overflow-hidden rounded-lg border border-slate-800 bg-slate-950"
    >
      {/* Top Security Status Strip */}
      <div className="flex items-center justify-between border-b border-slate-800/80 bg-slate-900/90 px-3 py-1.5 text-[10px]">
        <div className="flex items-center gap-1.5 text-emerald-400 font-medium">
          <Shield className="h-3.5 w-3.5" />
          <span>
            {language === "mql5" ? "MQL5 (.mq5)" : "Pine Script v6 (.pine)"} ·{" "}
            {isLocked ? "Protected Preview" : "Unlocked Source"}
          </span>
        </div>
        {isLocked && (
          <span className="inline-flex items-center gap-1 text-slate-400">
            <Lock className="h-3 w-3 text-amber-400" />
            <span>Capture Shield Active</span>
          </span>
        )}
      </div>

      {/* Code Container */}
      <div className="relative">
        <pre
          className={`max-h-72 overflow-auto p-3 font-mono text-[11px] leading-relaxed text-slate-200 transition-all duration-150 ${
            isObscured ? "blur-lg opacity-20 pointer-events-none" : ""
          }`}
        >
          {code}
        </pre>

        {/* Diagonal Dynamic Watermark Overlay (Deters phone-to-phone camera photos) */}
        {isLocked && !isObscured && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex flex-col justify-around overflow-hidden opacity-[0.09] select-none"
          >
            {[0, 1, 2].map((row) => (
              <div
                key={row}
                className="-rotate-12 whitespace-nowrap font-mono text-[11px] font-semibold tracking-wider text-emerald-300"
              >
                {`${watermarkStamp}   •   ${watermarkStamp}`}
              </div>
            ))}
          </div>
        )}

        {/* Obscured Shield Overlay when mobile app switcher / blur triggers */}
        {isObscured && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/85 p-4 text-center backdrop-blur-md">
            <EyeOff className="h-6 w-6 text-amber-400 mb-1.5" />
            <p className="text-xs font-semibold text-white">
              Preview Masked While Window Inactive
            </p>
            <p className="mt-0.5 text-[11px] text-slate-400">
              Return focus to this screen to resume viewing compiled logic.
            </p>
          </div>
        )}
      </div>

      {/* Optional Footer Upgrade Prompt for Locked Tiers */}
      {isLocked && onUpgradeClick && (
        <div className="flex items-center justify-between border-t border-slate-800 bg-slate-900/70 px-3 py-2 text-[11px]">
          <span className="text-slate-400">
            Full unwatermarked source export included on Advanced.
          </span>
          <button
            type="button"
            onClick={onUpgradeClick}
            className="font-semibold text-emerald-400 hover:text-emerald-300 transition"
          >
            Upgrade →
          </button>
        </div>
      )}
    </div>
  );
}
