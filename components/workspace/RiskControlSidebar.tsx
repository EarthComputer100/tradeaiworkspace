'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { INSTRUMENT_REGISTRY, RegionalEdition } from '@/config/instruments';
import { useWorkspaceStore } from '@/store/useWorkspaceStore';
import { calculateUniversalPositionSize } from '@/lib/sizing/universalCalculator';

export interface RiskConfigPayload {
 symbol: string;
 accountBalance: number;
 riskPercent: number;
 stopLossDistance: number;
 drawdownAlertPercent: number;
 alertChannels: {
 telegramEnabled: boolean;
 telegramChatId: string;
 emailEnabled: boolean;
 emailAddress: string;
 cooldownMinutes: number;
 };
}

interface RiskControlSidebarProps {
 browsingEdition: RegionalEdition;
 verifiedCountryCode: string | null; // null = unverified (default restricted)
 onApplyToCanvas: (config: RiskConfigPayload) => void;
 onTriggerExport: (config: RiskConfigPayload, target: 'MQL5' | 'PINE') => void;
}

const RISK_PRESETS = [0.25, 0.5, 1.0, 2.0];

export function RiskControlSidebar({
 browsingEdition,
 verifiedCountryCode,
 onApplyToCanvas,
 onTriggerExport,
}: RiskControlSidebarProps) {
 const availableInstruments = useMemo(
 () =>
 Object.values(INSTRUMENT_REGISTRY).filter((inst) =>
 inst.regionsAllowed.includes(browsingEdition)
 ),
 [browsingEdition]
 );

 const [symbol, setSymbol] = useState<string>(
 browsingEdition === 'US' ? 'MGC' : 'XAUUSD'
 );
 const [accountBalance, setAccountBalance] = useState<number>(10000);
 const [riskPercent, setRiskPercent] = useState<number>(1.0);
 const [stopLossDistance, setStopLossDistance] = useState<number>(
 browsingEdition === 'US' ? 4.0 : 5.0
 );
 const [drawdownAlertPercent, setDrawdownAlertPercent] = useState<number>(5.0);

 // Informational Alert Channels
 const [telegramEnabled, setTelegramEnabled] = useState<boolean>(true);
 const [telegramChatId, setTelegramChatId] = useState<string>('');
 const [emailEnabled, setEmailEnabled] = useState<boolean>(false);
 const [emailAddress, setEmailAddress] = useState<string>('');
 const [cooldownMinutes, setCooldownMinutes] = useState<number>(60);
 const [autoSyncCanvas, setAutoSyncCanvas] = useState<boolean>(true);
 const [testStatus, setTestStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

 // Keep selected symbol valid when switching between /us and /global
 useEffect(() => {
 const isCurrentValid = availableInstruments.some((i) => i.symbol === symbol);
 if (!isCurrentValid && availableInstruments.length > 0) {
 setSymbol(browsingEdition === 'US' ? 'MGC' : 'XAUUSD');
 setStopLossDistance(browsingEdition === 'US' ? 4.0 : 5.0);
 }
 }, [browsingEdition, availableInstruments, symbol]);

 const sizing = useMemo(() => {
 return calculateUniversalPositionSize({
 symbol,
 browsingEdition,
 verifiedCountryCode,
 accountBalance: Math.max(100, accountBalance || 0),
 riskPercent,
 stopLossDistance: Math.max(0.0001, stopLossDistance || 0.0001),
 drawdownAlertPercent,
 });
 }, [
 symbol,
 browsingEdition,
 verifiedCountryCode,
 accountBalance,
 riskPercent,
 stopLossDistance,
 drawdownAlertPercent,
 ]);

 const currentPayload: RiskConfigPayload = useMemo(
 () => ({
 symbol,
 accountBalance,
 riskPercent,
 stopLossDistance,
 drawdownAlertPercent,
 alertChannels: {
 telegramEnabled,
 telegramChatId,
 emailEnabled,
 emailAddress,
 cooldownMinutes,
 },
 }),
 [
 symbol,
 accountBalance,
 riskPercent,
 stopLossDistance,
 drawdownAlertPercent,
 telegramEnabled,
 telegramChatId,
 emailEnabled,
 emailAddress,
 cooldownMinutes,
 ]
 );

 // Real-time Zustand canvas sync while dragging sliders
 useEffect(() => {
 if (autoSyncCanvas) {
 onApplyToCanvas(currentPayload);
 }
 }, [autoSyncCanvas, currentPayload, onApplyToCanvas]);

 const handleSendTestAlert = async () => {
 setTestStatus('sending');
 try {
 const res = await fetch('/api/alerts/dispatch', {
 method: 'POST',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({
 isTest: true,
 symbol,
 currentDrawdownPct: drawdownAlertPercent,
 equityDropUsd: sizing.drawdownAlertDollarDrop,
 telegramChatId: telegramEnabled ? telegramChatId : undefined,
 emailAddress: emailEnabled ? emailAddress : undefined,
 cooldownMinutes,
 }),
 });
 setTestStatus(res.ok ? 'sent' : 'error');
 } catch {
 setTestStatus('error');
 } finally {
 setTimeout(() => setTestStatus('idle'), 3500);
 }
 };

 return (
 <aside className="flex h-full w-full max-w-sm flex-col justify-between border-l border-slate-800 bg-slate-950 p-5 text-slate-100 overflow-y-auto">
 <div className="space-y-5">
 {/* Header & Edition Badge */}
 <div className="flex items-center justify-between border-b border-slate-800 pb-3">
 <div>
 <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
 Pre-Trade Position & Risk
 </h3>
 <p className="text-xs text-slate-500">
 Edition:{' '}
 <span className="font-mono text-emerald-400">
 /{browsingEdition.toLowerCase()}
 </span>
 </p>
 </div>
 <span
 className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
 verifiedCountryCode
 ? 'bg-emerald-950 text-emerald-400 border border-emerald-700/50'
 : 'bg-amber-950 text-amber-300 border border-amber-700/50'
 }`}
 >
 {verifiedCountryCode ? `Verified: ${verifiedCountryCode}` : 'Unverified Preview'}
 </span>
 </div>

 {/* Instrument & Account Equity */}
 <div className="grid grid-cols-2 gap-3">
 <div>
 <label className="block text-xs text-slate-400 mb-1">Instrument</label>
 <select
 value={symbol}
 onChange={(e) => setSymbol(e.target.value)}
 className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-sm font-mono text-white focus:border-emerald-500 focus:outline-none"
 >
 {availableInstruments.map((inst) => (
 <option key={inst.symbol} value={inst.symbol}>
 {inst.symbol} ({inst.unitLabel})
 </option>
 ))}
 </select>
 </div>

 <div>
 <label className="block text-xs text-slate-400 mb-1">Equity (USD)</label>
 <input
 type="number"
 min={100}
 step={100}
 value={accountBalance}
 onChange={(e) => setAccountBalance(Number(e.target.value))}
 className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-sm font-mono text-white focus:border-emerald-500 focus:outline-none"
 />
 </div>
 </div>

 {/* Stop-Loss Distance */}
 <div>
 <div className="flex items-center justify-between mb-1">
 <label className="text-xs text-slate-400">Stop-Loss Distance (Price Points)</label>
 <span className="text-[11px] font-mono text-slate-500">
 Tick: {INSTRUMENT_REGISTRY[symbol]?.tickSize ?? 0.01}
 </span>
 </div>
 <input
 type="number"
 min={0.0001}
 step="any"
 value={stopLossDistance}
 onChange={(e) => setStopLossDistance(Number(e.target.value))}
 className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm font-mono text-white focus:border-emerald-500 focus:outline-none"
 />
 </div>

 {/* Interactive Risk % Slider */}
 <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
 <div className="flex items-center justify-between mb-2">
 <span className="text-xs font-medium text-slate-300">Risk Per Trade</span>
 <span className="font-mono text-base font-bold text-emerald-400">
 {riskPercent.toFixed(2)}%
 </span>
 </div>

 <input
 type="range"
 min={0.1}
 max={5.0}
 step={0.05}
 value={riskPercent}
 onChange={(e) => setRiskPercent(parseFloat(e.target.value))}
 className="w-full accent-emerald-500 cursor-pointer"
 />

 {/* Quick-Snap Presets */}
 <div className="mt-2.5 flex gap-1.5">
 {RISK_PRESETS.map((preset) => (
 <button
 key={preset}
 type="button"
 onClick={() => setRiskPercent(preset)}
 className={`flex-1 rounded py-1 text-xs font-mono transition ${
 Math.abs(riskPercent - preset) < 0.01
 ? 'bg-emerald-600 text-white font-semibold'
 : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
 }`}
 >
 {preset}%
 </button>
 ))}
 </div>

 {/* Live Lot / Contract & Dollar Risk Readout */}
 <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-800 pt-3">
 <div>
 <span className="block text-[11px] uppercase text-slate-500">Projected Size</span>
 <span className="font-mono text-lg font-bold text-white">
 {sizing.calculatedSize}{' '}
 <span className="text-xs font-normal text-slate-400">{sizing.unitLabel}</span>
 </span>
 </div>
 <div className="text-right">
 <span className="block text-[11px] uppercase text-slate-500">Capital at Risk</span>
 <span className="font-mono text-lg font-bold text-rose-400">
 ${sizing.dollarRiskAmount.toLocaleString()}
 </span>
 </div>
 </div>

 {sizing.calculatedSize === 0 && (
 <p className="mt-2 text-xs text-amber-400">
 Risk amount is below 1 minimum {sizing.unitLabel.slice(0, -1)} for this stop distance.
 </p>
 )}
 </div>

 {/* Informational Drawdown Alert (1% - 15%) */}
 <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-3">
 <div className="flex items-center justify-between">
 <div>
 <span className="text-xs font-medium text-slate-300">
 Informational Drawdown Alert
 </span>
 <span className="block text-[11px] text-slate-500">
 Notification only · Never auto-closes positions
 </span>
 </div>
 <span className="font-mono text-sm font-bold text-amber-400">
 {drawdownAlertPercent.toFixed(1)}% (-${sizing.drawdownAlertDollarDrop.toLocaleString()})
 </span>
 </div>

 <input
 type="range"
 min={1.0}
 max={15.0}
 step={0.5}
 value={drawdownAlertPercent}
 onChange={(e) => setDrawdownAlertPercent(parseFloat(e.target.value))}
 className="w-full accent-amber-500 cursor-pointer"
 />

 {/* Delivery Channels */}
 <div className="space-y-2 pt-2 border-t border-slate-800">
 <label className="flex items-center justify-between text-xs text-slate-300">
 <span>Telegram Notification</span>
 <input
 type="checkbox"
 checked={telegramEnabled}
 onChange={(e) => setTelegramEnabled(e.target.checked)}
 className="rounded border-slate-600 bg-slate-800 text-emerald-500"
 />
 </label>
 {telegramEnabled && (
 <input
 type="text"
 placeholder="Telegram Chat ID (e.g., 123456789)"
 value={telegramChatId}
 onChange={(e) => setTelegramChatId(e.target.value)}
 className="w-full rounded border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs font-mono text-slate-200"
 />
 )}

 <label className="flex items-center justify-between text-xs text-slate-300 pt-1">
 <span>Email Notification</span>
 <input
 type="checkbox"
 checked={emailEnabled}
 onChange={(e) => setEmailEnabled(e.target.checked)}
 className="rounded border-slate-600 bg-slate-800 text-emerald-500"
 />
 </label>
 {emailEnabled && (
 <input
 type="email"
 placeholder="trader@example.com"
 value={emailAddress}
 onChange={(e) => setEmailAddress(e.target.value)}
 className="w-full rounded border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200"
 />
 )}

 <div className="flex items-center justify-between pt-1">
 <span className="text-xs text-slate-400">Anti-Spam Cooldown</span>
 <select
 value={cooldownMinutes}
 onChange={(e) => setCooldownMinutes(Number(e.target.value))}
 className="rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-slate-300"
 >
 <option value={15}>Every 15 mins</option>
 <option value={60}>Every 60 mins</option>
 <option value={240}>Every 4 hours</option>
 </select>
 </div>

 <button
 type="button"
 disabled={
 testStatus === 'sending' ||
 (!telegramEnabled && !emailEnabled) ||
 (telegramEnabled && !telegramChatId && !emailEnabled)
 }
 onClick={handleSendTestAlert}
 className="mt-1 w-full rounded border border-slate-700 bg-slate-950 py-1.5 text-xs font-medium text-slate-300 hover:border-amber-500/60 hover:text-amber-300 disabled:opacity-40 transition"
 >
 {testStatus === 'sending'
 ? 'Sending Test Alert...'
 : testStatus === 'sent'
 ? 'Test Notification Dispatched'
 : testStatus === 'error'
 ? 'Check Channel Settings & Retry'
 : 'Send Test Drawdown Notification'}
 </button>
 </div>
 </div>

 {/* Compliance & Exchange Notices */}
 {sizing.requiresFifoCompliance && (
 <div className="rounded-lg border border-sky-800/50 bg-sky-950/30 p-2.5 text-[11px] text-sky-200">
 <strong>U.S. Spot FX Rule:</strong> Compiled code enforces FIFO accounting and disables hedging/offsetting orders.
 </div>
 )}

 {sizing.requiresCmeDataLicenseWarning && (
 <div className="rounded-lg border border-slate-700 bg-slate-900 p-2.5 text-[11px] text-slate-300">
 <strong>CME Data Notice:</strong> Historical futures backtesting requires user-supplied data or an active CME commercial data license.
 </div>
 )}

 {!sizing.allowedForExport && sizing.restrictionReason && (
 <div className="rounded-lg border border-amber-700/50 bg-amber-950/30 p-2.5 text-[11px] text-amber-200">
 {sizing.restrictionReason}
 </div>
 )}
 </div>

 {/* Canvas Sync & Export Footer */}
 <div className="mt-6 space-y-2.5 border-t border-slate-800 pt-4">
 <label className="flex items-center justify-between text-xs text-slate-400">
 <span>Live-sync sliders to Canvas Risk Node</span>
 <input
 type="checkbox"
 checked={autoSyncCanvas}
 onChange={(e) => setAutoSyncCanvas(e.target.checked)}
 className="rounded border-slate-600 bg-slate-800 text-emerald-500"
 />
 </label>

 {!autoSyncCanvas && (
 <button
 type="button"
 onClick={() => onApplyToCanvas(currentPayload)}
 className="w-full rounded-lg bg-slate-800 py-2 text-xs font-semibold text-white hover:bg-slate-700 transition"
 >
 Sync Parameters to Canvas Nodes
 </button>
 )}

 <div className="grid grid-cols-2 gap-2">
 <button
 type="button"
 disabled={!sizing.allowedForExport || browsingEdition === 'US'}
 onClick={() => onTriggerExport(currentPayload, 'MQL5')}
 className="rounded-lg bg-emerald-600 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-40 transition"
 >
 Export MQL5
 </button>
 <button
 type="button"
 disabled={!sizing.allowedForExport}
 onClick={() => onTriggerExport(currentPayload, 'PINE')}
 className="rounded-lg bg-sky-600 py-2 text-xs font-semibold text-white hover:bg-sky-500 disabled:cursor-not-allowed disabled:opacity-40 transition"
 >
 Export Pine v6
 </button>
 </div>
 </div>
 </aside>
 );
}