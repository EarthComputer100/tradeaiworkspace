'use client';

import React, { useState } from 'react';
import type { Node, Edge } from '@xyflow/react';
import { ACTION_COST_CATALOG, type MeteredActionType } from '@/lib/credits-config';
import { runWithCreditGate } from '@/lib/with-credit-gate';
import { useBuilderStore } from '@/store/useBuilderStore';

type SourceTab = 'youtube' | 'pdf' | 'text';

interface AiStrategyReaderModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AiStrategyReaderModal({ isOpen, onClose }: AiStrategyReaderModalProps) {
  const [sourceTab, setSourceTab] = useState<SourceTab>('youtube');
  const [inputValue, setInputValue] = useState('');
  const [isExtracting, setIsExtracting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { setCreditsBalance, setRobotName, runLiveVerification } = useBuilderStore();

  if (!isOpen) return null;

  const actionMap: Record<SourceTab, MeteredActionType> = {
    youtube: 'youtube_extract',
    pdf: 'pdf_extract',
    text: 'ai_strategy_gen',
  };

  const activeAction = actionMap[sourceTab];
  const creditCost = ACTION_COST_CATALOG[activeAction].creditCost;

  const handleExtract = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    setIsExtracting(true);
    setErrorMsg(null);

    try {
      const parsed = await runWithCreditGate<{
        robotName: string;
        nodes: Node[];
        edges: Edge[];
      }>(
        activeAction,
        { sourceType: sourceTab, inputLength: inputValue.length },
        async () => {
          const res = await fetch('/api/strategy-reader/extract', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              sourceType: sourceTab,
              content: inputValue.trim(),
            }),
          });
          if (!res.ok) {
            const err = await res.json();
            throw new Error(err.error || 'Strategy extraction failed');
          }
          return res.json();
        },
        (remainingCredits) => setCreditsBalance(remainingCredits)
      );

      useBuilderStore.setState({
        nodes: parsed.nodes,
        edges: parsed.edges,
        selectedNodeId: null,
      });
      setRobotName(parsed.robotName || 'AI_Extracted_Bot_v1');
      runLiveVerification();
      onClose();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Extraction failed';
      if (msg === 'INSUFFICIENT_WORKSPACE_CREDITS') {
        setErrorMsg('Insufficient Workspace Credits. Top up credits or upgrade your plan to continue.');
      } else if (msg === 'TIER_UPGRADE_REQUIRED') {
        setErrorMsg('YouTube and PDF extraction require the Assisted AI ($9/mo) tier or higher.');
      } else {
        setErrorMsg(msg);
      }
    } finally {
      setIsExtracting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 text-xs text-[#E2E8F0]">
      <div className="w-full max-w-lg rounded-lg border border-[#2A2F38] bg-[#181B20] shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-[#2A2F38] bg-[#14171C] px-5 py-3.5 rounded-t-lg">
          <div>
            <h2 className="text-sm font-semibold text-[#E2E8F0]">
              Strategy Reader AI ยท Canvas Generator
            </h2>
            <p className="text-[11px] text-[#94A3B8]">
              Convert trading videos, PDFs, or notes into verified Builder 2.0 nodes.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded px-2 py-1 text-[#94A3B8] hover:bg-[#22262E] hover:text-white"
          >
            โ•
          </button>
        </div>

        <form onSubmit={handleExtract} className="space-y-4 p-5">
          {/* Source Switcher */}
          <div className="grid grid-cols-3 gap-1.5 rounded-md border border-[#2A2F38] bg-[#121417] p-1">
            {(
              [
                { id: 'youtube', label: 'YouTube URL' },
                { id: 'pdf', label: 'PDF Text / Link' },
                { id: 'text', label: 'Strategy Notes' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setSourceTab(tab.id);
                  setInputValue('');
                  setErrorMsg(null);
                }}
                className={`rounded py-1.5 font-medium transition-colors ${
                  sourceTab === tab.id
                    ? 'bg-[#22262E] text-[#2EBD85]'
                    : 'text-[#94A3B8] hover:text-[#E2E8F0]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Input Area */}
          {sourceTab === 'youtube' ? (
            <div className="space-y-1.5">
              <label className="block text-[#94A3B8]">YouTube Strategy Video URL</label>
              <input
                type="url"
                required
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className="w-full rounded border border-[#2A2F38] bg-[#121417] px-3 py-2 text-[#E2E8F0] placeholder-[#64748B] focus:border-[#2EBD85] focus:outline-none"
              />
            </div>
          ) : (
            <div className="space-y-1.5">
              <label className="block text-[#94A3B8]">
                {sourceTab === 'pdf'
                  ? 'Paste Extracted PDF Strategy Rules or Document URL'
                  : 'Describe Entry, Exit, Timeframe & Risk Rules'}
              </label>
              <textarea
                rows={5}
                required
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Example: Buy EURUSD on H1 when price is above 200 EMA and RSI(14) crosses above 30. Risk 1% per trade, 40 pip SL, 80 pip TP, move to break-even at +20 pips..."
                className="w-full rounded border border-[#2A2F38] bg-[#121417] p-3 text-[#E2E8F0] placeholder-[#64748B] focus:border-[#2EBD85] focus:outline-none"
              />
            </div>
          )}

          {/* Transparent Pre-Execution Credit Cost Banner */}
          <div className="flex items-center justify-between rounded border border-[#2A2F38] bg-[#14171C] px-3.5 py-2.5">
            <span className="text-[#94A3B8]">Upfront AI Processing Cost</span>
            <span className="font-mono font-semibold text-[#2EBD85]">
              {creditCost} Workspace Credits
            </span>
          </div>

          {errorMsg && (
            <div className="rounded border border-[#D9534F]/40 bg-[#D9534F]/10 p-2.5 text-[11px] text-[#D9534F]">
              {errorMsg}
            </div>
          )}

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded border border-[#2A2F38] px-3.5 py-1.5 text-[#94A3B8] hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isExtracting}
              className="rounded bg-[#2EBD85] px-4 py-1.5 font-semibold text-[#121417] hover:bg-[#34d399] disabled:opacity-50"
            >
              {isExtracting ? 'Extracting Nodes...' : `Extract Strategy (-${creditCost} Credits)`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
