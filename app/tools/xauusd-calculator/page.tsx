'use client';

import React, { useMemo, useState, useRef } from 'react';
import Link from 'next/link';
import { UniformVideoPlaceholder } from '@/components/workspace/UniformVideoPlaceholder';

export type MarketSymbol = 'XAUUSD' | 'EURUSD' | 'NAS100' | 'EU50' | 'JP225' | 'BTCUSD' | 'MGC' | 'MES';

interface SymbolSpec {
 label: string;
 unitLabel: 'lots' | 'contracts';
 stepSize: number;
 unitValuePerMove: number;
 defaultPrice: number;
 defaultStopDistance: number;
 presetLabel: string;
 presetCode: string;
}

const SYMBOL_SPECS: Record<MarketSymbol, SymbolSpec> = {
 XAUUSD: {
 label: 'XAUUSD — Gold vs USD (~$10.00 / $0.10 move per 1.00 lot)',
 unitLabel: 'lots',
 stepSize: 0.01,
 unitValuePerMove: 100.0,
 defaultPrice: 2750.0,
 defaultStopDistance: 5.0,
 presetLabel: 'EMA Trend',
 presetCode: 'gold_ema_trend',
 },
 EURUSD: {
 label: 'EURUSD — Euro vs US Dollar ($10.00 / pip per 1.00 lot)',
 unitLabel: 'lots',
 stepSize: 0.01,
 unitValuePerMove: 100000.0,
 defaultPrice: 1.085,
 defaultStopDistance: 0.0025,
 presetLabel: 'London Breakout',
 presetCode: 'london_breakout',
 },
 NAS100: {
 label: 'NAS100 — US Tech 100 Index ($1.00 / pt per 1.00 lot)',
 unitLabel: 'lots',
 stepSize: 0.01,
 unitValuePerMove: 1.0,
 defaultPrice: 20500.0,
 defaultStopDistance: 40.0,
 presetLabel: 'NY Momentum',
 presetCode: 'ny_momentum',
 },
  EU50: {
    label: 'EU50 — EURO STOXX 50 Index (.00 / pt per 1.00 lot)',
    unitLabel: 'lots',
    stepSize: 0.01,
    unitValuePerMove: 1.0,
    defaultPrice: 5000,
    defaultStopDistance: 25,
    presetLabel: 'Eurozone Trend',
    presetCode: 'eurozone_trend',
  },
  JP225: {
    label: 'JP225 — Nikkei 225 Index (.00 / pt per 1.00 lot)',
    unitLabel: 'lots',
    stepSize: 0.01,
    unitValuePerMove: 1.0,
    defaultPrice: 61250,
    defaultStopDistance: 250,
    presetLabel: 'Tokyo Session Trend',
    presetCode: 'tokyo_session_trend',
  },
 BTCUSD: {
 label: 'BTCUSD — Bitcoin vs USD ($1.00 / pt per 1.00 lot)',
 unitLabel: 'lots',
 stepSize: 0.01,
 unitValuePerMove: 1.0,
 defaultPrice: 92000.0,
 defaultStopDistance: 250.0,
 presetLabel: '24/7 Volatility',
 presetCode: 'volatility_24_7',
 },
 MGC: {
 label: 'MGC — Micro Gold Futures ($1.00 / $0.10 move per contract)',
 unitLabel: 'contracts',
 stepSize: 1,
 unitValuePerMove: 10.0,
 defaultPrice: 2750.0,
 defaultStopDistance: 4.0,
 presetLabel: 'Micro Gold Trend',
 presetCode: 'mgc_trend',
 },
 MES: {
 label: 'MES — Micro E-mini S&P 500 ($1.25 / 0.25 pt per contract)',
 unitLabel: 'contracts',
 stepSize: 1,
 unitValuePerMove: 5.0,
 defaultPrice: 6000.0,
 defaultStopDistance: 15.0,
 presetLabel: 'Index Breakout',
 presetCode: 'mes_breakout',
 },
};

const RISK_PRESETS = [0.25, 0.5, 1.0, 2.0];
const DRAWDOWN_PRESETS = [2, 5, 10, 15];
const QUICK_START_SYMBOLS: MarketSymbol[] = ['XAUUSD', 'EURUSD', 'NAS100', 'EU50', 'JP225', 'BTCUSD'];

interface CalculatorPageProps {
 videoEmbedUrl?: string;
}

export default function CalculatorPage({ videoEmbedUrl }: CalculatorPageProps) {
 const [symbol, setSymbol] = useState<MarketSymbol>('XAUUSD');
 const [accountBalance, setAccountBalance] = useState<number>(10000);
 const [riskPercent, setRiskPercent] = useState<number>(1.0);
 const [stopLossDistance, setStopLossDistance] = useState<number>(5.0);
 const [currentPrice, setCurrentPrice] = useState<number>(2750.0);

 const [thresholdPct, setThresholdPct] = useState<number>(5.0);
 const [telegramEnabled, setTelegramEnabled] = useState<boolean>(true);
 const [telegramChatId, setTelegramChatId] = useState<string>('');
 const [emailEnabled, setEmailEnabled] = useState<boolean>(false);
 const [emailAddress, setEmailAddress] = useState<string>('');
 const [cooldownMinutes, setCooldownMinutes] = useState<number>(60);

 const applySymbolPreset = (nextSymbol: MarketSymbol) => {
 const spec = SYMBOL_SPECS[nextSymbol];
 setSymbol(nextSymbol);
 setCurrentPrice(spec.defaultPrice);
 setStopLossDistance(spec.defaultStopDistance);
 };

 const calc = useMemo(() => {
 const spec = SYMBOL_SPECS[symbol];
 const safeEquity = Math.max(100, Number.isFinite(accountBalance) ? accountBalance : 0);
 const safeRiskPct = Math.min(5, Math.max(0.25, Number.isFinite(riskPercent) ? riskPercent : 1));
 const safeStop = Math.max(0.0001, Number.isFinite(stopLossDistance) ? stopLossDistance : 0.0001);
 const safePrice = Math.max(0.0001, Number.isFinite(currentPrice) ? currentPrice : spec.defaultPrice);

 const maxRiskDollars = safeEquity * (safeRiskPct / 100);
 const riskPerStandardUnit = safeStop * spec.unitValuePerMove;
 const rawUnits = riskPerStandardUnit > 0 ? maxRiskDollars / riskPerStandardUnit : 0;

 const steppedUnits = Math.max(0, Math.floor(rawUnits / spec.stepSize) * spec.stepSize);
 const formattedSize =
 spec.stepSize === 1 ? Math.round(steppedUnits) : Number(steppedUnits.toFixed(2));
 const notionalExposure = Number((formattedSize * spec.unitValuePerMove * safePrice).toFixed(2));

 const clampedDd = Math.min(15, Math.max(1, Number.isFinite(thresholdPct) ? thresholdPct : 5));
 const drawdownDollarDrop = Number((safeEquity * (clampedDd / 100)).toFixed(2));

 const query = new URLSearchParams({
 studio: '1',
 autoApply: '1',
 symbol,
 preset: spec.presetCode,
 size: String(formattedSize),
 risk: String(safeRiskPct),
 sl: String(safeStop),
 ddAlert: String(clampedDd),
 utm_source: 'universal_calculator',
 utm_campaign: 'mini_tool_funnel',
 });

 return {
 spec,
 formattedSize,
 maxRiskDollars: Number(maxRiskDollars.toFixed(2)),
 notionalExposure,
 drawdownDollarDrop,
 studioHref: `/?${query.toString()}`,
 };
 }, [symbol, accountBalance, riskPercent, stopLossDistance, currentPrice, thresholdPct]);

 return (
 <main className="min-h-screen bg-slate-950 text-slate-100 py-8 px-4">
 <div className="mx-auto max-w-4xl space-y-6 rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-2xl">
 <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
 <span className="rounded-full border border-emerald-700/50 bg-emerald-950/60 px-3 py-1 font-medium text-emerald-300">
 Free Pre-Trade Sizing &amp; Risk Tool · Multi-Instrument
 </span>
 <Link href="/" className="text-slate-400 hover:text-white transition">
 &larr; Back to Strategy Studio
 </Link>
 </div>

 <div className="border-b border-slate-800 pb-4">
 <h1 className="text-2xl font-bold tracking-tight text-white">
 Instrument Position Size &amp; Drawdown Calculator
 </h1>
 <p className="mt-1 text-sm text-slate-400">
 Calculate exact position sizing for supported symbols, slide your risk percentage to see
 capital at risk, and send your parameters straight into a pre-configured robot template.
 </p>
 </div>

 <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
 <div className="sm:col-span-2">
 <label className="block text-xs font-medium text-slate-400 mb-1.5">
 Trading Instrument
 </label>
 <select
 value={symbol}
 onChange={(e) => applySymbolPreset(e.target.value as MarketSymbol)}
 className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm font-mono text-white focus:border-emerald-500 focus:outline-none"
 >
 {(Object.keys(SYMBOL_SPECS) as MarketSymbol[]).map((key) => (
 <option key={key} value={key}>
 {SYMBOL_SPECS[key].label}
 </option>
 ))}
 </select>
 </div>

 <div>
 <label className="block text-xs font-medium text-slate-400 mb-1.5">
 Account Balance (USD)
 </label>
 <input
 type="number"
 min={100}
 step={100}
 value={accountBalance}
 onChange={(e) => setAccountBalance(Number(e.target.value))}
 className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm font-mono text-white focus:border-emerald-500 focus:outline-none"
 />
 </div>

 <div>
 <label className="block text-xs font-medium text-slate-400 mb-1.5">
 Risk Per Trade (%)
 </label>
 <input
 type="number"
 min={0.25}
 max={5}
 step={0.05}
 value={riskPercent}
 onChange={(e) => {
 const next = Number(e.target.value);
 if (!Number.isNaN(next)) {
 setRiskPercent(Math.min(5, Math.max(0.25, next)));
 }
 }}
 className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm font-mono text-white focus:border-emerald-500 focus:outline-none"
 />
 </div>

 <div>
 <label className="block text-xs font-medium text-slate-400 mb-1.5">
 Stop-Loss Distance (Price Units)
 </label>
 <input
 type="number"
 min={0.0001}
 step="any"
 value={stopLossDistance}
 onChange={(e) => setStopLossDistance(Number(e.target.value))}
 className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm font-mono text-white focus:border-emerald-500 focus:outline-none"
 />
 </div>

 <div>
 <label className="block text-xs font-medium text-slate-400 mb-1.5">
 Reference Price (USD)
 </label>
 <input
 type="number"
 min={0.0001}
 step="any"
 value={currentPrice}
 onChange={(e) => setCurrentPrice(Number(e.target.value))}
 className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm font-mono text-white focus:border-emerald-500 focus:outline-none"
 />
 </div>
 </div>

 <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
 <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-4 space-y-3">
 <div className="flex items-center justify-between">
 <span className="text-xs font-semibold text-slate-200">
 Risk Per Trade Slidable Bar
 </span>
 <span className="font-mono text-sm font-bold text-emerald-400">
 {riskPercent.toFixed(2)}%
 </span>
 </div>

 <input
 type="range"
 aria-label="Risk Per Trade Slidable Bar"
 min={0.25}
 max={5.0}
 step={0.05}
 value={riskPercent}
 onChange={(e) => setRiskPercent(parseFloat(e.target.value))}
 className="w-full accent-emerald-500 cursor-pointer"
 />

 <div className="flex gap-1.5">
 {RISK_PRESETS.map((preset) => {
 const active = Math.abs(riskPercent - preset) < 0.01;
 return (
 <button
 key={preset}
 type="button"
 onClick={() => setRiskPercent(preset)}
 className={`flex-1 rounded-lg py-1 text-xs font-mono transition ${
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

 <p className="text-[11px] text-slate-400">
 Est. Notional Exposure:{' '}
 <span className="font-mono text-slate-200">
 ${calc.notionalExposure.toLocaleString()}
 </span>
 </p>
 </div>

 <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-4 space-y-3">
 <div className="flex items-center justify-between">
 <span className="text-xs font-semibold text-slate-200">
 Informational Drawdown Alert (1%–15%)
 </span>
 <span className="font-mono text-sm font-bold text-amber-400">
 {thresholdPct.toFixed(1)}% Alert Only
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
 className="w-full accent-emerald-500 cursor-pointer"
 />

 <div className="flex gap-1.5">
 {DRAWDOWN_PRESETS.map((dd) => {
 const active = Math.abs(thresholdPct - dd) < 0.05;
 return (
 <button
 key={dd}
 type="button"
 onClick={() => setThresholdPct(dd)}
 className={`flex-1 rounded-lg py-1 text-xs font-mono transition ${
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

 <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
 <label className="flex items-center gap-1.5 text-slate-300">
 <input
 type="checkbox"
 checked={telegramEnabled}
 onChange={(e) => setTelegramEnabled(e.target.checked)}
 className="rounded border-slate-600 bg-slate-800 accent-emerald-500"
 />
 Telegram
 </label>
 <label className="flex items-center gap-1.5 text-slate-300">
 <input
 type="checkbox"
 checked={emailEnabled}
 onChange={(e) => setEmailEnabled(e.target.checked)}
 className="rounded border-slate-600 bg-slate-800 accent-emerald-500"
 />
 Email
 </label>
 </div>

 {telegramEnabled && (
 <input
 type="text"
 placeholder="Telegram Chat ID"
 value={telegramChatId}
 onChange={(e) => setTelegramChatId(e.target.value)}
 className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs font-mono text-slate-200 focus:border-emerald-500 focus:outline-none"
 />
 )}

 {emailEnabled && (
 <input
 type="email"
 placeholder="alerts@yourdomain.com"
 value={emailAddress}
 onChange={(e) => setEmailAddress(e.target.value)}
 className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none"
 />
 )}

 <div className="flex items-center justify-between text-[11px] text-slate-400">
 <span>Alert Cooldown</span>
 <select
 value={cooldownMinutes}
 onChange={(e) => setCooldownMinutes(Number(e.target.value))}
 className="rounded border border-slate-800 bg-slate-900 px-2 py-0.5 text-xs text-slate-300"
 >
 <option value={15}>15 mins</option>
 <option value={60}>60 mins</option>
 <option value={240}>4 hours</option>
 </select>
 </div>
 </div>
 </div>

 <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
 <div className="rounded-xl border border-emerald-700/50 bg-emerald-950/30 p-4">
 <span className="block text-xs text-emerald-300">Recommended Position Size</span>
 <span className="mt-1 block font-mono text-2xl font-bold text-white">
 {calc.formattedSize}{' '}
 <span className="text-sm font-normal text-slate-300">{calc.spec.unitLabel}</span>
 </span>
 </div>

 <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-4">
 <span className="block text-xs text-slate-400">Max Risk at Stop-Loss</span>
 <span className="mt-1 block font-mono text-2xl font-bold text-white">
 ${calc.maxRiskDollars.toFixed(2)}
 </span>
 </div>

 <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-4">
 <span className="block text-xs text-slate-400">Drawdown Alert Trigger</span>
 <span className="mt-1 block font-mono text-2xl font-bold text-white">
 -${calc.drawdownDollarDrop.toFixed(2)}
 </span>
 </div>
 </div>

 <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-950/90 p-4">
 <div>
 <h2 className="text-sm font-semibold text-white">
 Load {symbol} ({calc.formattedSize} {calc.spec.unitLabel}) Into Robot Template
 </h2>
 <p className="text-xs text-slate-400 mt-0.5">
 Pre-fills the {calc.spec.presetLabel} template with {calc.formattedSize}{' '}
 {calc.spec.unitLabel} ({riskPercent.toFixed(2)}% risk), {stopLossDistance} SL, and{' '}
 {thresholdPct.toFixed(1)}% alert-only drawdown notifications.
 </p>
 </div>
 <Link
 href={calc.studioHref}
 className="rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition"
 >
 Build {symbol} Bot &rarr;
 </Link>
 </div>

 <div className="space-y-2">
 <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-slate-500">
 <span>Quick-Start Symbol Templates</span>
 <span>1-Click Preset</span>
 </div>
 <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
 {QUICK_START_SYMBOLS.map((symKey) => {
 const item = SYMBOL_SPECS[symKey];
 const isSelected = symKey === symbol;
 return (
 <button
 key={symKey}
 type="button"
 onClick={() => applySymbolPreset(symKey)}
 className={`rounded-xl border p-3 text-left transition ${
 isSelected
 ? 'border-emerald-500 bg-emerald-950/25'
 : 'border-slate-800 bg-slate-950/80 hover:border-slate-700'
 }`}
 >
 <div className="flex items-center justify-between text-xs font-mono">
 <span className="font-bold text-white">{symKey}</span>
 <span className="text-emerald-400">{item.presetLabel}</span>
 </div>
 <p className="mt-1 text-[11px] text-slate-400 truncate">
 Default SL: {item.defaultStopDistance}
 </p>
 </button>
 );
 })}
 </div>
 </div>

 <UniformVideoPlaceholder />

 <p className="text-xs text-slate-400 leading-relaxed">
 Non-Custodial Software Notice: Calculations use standard contract/lot specifications for
 sizing estimation. Drawdown thresholds (1%–15%) operate solely as informational alert
 notifications and do not execute or close orders on your broker account.
 </p>
 </div>
 </main>
 );
}
