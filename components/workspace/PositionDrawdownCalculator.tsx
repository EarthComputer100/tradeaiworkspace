'use client';

import React, { useMemo, useState } from 'react';

export type MarketSymbol = 'XAUUSD' | 'MGC' | 'EURUSD' | 'MES';

export interface DrawdownAlertConfig {
 enabled: boolean;
 thresholdPct: number; // 1% - 15% informational alert only
 telegramEnabled: boolean;
 telegramChatId: string;
 emailEnabled: boolean;
 emailAddress: string;
 cooldownMinutes: number;
}

export interface CalculatorState {
 symbol: MarketSymbol;
 accountBalance: number;
 riskPercent: number;
 stopLossPriceDistance: number;
 currentPrice: number;
 drawdownAlert: DrawdownAlertConfig;
}

interface PositionDrawdownCalculatorProps {
 initialState?: Partial<CalculatorState>;
 videoEmbedUrl?: string; // Optional YouTube/Loom/MP4 embed URL for the walkthrough video
 onSyncToCanvas?: (state: CalculatorState) => void;
 onSendTestAlert?: (config: DrawdownAlertConfig, dollarDrop: number) => void;
}

const SYMBOL_SPECS: Record<
 MarketSymbol,
 {
 label: string;
 editionTag: string;
 unitLabel: string;
 contractSize: number;
 tickSize: number;
 tickValuePerUnit: number; // USD per minimum tick on 1.00 lot / 1 contract
 stepSize: number;
 defaultPrice: number;
 defaultStopDistance: number;
 cmeNotice?: boolean;
 fifoNotice?: boolean;
 }
> = {
 XAUUSD: {
 label: 'Gold Spot (XAUUSD)',
 editionTag: '/global · CFD',
 unitLabel: 'lots',
 contractSize: 100, // 100 troy oz per standard lot
 tickSize: 0.01,
 tickValuePerUnit: 1.0, // $1.00 per $0.01 move on 1.00 lot
 stepSize: 0.01,
 defaultPrice: 2750.0,
 defaultStopDistance: 5.0,
 },
 MGC: {
 label: 'Micro Gold Futures (MGC)',
 editionTag: '/us · COMEX',
 unitLabel: 'contracts',
 contractSize: 10, // 10 troy oz per micro contract
 tickSize: 0.1,
 tickValuePerUnit: 1.0, // $1.00 per $0.10 move on 1 contract
 stepSize: 1,
 defaultPrice: 2750.0,
 defaultStopDistance: 4.0,
 cmeNotice: true,
 },
 EURUSD: {
 label: 'Euro / US Dollar (EURUSD)',
 editionTag: '/us & /global · FX',
 unitLabel: 'lots',
 contractSize: 100000,
 tickSize: 0.0001,
 tickValuePerUnit: 10.0,
 stepSize: 0.01,
 defaultPrice: 1.085,
 defaultStopDistance: 0.0025,
 fifoNotice: true,
 },
 MES: {
 label: 'Micro E-mini S&P 500 (MES)',
 editionTag: '/us · CME',
 unitLabel: 'contracts',
 contractSize: 5,
 tickSize: 0.25,
 tickValuePerUnit: 1.25,
 stepSize: 1,
 defaultPrice: 6000.0,
 defaultStopDistance: 15.0,
 cmeNotice: true,
 },
};

const RISK_PRESETS = [0.25, 0.5, 1.0, 2.0];
const DRAWDOWN_PRESETS = [2, 5, 10, 15];

const ROBOT_STEPS = [
 {
 step: '1',
 title: 'Describe Your Rule',
 summary:
 'Type your entry trigger, filter, and stop-loss in plain English—or pick a starter template like Trend, Breakout, or Mean Reversion.',
 },
 {
 step: '2',
 title: 'Set Risk & Alert Sliders',
 summary:
 'Slide Risk Per Trade (e.g., 0.5%–1.0%) to see exact lot or contract size before entry, and set your 1%–15% informational drawdown alert.',
 },
 {
 step: '3',
 title: 'Review Visual Nodes & Export',
 summary:
 'Inspect the connected logic blocks on the canvas and export clean MQL5 (MT5) or Pine Script v6 (TradingView) code.',
 },
];

export function PositionDrawdownCalculator({
 initialState,
 videoEmbedUrl,
 onSyncToCanvas,
 onSendTestAlert,
}: PositionDrawdownCalculatorProps) {
 const defaultSymbol: MarketSymbol = initialState?.symbol ?? 'XAUUSD';
 const defaultSpec = SYMBOL_SPECS[defaultSymbol];

 const [symbol, setSymbol] = useState<MarketSymbol>(defaultSymbol);
 const [accountBalance, setAccountBalance] = useState<number>(
 initialState?.accountBalance ?? 10000
 );
 const [riskPercent, setRiskPercent] = useState<number>(
 initialState?.riskPercent ?? 1.0
 );
 const [stopLossPriceDistance, setStopLossPriceDistance] = useState<number>(
 initialState?.stopLossPriceDistance ?? defaultSpec.defaultStopDistance
 );
 const [currentPrice, setCurrentPrice] = useState<number>(
 initialState?.currentPrice ?? defaultSpec.defaultPrice
 );

 // Informational Drawdown Alert state (1% - 15%)
 const [alertEnabled, setAlertEnabled] = useState<boolean>(
 initialState?.drawdownAlert?.enabled ?? true
 );
 const [thresholdPct, setThresholdPct] = useState<number>(
 initialState?.drawdownAlert?.thresholdPct ?? 5.0
 );
 const [telegramEnabled, setTelegramEnabled] = useState<boolean>(
 initialState?.drawdownAlert?.telegramEnabled ?? true
 );
 const [telegramChatId, setTelegramChatId] = useState<string>(
 initialState?.drawdownAlert?.telegramChatId ?? ''
 );
 const [emailEnabled, setEmailEnabled] = useState<boolean>(
 initialState?.drawdownAlert?.emailEnabled ?? false
 );
 const [emailAddress, setEmailAddress] = useState<string>(
 initialState?.drawdownAlert?.emailAddress ?? ''
 );
 const [cooldownMinutes, setCooldownMinutes] = useState<number>(
 initialState?.drawdownAlert?.cooldownMinutes ?? 60
 );

 // Easy-steps video guide state
 const [showVideoGuide, setShowVideoGuide] = useState<boolean>(true);
 const [activeStepIdx, setActiveStepIdx] = useState<number>(0);

 const handleSymbolChange = (nextSymbol: MarketSymbol) => {
 const spec = SYMBOL_SPECS[nextSymbol];
 setSymbol(nextSymbol);
 setCurrentPrice(spec.defaultPrice);
 setStopLossPriceDistance(spec.defaultStopDistance);
 };

 const metrics = useMemo(() => {
 const spec = SYMBOL_SPECS[symbol];
 const safeBalance = Math.max(100, Number.isFinite(accountBalance) ? accountBalance : 0);
 const safeRiskPct = Math.min(5, Math.max(0.1, Number.isFinite(riskPercent) ? riskPercent : 1));
 const safeStopDist = Math.max(
 spec.tickSize,
 Number.isFinite(stopLossPriceDistance) ? stopLossPriceDistance : spec.tickSize
 );
 const safePrice = Math.max(0.0001, Number.isFinite(currentPrice) ? currentPrice : spec.defaultPrice);

 const riskDollars = safeBalance * (safeRiskPct / 100);
 const ticksInStop = safeStopDist / spec.tickSize;
 const riskPerStandardUnit = ticksInStop * spec.tickValuePerUnit;

 const rawSize = riskPerStandardUnit > 0 ? riskDollars / riskPerStandardUnit : 0;
 const steppedSize = Math.max(0, Math.floor(rawSize / spec.stepSize) * spec.stepSize);
 const formattedSize =
 spec.stepSize === 1 ? Math.round(steppedSize) : Number(steppedSize.toFixed(2));

 const notionalExposure = formattedSize * spec.contractSize * safePrice;
 const actualDollarRisk = formattedSize * riskPerStandardUnit;

 const clampedDdPct = Math.min(15, Math.max(1, Number.isFinite(thresholdPct) ? thresholdPct : 5));
 const drawdownDollarDrop = safeBalance * (clampedDdPct / 100);

 return {
 spec,
 riskDollars: Number(riskDollars.toFixed(2)),
 actualDollarRisk: Number(actualDollarRisk.toFixed(2)),
 formattedSize,
 notionalExposure: Number(notionalExposure.toFixed(2)),
 drawdownDollarDrop: Number(drawdownDollarDrop.toFixed(2)),
 };
 }, [symbol, accountBalance, riskPercent, stopLossPriceDistance, currentPrice, thresholdPct]);

 const buildCurrentState = (): CalculatorState => ({
 symbol,
 accountBalance,
 riskPercent,
 stopLossPriceDistance,
 currentPrice,
 drawdownAlert: {
 enabled: alertEnabled,
 thresholdPct,
 telegramEnabled,
 telegramChatId,
 emailEnabled,
 emailAddress,
 cooldownMinutes,
 },
 });

 return (
 <div className="w-full max-w-2xl rounded-2xl border border-slate-800 bg-slate-950 p-5 text-slate-100 shadow-xl space-y-5">
 {/* Header */}
 <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-800 pb-3">
 <div>
 <h1 className="text-lg font-bold tracking-tight text-white">
 Instrument Position Size &amp; Drawdown Calculator
 </h1>
 <p className="text-xs text-slate-400 mt-0.5">
 Slide your risk % to preview position size and set informational drawdown alerts (1%–15%)
 </p>
 </div>
 <span className="rounded-md bg-slate-900 border border-slate-700 px-2.5 py-1 text-[11px] font-mono text-emerald-400">
 {metrics.spec.editionTag}
 </span>
 </div>

 {/* Market & Account Inputs */}
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
 <div>
 <label className="block text-xs text-slate-400 mb-1">Instrument</label>
 <select
 value={symbol}
 onChange={(e) => handleSymbolChange(e.target.value as MarketSymbol)}
 className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs font-mono text-white focus:border-emerald-500 focus:outline-none"
 >
 {(Object.keys(SYMBOL_SPECS) as MarketSymbol[]).map((key) => (
 <option key={key} value={key}>
 {SYMBOL_SPECS[key].label}
 </option>
 ))}
 </select>
 </div>

 <div>
 <label className="block text-xs text-slate-400 mb-1">Account Equity (USD)</label>
 <input
 type="number"
 min={100}
 step={100}
 value={accountBalance}
 onChange={(e) => setAccountBalance(Number(e.target.value))}
 className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs font-mono text-white focus:border-emerald-500 focus:outline-none"
 />
 </div>

 <div>
 <label className="block text-xs text-slate-400 mb-1">
 Stop Distance ({symbol === 'EURUSD' ? 'Price' : 'USD / Pts'})
 </label>
 <input
 type="number"
 min={metrics.spec.tickSize}
 step={metrics.spec.tickSize}
 value={stopLossPriceDistance}
 onChange={(e) => setStopLossPriceDistance(Number(e.target.value))}
 className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs font-mono text-white focus:border-emerald-500 focus:outline-none"
 />
 </div>

 <div>
 <label className="block text-xs text-slate-400 mb-1">Reference Price</label>
 <input
 type="number"
 min={0.0001}
 step={metrics.spec.tickSize}
 value={currentPrice}
 onChange={(e) => setCurrentPrice(Number(e.target.value))}
 className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs font-mono text-white focus:border-emerald-500 focus:outline-none"
 />
 </div>
 </div>

 {/* Slidable Risk % Bar */}
 <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-3">
 <div className="flex items-center justify-between">
 <div>
 <span className="text-xs font-semibold text-slate-200">Risk Per Trade (Slidable Bar)</span>
 <span className="block text-[11px] text-slate-400">
 Drag from 0.25% to 5.00% to see size &amp; dollar exposure update live
 </span>
 </div>
 <span className="font-mono text-base font-bold text-emerald-400">
 {riskPercent.toFixed(2)}%
 </span>
 </div>

 <input
 type="range"
 aria-label="Risk Per Trade Percentage Slider"
 min={0.25}
 max={5.0}
 step={0.05}
 value={riskPercent}
 onChange={(e) => setRiskPercent(parseFloat(e.target.value))}
 className="w-full accent-emerald-500 cursor-pointer"
 />

 <div className="flex justify-between text-[10px] font-mono text-slate-500">
 <span>0.25%</span>
 <span>1.25%</span>
 <span>2.50%</span>
 <span>5.00%</span>
 </div>

 <div className="flex gap-1.5">
 {RISK_PRESETS.map((preset) => {
 const active = Math.abs(riskPercent - preset) < 0.01;
 return (
 <button
 key={preset}
 type="button"
 onClick={() => setRiskPercent(preset)}
 className={`flex-1 rounded-md py-1 text-xs font-mono transition ${
 active
 ? 'bg-emerald-600 text-white font-semibold'
 : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-slate-200'
 }`}
 >
 {preset}%
 </button>
 );
 })}
 </div>

 {/* Instant Gut-Check Readout */}
 <div className="grid grid-cols-2 gap-3 border-t border-slate-800 pt-3">
 <div>
 <span className="block text-[11px] uppercase tracking-wide text-slate-400">
 Calculated Size
 </span>
 <span className="font-mono text-xl font-bold text-white">
 {metrics.formattedSize}{' '}
 <span className="text-xs font-normal text-slate-400">{metrics.spec.unitLabel}</span>
 </span>
 </div>
 <div className="text-right">
 <span className="block text-[11px] uppercase tracking-wide text-slate-400">
 Target Risk Budget
 </span>
 <span className="font-mono text-xl font-bold text-rose-400">
 ${metrics.riskDollars.toLocaleString()}
 </span>
 </div>
 </div>

 <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 border-t border-slate-800/70 pt-2">
 <span>
 Est. Notional Exposure:{' '}
 <strong className="font-mono text-slate-200">
 ${metrics.notionalExposure.toLocaleString()}
 </strong>
 </span>
 <span>
 Actual Risk:{' '}
 <strong className="font-mono text-slate-200">
 ${metrics.actualDollarRisk.toLocaleString()}
 </strong>
 </span>
 </div>

 {metrics.formattedSize === 0 && (
 <p className="text-xs text-amber-400">
 Risk budget is smaller than 1 minimum {metrics.spec.stepSize} {metrics.spec.unitLabel}{' '}
 at this stop distance. Increase equity/risk % or tighten the stop.
 </p>
 )}
 </div>

 {/* Informational Drawdown Alert (1% - 15%) */}
 <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-3">
 <div className="flex items-center justify-between">
 <div>
 <span className="text-xs font-semibold text-slate-200">
 Informational Drawdown Alert (1%–15%)
 </span>
 <span className="block text-[11px] text-slate-400">
 Alert notification only — never auto-closes trades
 </span>
 </div>
 <input
 type="checkbox"
 checked={alertEnabled}
 onChange={(e) => setAlertEnabled(e.target.checked)}
 className="h-4 w-4 rounded border-slate-600 bg-slate-800 accent-amber-500"
 />
 </div>

 {alertEnabled && (
 <>
 <div className="flex items-center justify-between pt-1">
 <span className="text-xs text-slate-300">Alert Threshold</span>
 <span className="font-mono text-sm font-bold text-amber-400">
 {thresholdPct.toFixed(1)}% (-${metrics.drawdownDollarDrop.toLocaleString()})
 </span>
 </div>

 <input
 type="range"
 aria-label="Informational Drawdown Alert Slider"
 min={1.0}
 max={15.0}
 step={0.5}
 value={thresholdPct}
 onChange={(e) => setThresholdPct(parseFloat(e.target.value))}
 className="w-full accent-amber-500 cursor-pointer"
 />

 <div className="flex gap-1.5">
 {DRAWDOWN_PRESETS.map((dd) => {
 const active = Math.abs(thresholdPct - dd) < 0.05;
 return (
 <button
 key={dd}
 type="button"
 onClick={() => setThresholdPct(dd)}
 className={`flex-1 rounded-md py-1 text-xs font-mono transition ${
 active
 ? 'bg-amber-600 text-white font-semibold'
 : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-slate-200'
 }`}
 >
 {dd}%
 </button>
 );
 })}
 </div>

 {/* Telegram & Email Notification Channels */}
 <div className="space-y-2 border-t border-slate-800 pt-3">
 <label className="flex items-center justify-between text-xs text-slate-300">
 <span>Telegram Notification</span>
 <input
 type="checkbox"
 checked={telegramEnabled}
 onChange={(e) => setTelegramEnabled(e.target.checked)}
 className="rounded border-slate-600 bg-slate-800 accent-emerald-500"
 />
 </label>
 {telegramEnabled && (
 <input
 type="text"
 placeholder="Telegram Chat ID"
 value={telegramChatId}
 onChange={(e) => setTelegramChatId(e.target.value)}
 className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs font-mono text-slate-200 focus:border-emerald-500 focus:outline-none"
 />
 )}

 <label className="flex items-center justify-between text-xs text-slate-300 pt-1">
 <span>Email Notification</span>
 <input
 type="checkbox"
 checked={emailEnabled}
 onChange={(e) => setEmailEnabled(e.target.checked)}
 className="rounded border-slate-600 bg-slate-800 accent-emerald-500"
 />
 </label>
 {emailEnabled && (
 <input
 type="email"
 placeholder="alerts@yourdomain.com"
 value={emailAddress}
 onChange={(e) => setEmailAddress(e.target.value)}
 className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none"
 />
 )}

 <div className="flex items-center justify-between pt-1">
 <span className="text-xs text-slate-400">Anti-Spam Cooldown</span>
 <select
 value={cooldownMinutes}
 onChange={(e) => setCooldownMinutes(Number(e.target.value))}
 className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-slate-300"
 >
 <option value={15}>Every 15 mins</option>
 <option value={60}>Every 60 mins</option>
 <option value={240}>Every 4 hours</option>
 </select>
 </div>

 {onSendTestAlert && (
 <button
 type="button"
 onClick={() =>
 onSendTestAlert(
 {
 enabled: alertEnabled,
 thresholdPct,
 telegramEnabled,
 telegramChatId,
 emailEnabled,
 emailAddress,
 cooldownMinutes,
 },
 metrics.drawdownDollarDrop
 )
 }
 className="mt-1 w-full rounded-lg border border-amber-500/40 bg-amber-950/20 py-1.5 text-xs font-medium text-amber-300 hover:bg-amber-950/40 transition"
 >
 Send Test Drawdown Alert
 </button>
 )}
 </div>
 </>
 )}
 </div>

 {/* Easy-Steps Video Guide: How to Make an Automation Robot */}
 <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-3">
 <div className="flex items-center justify-between gap-2">
 <div>
 <span className="text-xs font-semibold text-white">
 How to Make an Automation Robot in Easy Steps
 </span>
 <span className="block text-[11px] text-slate-400">
 Quick visual guide from idea &amp; risk sizing to MQL5 / Pine Script v6 export
 </span>
 </div>
 <button
 type="button"
 onClick={() => setShowVideoGuide((prev) => !prev)}
 className="rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs text-slate-300 hover:bg-slate-700 transition"
 >
 {showVideoGuide ? 'Hide Video' : 'Watch Guide'}
 </button>
 </div>

 {showVideoGuide && (
 <>
 <div className="aspect-video w-full overflow-hidden rounded-lg border border-slate-800 bg-slate-950">
 {videoEmbedUrl ? (
 <iframe
 src={videoEmbedUrl}
 title="How to Make an Automation Robot in Easy Steps"
 className="h-full w-full"
 allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
 allowFullScreen
 />
 ) : (
 <div className="flex h-full flex-col items-center justify-center p-5 text-center space-y-2">
 <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-600/20 border border-emerald-500/40 text-emerald-400 text-sm font-bold">
 ▶
 </div>
 <p className="text-xs font-semibold text-slate-200">
 Walkthrough Video: Step {ROBOT_STEPS[activeStepIdx].step} —{' '}
 {ROBOT_STEPS[activeStepIdx].title}
 </p>
 <p className="max-w-md text-[11px] text-slate-400">
 Pass your recorded walkthrough URL via{' '}
 <code className="font-mono text-emerald-300">videoEmbedUrl</code> to embed the
 video directly here.
 </p>
 </div>
 )}
 </div>

 {/* 3-Step Quick Selector */}
 <div className="grid grid-cols-3 gap-2">
 {ROBOT_STEPS.map((item, idx) => {
 const selected = idx === activeStepIdx;
 return (
 <button
 key={item.step}
 type="button"
 onClick={() => setActiveStepIdx(idx)}
 className={`rounded-lg border p-2 text-left transition ${
 selected
 ? 'border-emerald-500 bg-emerald-950/30 text-white'
 : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700'
 }`}
 >
 <span className="block text-[10px] font-mono uppercase text-emerald-400">
 Step {item.step}
 </span>
 <span className="block text-xs font-semibold truncate">{item.title}</span>
 </button>
 );
 })}
 </div>

 <div className="rounded-lg border border-slate-800/80 bg-slate-950/80 p-3 text-xs text-slate-300">
 <strong className="text-emerald-400">
 Step {ROBOT_STEPS[activeStepIdx].step}: {ROBOT_STEPS[activeStepIdx].title} —{' '}
 </strong>
 {ROBOT_STEPS[activeStepIdx].summary}
 </div>
 </>
 )}
 </div>

 {/* Compliance & Data Notices */}
 <div className="space-y-2 text-[11px] text-slate-400">
 {metrics.spec.fifoNotice && (
 <div className="rounded-lg border border-sky-800/40 bg-sky-950/20 p-2.5 text-sky-200">
 U.S. spot forex rules require FIFO compliance and disallow hedging/offsetting positions.
 </div>
 )}
 {metrics.spec.cmeNotice && (
 <div className="rounded-lg border border-slate-800 bg-slate-900 p-2.5 text-slate-300">
 Futures historical testing requires user-supplied data or licensed CME market data.
 </div>
 )}
 <p className="leading-relaxed">
 Non-custodial software tool only. Drawdown thresholds (1%–15%) trigger informational
 notifications and do not execute or liquidate broker orders.
 </p>
 </div>

 {/* Sync to Canvas Button */}
 {onSyncToCanvas && (
 <button
 type="button"
 onClick={() => onSyncToCanvas(buildCurrentState())}
 className="w-full rounded-xl bg-emerald-600 py-2.5 text-xs font-semibold text-white hover:bg-emerald-500 transition"
 >
 Apply Risk &amp; Alert Settings to Canvas
 </button>
 )}
 </div>
 );
}