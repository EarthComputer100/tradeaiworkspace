'use client';

import React, { useState } from 'react';

export interface WalkthroughStep {
  step: string;
  title: string;
  summary: string;
}

interface UniformVideoPlaceholderProps {
  title?: string;
  subtitle?: string;
  videoEmbedUrl?: string;
  steps?: WalkthroughStep[];
  defaultOpen?: boolean;
}

const DEFAULT_STEPS: WalkthroughStep[] = [
  {
    step: '1',
    title: 'Describe Your Rule',
    summary:
      'Write your entry trigger, market filter, and stop-loss rules in plain English or pick a starter template.',
  },
  {
    step: '2',
    title: 'Slide Risk & Alert Bars',
    summary:
      'Adjust Risk Per Trade to preview position size and dollar risk, and set your 1%–15% informational drawdown alert.',
  },
  {
    step: '3',
    title: 'Export Clean Code',
    summary:
      'Review your visual strategy flow and export deterministic MQL5 or Pine Script v6 code.',
  },
];

export function UniformVideoPlaceholder({
  title = 'How to Make an Automation Robot in Easy Steps',
  subtitle = 'Uniform walkthrough slot — swap in your recorded demo URL once ready',
  videoEmbedUrl,
  steps = DEFAULT_STEPS,
  defaultOpen = true,
}: UniformVideoPlaceholderProps) {
  const [isOpen, setIsOpen] = useState<boolean>(defaultOpen);
  const [activeIdx, setActiveIdx] = useState<number>(0);

  return (
    <section
      aria-label={title}
      className="rounded-xl border border-slate-800 bg-slate-950/90 p-5 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-white">{title}</h2>
          <p className="text-xs text-slate-400">{subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 transition"
        >
          {isOpen ? 'Collapse Slot' : 'Expand Slot'}
        </button>
      </div>

      {isOpen && (
        <>
          <div className="aspect-video w-full overflow-hidden rounded-xl border border-dashed border-slate-700 bg-slate-900/90">
            {videoEmbedUrl ? (
              <iframe
                src={videoEmbedUrl}
                title={title}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center p-6 text-center space-y-2">
                <span className="rounded-full border border-slate-700 bg-slate-800/90 px-2.5 py-0.5 text-[10px] font-mono uppercase tracking-wider text-slate-300">
                  Uniform Video Placeholder
                </span>
                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-emerald-500/40 bg-emerald-500/15 text-emerald-400 font-bold">
                  ▶
                </div>
                <p className="text-sm font-semibold text-white">
                  Step {steps[activeIdx].step}: {steps[activeIdx].title}
                </p>
                <p className="max-w-md text-xs text-slate-400">
                  Standard 16:9 media frame reserved for your site-wide walkthrough video.
                </p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {steps.map((item, idx) => {
              const selected = idx === activeIdx;
              return (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className={`rounded-xl border p-3 text-left transition ${
                    selected
                      ? 'border-emerald-500 bg-emerald-950/30 text-white'
                      : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <span className="block text-[11px] font-mono uppercase text-emerald-400">
                    Step {item.step}
                  </span>
                  <span className="mt-0.5 block text-xs font-semibold">{item.title}</span>
                </button>
              );
            })}
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3.5 text-xs text-slate-300">
            <strong className="text-emerald-400">
              Step {steps[activeIdx].step} ({steps[activeIdx].title}):{' '}
            </strong>
            {steps[activeIdx].summary}
          </div>
        </>
      )}
    </section>
  );
}