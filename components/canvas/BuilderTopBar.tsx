'use client';

import React from 'react';
import type { ExperienceLevel, ValidationStageState } from '@/types/builder-v2';

interface BuilderTopBarProps {
  onOpenCloudLibrary?: () => void;
  onOpenStrategyReader?: () => void;
  robotName: string;
  onRobotNameChange: (name: string) => void;
  canvasActive: boolean;
  experienceLevel: ExperienceLevel;
  onExperienceLevelChange: (level: ExperienceLevel) => void;
  snapToGrid: boolean;
  onToggleSnapToGrid: () => void;
  creditsBalance: number;
  validation: ValidationStageState;
  onExportClick: () => void;
}

export function BuilderTopBar({
  robotName,
  onRobotNameChange,
  canvasActive,
  experienceLevel,
  onExperienceLevelChange,
  snapToGrid,
  onToggleSnapToGrid,
  creditsBalance,
  validation,
  onExportClick,
  onOpenCloudLibrary,
  onOpenStrategyReader,
}: BuilderTopBarProps) {
  const stages = [
    { key: 'logic', label: '1. Logic', passed: validation.logicPassed },
    { key: 'risk', label: '2. Risk Policy', passed: validation.riskPolicyPassed },
    { key: 'backtest', label: '3. Backtest', passed: validation.backtestCompleted },
    { key: 'compile', label: '4. Compile', passed: validation.codeCompiled },
  ];

  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2A2F38] bg-[#14171C] px-4 py-2.5 text-xs text-[#E2E8F0]">
      {/* Left: Robot Name + Blinking Green Active Status */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 rounded-md border border-[#2A2F38] bg-[#181B20] px-2.5 py-1.5">
          <span className="relative flex h-2.5 w-2.5">
            {canvasActive && (
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#2EBD85] opacity-75" />
            )}
            <span
              className={`relative inline-flex h-2.5 w-2.5 rounded-full ${
                canvasActive ? 'bg-[#2EBD85]' : 'bg-[#64748B]'
              }`}
            />
          </span>
          <input
            type="text"
            value={robotName}
            onChange={(e) => onRobotNameChange(e.target.value)}
            aria-label="Robot Name"
            className="w-36 bg-transparent font-mono font-semibold text-[#E2E8F0] focus:outline-none"
          />
          <span className="text-[10px] font-medium tracking-wider text-[#2EBD85] uppercase">
            {canvasActive ? 'LIVE' : 'PAUSED'}
          </span>
        </div>

        {/* 4-Stage Independent Validation Badges */}
        <div className="hidden xl:flex items-center gap-1.5">
          {stages.map((s) => (
            <span
              key={s.key}
              className={`rounded px-2 py-1 text-[10px] font-medium ${
                s.passed
                  ? 'border border-[#2EBD85]/30 bg-[#2EBD85]/10 text-[#2EBD85]'
                  : 'border border-[#2A2F38] bg-[#181B20] text-[#64748B]'
              }`}
            >
              {s.passed ? '✓ ' : '○ '}
              {s.label}
            </span>
          ))}
        </div>
      </div>

      {/* Center: Experience Mode Switcher */}
      <div className="flex items-center rounded-md border border-[#2A2F38] bg-[#181B20] p-0.5">
        {(['beginner', 'intermediate', 'advanced'] as ExperienceLevel[]).map((level) => (
          <button
            key={level}
            type="button"
            onClick={() => onExperienceLevelChange(level)}
            className={`rounded px-2.5 py-1 capitalize transition-colors ${
              experienceLevel === level
                ? 'bg-[#2EBD85] font-semibold text-[#121417]'
                : 'text-[#94A3B8] hover:text-[#E2E8F0]'
            }`}
          >
            {level}
          </button>
        ))}
      </div>

      {/* Right: Snap-to-Grid, Credits Balance & Export */}
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onToggleSnapToGrid}
          className={`rounded-md border px-2.5 py-1.5 font-medium transition-colors ${
            snapToGrid
              ? 'border-[#2EBD85]/50 bg-[#2EBD85]/15 text-[#2EBD85]'
              : 'border-[#2A2F38] bg-[#181B20] text-[#94A3B8] hover:text-[#E2E8F0]'
          }`}
        >
          Snap Grid: {snapToGrid ? 'ON' : 'OFF'}
        </button>

        <div className="rounded-md border border-[#2A2F38] bg-[#181B20] px-2.5 py-1.5 font-mono text-[#CBD5E1]">
          Credits: <span className="font-semibold text-[#2EBD85]">{creditsBalance}</span>
        </div>
        {onOpenStrategyReader && (
          <button
            type="button"
            onClick={onOpenStrategyReader}
            className="rounded-lg border border-cyan-500/40 bg-cyan-500/10 hover:bg-cyan-500/20 px-3 py-1.5 text-xs font-semibold text-cyan-200 transition-all"
          >
            ✦ AI Strategy Reader
          </button>
        )}
        {onOpenCloudLibrary && (
          <button
            type="button"
            onClick={onOpenCloudLibrary}
            className="rounded-lg border border-[#2A2F38] bg-[#181B20] hover:bg-[#22262E] px-3 py-1.5 text-xs font-semibold text-[#E2E8F0] transition-all"
          >
            ☁ Cloud Library
          </button>
        )}
        <button
          className="rounded-md bg-[#2EBD85] px-3 py-1.5 font-semibold text-[#121417] hover:bg-[#34d399]"
        >
          Validate & Export
        </button>
      </div>
    </header>
  );
}