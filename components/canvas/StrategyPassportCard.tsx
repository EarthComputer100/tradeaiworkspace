'use client';

import React, { useRef, useState } from 'react';
import {
  parseMt5StrategyTesterHtml,
  type StrategyPassportRecord,
  type VerifiedMt5Metrics,
} from '@/lib/passport/mt5-report-parser';

interface StrategyPassportCardProps {
  robotName: string;
  symbol: string;
  timeframe: string;
  riskPerTradePct: number;
  drawdownAlertPct: number;
  passport: StrategyPassportRecord;
  onAttachMt5Report: (metrics: VerifiedMt5Metrics) => void;
  onClearMt5Report: () => void;
}

export function StrategyPassportCard({
  robotName,
  symbol,
  timeframe,
  riskPerTradePct,
  drawdownAlertPct,
  passport,
  onAttachMt5Report,
  onClearMt5Report,
}: StrategyPassportCardProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setParseError(null);

    try {
      const buffer = await file.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      let decoded = '';

      if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe) {
        decoded = new TextDecoder('utf-16le').decode(bytes);
      } else if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
        decoded = new TextDecoder('utf-16be').decode(bytes);
      } else {
        decoded = new TextDecoder('utf-8').decode(bytes);
      }

      const metrics = parseMt5StrategyTesterHtml(decoded, file.name, symbol);
      onAttachMt5Report(metrics);
    } catch (err: any) {
      setParseError(err?.message || 'Unable to parse MT5 report file.');
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const m = passport.mt5Metrics;

  return (
    <div className="rounded-lg border border-[#2A2F38] bg-[#181B20] p-3 space-y-2.5">
      {/* Passport Header */}
      <div className="flex items-start justify-between gap-2 border-b border-[#2A2F38] pb-2">
        <div>
          <div className="flex items-center gap-1.5">
            <span className="font-semibold tracking-wider text-[#38BDF8] uppercase text-[10px]">
              Strategy Passport
            </span>
            <span className="rounded bg-[#22262E] px-1.5 py-0.5 font-mono text-[10px] text-[#E2E8F0]">
              {passport.passportId} · v{passport.version}
            </span>
          </div>
          <div className="mt-1 font-semibold text-white text-xs truncate max-w-[210px]">
            {robotName}
          </div>
        </div>

        <span
          className={`rounded px-2 py-0.5 text-[10px] font-semibold ${
            passport.evidenceStatus === 'MT5-Verified'
              ? 'bg-[#2EBD85]/15 text-[#2EBD85] border border-[#2EBD85]/40'
              : 'bg-[#22262E] text-[#94A3B8]'
          }`}
        >
          {passport.evidenceStatus === 'MT5-Verified' ? 'MT5-Verified' : 'Demo Draft'}
        </span>
      </div>

      {/* Audit Metadata Grid */}
      <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px]">
        <div className="flex justify-between">
          <span className="text-[#64748B]">Market</span>
          <span className="font-mono text-[#E2E8F0]">{symbol} · {timeframe}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-[#64748B]">Risk / Trade</span>
          <span className="font-mono text-[#E2E8F0]">{riskPerTradePct}%</span>
        </div>
        <div className="flex justify-between">
          <span className="text-[#64748B]">Logic Audit</span>
          <span className={passport.logicStatus === 'Passed' ? 'text-[#2EBD85] font-medium' : 'text-[#D99B26]'}>
            {passport.logicStatus}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-[#64748B]">Compiler</span>
          <span className={passport.compilerStatus === 'MQL5 / Pine Ready' ? 'text-[#2EBD85] font-medium' : 'text-[#94A3B8]'}>
            {passport.compilerStatus}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-[#64748B]">DD Guard</span>
          <span className="font-mono text-[#38BDF8]">{drawdownAlertPct}% Alert</span>
        </div>
        <div className="flex justify-between">
          <span className="text-[#64748B]">Evidence</span>
          <span className={m ? 'text-[#2EBD85] font-medium' : 'text-[#94A3B8]'}>
            {m ? 'Attached' : 'Unavailable'}
          </span>
        </div>
      </div>

      {/* Verified MT5 Strategy Tester Evidence Panel */}
      {m ? (
        <div className="rounded border border-[#2EBD85]/40 bg-[#121417] p-2.5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold text-[#2EBD85] uppercase">
              Verified MT5 Strategy Tester Record
            </span>
            <button
              type="button"
              onClick={onClearMt5Report}
              className="text-[10px] text-[#94A3B8] hover:text-white"
            >
              Remove
            </button>
          </div>

          <div className="grid grid-cols-3 gap-1.5 text-center">
            <div className="rounded bg-[#181B20] p-1.5">
              <div className="text-[9px] text-[#64748B]">Net Profit</div>
              <div className={`font-mono text-[11px] font-semibold ${m.netProfit >= 0 ? 'text-[#2EBD85]' : 'text-[#D9534F]'}`}>
                {m.netProfit >= 0 ? '+' : ''}{m.netProfit.toFixed(2)}
              </div>
            </div>
            <div className="rounded bg-[#181B20] p-1.5">
              <div className="text-[9px] text-[#64748B]">Profit Factor</div>
              <div className="font-mono text-[11px] font-semibold text-white">
                {m.profitFactor.toFixed(2)}
              </div>
            </div>
            <div className="rounded bg-[#181B20] p-1.5">
              <div className="text-[9px] text-[#64748B]">Max DD</div>
              <div className={`font-mono text-[11px] font-semibold ${m.maxDrawdownPct <= 10 ? 'text-[#38BDF8]' : 'text-[#D99B26]'}`}>
                {m.maxDrawdownPct.toFixed(2)}%
              </div>
            </div>
            <div className="rounded bg-[#181B20] p-1.5">
              <div className="text-[9px] text-[#64748B]">Trades</div>
              <div className="font-mono text-[11px] font-semibold text-[#E2E8F0]">
                {m.totalTrades}
              </div>
            </div>
            <div className="rounded bg-[#181B20] p-1.5">
              <div className="text-[9px] text-[#64748B]">Win Rate</div>
              <div className="font-mono text-[11px] font-semibold text-[#E2E8F0]">
                {m.winRatePct.toFixed(1)}%
              </div>
            </div>
            <div className="rounded bg-[#181B20] p-1.5">
              <div className="text-[9px] text-[#64748B]">Sharpe</div>
              <div className="font-mono text-[11px] font-semibold text-[#E2E8F0]">
                {m.sharpeRatio.toFixed(2)}
              </div>
            </div>
          </div>

          <div className="text-[9px] text-[#64748B] truncate">
            Source: {m.fileName} · Verified {m.verifiedAt}
          </div>
        </div>
      ) : (
        <div className="rounded border border-dashed border-[#2A2F38] bg-[#121417] p-2.5 space-y-1.5">
          <div className="text-[10px] text-[#94A3B8]">
            Attach a MetaTrader 5 Strategy Tester HTML report to stamp historical backtest evidence onto this Passport.
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".htm,.html,.xml"
            onChange={handleFileUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full rounded border border-[#38BDF8]/40 bg-[#38BDF8]/10 py-1.5 text-[11px] font-semibold text-[#38BDF8] hover:bg-[#38BDF8]/20"
          >
            Upload MT5 Tester Report (.htm / .html)
          </button>
        </div>
      )}

      {parseError && (
        <div className="rounded border border-[#D9534F]/40 bg-[#D9534F]/10 p-2 text-[10px] text-[#D9534F]">
          {parseError}
        </div>
      )}

      <p className="text-[9px] leading-normal text-[#64748B]">
        Historical MT5 reports reflect past simulated or tested conditions only and do not guarantee future performance.
      </p>
    </div>
  );
}