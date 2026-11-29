'use client';

import React from 'react';
import Link from 'next/link';
import type { StrategyIntelligenceReport } from '@/lib/compiler/generate-code';

interface StrategyIntelligenceCardProps {
  intelligence: StrategyIntelligenceReport;
  onOpenWelcomeHub: () => void;
}

export function StrategyIntelligenceCard({
  intelligence,
  onOpenWelcomeHub,
}: StrategyIntelligenceCardProps) {
  const {
    logicHealth,
    riskConfig,
    robustness,
    propRuleAlignment,
    whyThisStrategy,
    recommendedNextAction,
  } = intelligence;

  return (
    <div className="space-y-3">
      {/* CARD 1: "WHY THIS STRATEGY?" PLAIN-ENGLISH BREAKDOWN */}
      <div className="rounded-lg border border-[#2A2F38] bg-[#181B20] p-3 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="font-semibold tracking-wider text-[#2EBD85] uppercase text-[10px]">
            Why This Strategy? · Plain English
          </span>
          <button
            type="button"
            onClick={onOpenWelcomeHub}
            className="rounded border border-[#2A2F38] bg-[#121417] px-2 py-0.5 text-[10px] text-[#94A3B8] hover:border-[#2EBD85]/50 hover:text-white"
          >
            Start Hub
          </button>
        </div>

        <div className="space-y-1.5 text-[11px]">
          <div className="flex items-start justify-between gap-2 border-b border-[#2A2F38]/60 pb-1.5">
            <span className="text-[#64748B] shrink-0">Market</span>
            <span className="font-mono font-medium text-white text-right">
              {whyThisStrategy.marketLabel}
            </span>
          </div>

          <div className="flex items-start justify-between gap-2 border-b border-[#2A2F38]/60 pb-1.5">
            <span className="text-[#64748B] shrink-0">Entry Rules</span>
            <span className="font-medium text-[#E2E8F0] text-right">
              {whyThisStrategy.entrySummary}
            </span>
          </div>

          <div className="flex items-start justify-between gap-2 border-b border-[#2A2F38]/60 pb-1.5">
            <span className="text-[#64748B] shrink-0">Exit & SL</span>
            <span className="font-medium text-[#CBD5E1] text-right">
              {whyThisStrategy.exitSummary}
            </span>
          </div>

          <div className="flex items-start justify-between gap-2">
            <span className="text-[#64748B] shrink-0">Guardrail</span>
            <span className="font-medium text-[#38BDF8] text-right">
              {whyThisStrategy.guardrailSummary}
            </span>
          </div>
        </div>
      </div>

      {/* CARD 2: 4-PILLAR STRATEGY INTELLIGENCE REPORT */}
      <div className="rounded-lg border border-[#2A2F38] bg-[#181B20] p-3 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="font-semibold tracking-wider text-[#E2E8F0] uppercase text-[10px]">
            Strategy Intelligence Report
          </span>
          <span className="rounded bg-[#22262E] px-1.5 py-0.5 font-mono text-[9px] text-[#94A3B8]">
            DETERMINISTIC · $0 AI
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {/* Pillar 1: Logic Health */}
          <div className="rounded border border-[#2A2F38] bg-[#121417] p-2">
            <div className="text-[10px] text-[#94A3B8]">1. Logic Health</div>
            <div
              className={`mt-0.5 text-xs font-semibold ${
                logicHealth.status === 'Passed' ? 'text-[#2EBD85]' : 'text-[#D99B26]'
              }`}
            >
              {logicHealth.status}
            </div>
            <div className="mt-0.5 text-[10px] text-[#64748B]">{logicHealth.scoreLabel}</div>
          </div>

          {/* Pillar 2: Risk Config */}
          <div className="rounded border border-[#2A2F38] bg-[#121417] p-2">
            <div className="text-[10px] text-[#94A3B8]">2. Risk Config</div>
            <div
              className={`mt-0.5 text-xs font-semibold ${
                riskConfig.status === 'Configured' ? 'text-[#2EBD85]' : 'text-[#D9534F]'
              }`}
            >
              {riskConfig.status}
            </div>
            <div className="mt-0.5 text-[10px] text-[#38BDF8]">{riskConfig.drawdownMode}</div>
          </div>

          {/* Pillar 3: Robustness */}
          <div className="rounded border border-[#2A2F38] bg-[#121417] p-2">
            <div className="text-[10px] text-[#94A3B8]">3. Robustness</div>
            <div className="mt-0.5 text-xs font-semibold text-[#94A3B8]">
              {robustness.status}
            </div>
            <div className="mt-0.5 text-[10px] text-[#64748B]">Requires historical run</div>
          </div>

          {/* Pillar 4: Prop-Rule Alignment */}
          <div className="rounded border border-[#2A2F38] bg-[#121417] p-2">
            <div className="text-[10px] text-[#94A3B8]">4. Prop-Rule Check</div>
            <div
              className={`mt-0.5 text-xs font-semibold ${
                propRuleAlignment.baselineStatus === 'Baseline Ready'
                  ? 'text-[#38BDF8]'
                  : 'text-[#D99B26]'
              }`}
            >
              {propRuleAlignment.baselineStatus}
            </div>
            <div className="mt-0.5 text-[10px] text-[#64748B]">
              DD Alert: {riskConfig.drawdownAlertPct}%
            </div>
          </div>
        </div>

        <div className="rounded border border-[#2A2F38]/80 bg-[#121417] px-2.5 py-2 text-[10px] leading-relaxed text-[#94A3B8]">
          <span className="font-semibold text-[#CBD5E1]">Next Action: </span>
          {recommendedNextAction}
        </div>

        <p className="text-[9px] leading-normal text-[#64748B]">
          Configuration checks verify code and risk rules only; they are not predictions of trading profitability.
        </p>
      </div>
    </div>
  );
}