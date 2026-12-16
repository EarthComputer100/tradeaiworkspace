import {
 ParsedStrategy,
 IndicatorRule,
 AppliedPrice,
 ComparisonTarget,
} from "@/types/strategy";

function mapPineSource(price: AppliedPrice = "CLOSE"): string {
 const map: Record<AppliedPrice, string> = {
 CLOSE: "close",
 OPEN: "open",
 HIGH: "high",
 LOW: "low",
 MEDIAN: "hl2",
 TYPICAL: "hlc3",
 };
 return map[price] || "close";
}

function mapPineTimeframe(tf?: string): string | null {
 if (!tf) return null;
 const map: Record<string, string> = {
 M1: "1",
 M5: "5",
 M15: "15",
 M30: "30",
 H1: "60",
 H4: "240",
 D1: "D",
 W1: "W",
 };
 return map[tf] || null;
}

function wrapPineTimeframe(expr: string, tf?: string): string {
 const pineTf = mapPineTimeframe(tf);
 if (!pineTf) return expr;
 return `request.security(syminfo.tickerid, "${pineTf}", ${expr}, gaps=barmerge.gaps_off, lookahead=barmerge.lookahead_off)`;
}

function buildBasePineIndicatorExpr(rule: IndicatorRule): string {
 const p = rule.params.period ?? 14;
 const src = mapPineSource(rule.params.appliedPrice);
 const shift = rule.params.shift ?? 1;
 const offset = shift > 0 ? `[${shift}]` : "";

 switch (rule.indicator) {
 case "EMA":
 return `ta.ema(${src}, ${p})${offset}`;
 case "SMA":
 return `ta.sma(${src}, ${p})${offset}`;
 case "LINEAR_REG":
 return `ta.linreg(${src}, ${p}, 0)${offset}`;
 case "RSI":
 return `ta.rsi(${src}, ${p})${offset}`;
 case "MACD": {
 const fast = rule.params.fastPeriod ?? 12;
 const slow = rule.params.slowPeriod ?? 26;
 const sig = rule.params.signalPeriod ?? 9;
 return `ta.macd(${src}, ${fast}, ${slow}, ${sig})[0]${offset}`;
 }
 case "BBANDS": {
 const dev = rule.params.deviation ?? 2.0;
 return `ta.bb(${src}, ${p}, ${dev})[0]${offset}`;
 }
 case "ADX":
 return `ta.dmi(${p}, ${p})[2]${offset}`;
 case "ATR":
 return `ta.atr(${p})${offset}`;
 case "PSAR": {
 const step = rule.params.step ?? 0.02;
 const max = rule.params.maximum ?? 0.2;
 return `ta.sar(${step}, ${step}, ${max})${offset}`;
 }
 case "ICHIMOKU":
 return `math.avg(ta.lowest(9), ta.highest(9))${offset}`;
 case "AO":
 return `ta.ao()${offset}`;
 case "STDDEV":
 return `ta.stdev(${src}, ${p})${offset}`;
 case "DEMARKER":
 return `(ta.sma(math.max(high - high[1], 0), ${p}) / math.max(ta.sma(math.max(high - high[1], 0), ${p}) + ta.sma(math.max(low[1] - low, 0), ${p}), 1e-10))${offset}`;
 case "STOCHASTIC": {
 const k = rule.params.kPeriod ?? p;
 const slow = rule.params.slowing ?? 3;
 return `ta.sma(ta.stoch(close, high, low, ${k}), ${slow})${offset}`;
 }
 case "OBV":
 return `ta.obv${offset}`;
 case "MFI":
 return `ta.mfi(hlc3, ${p})${offset}`;
 }
}

function buildPineIndicatorExpr(rule: IndicatorRule): string {
 const baseExpr = buildBasePineIndicatorExpr(rule);
 return wrapPineTimeframe(baseExpr, rule.params.timeframe);
}

function buildPineTargetExpr(target: ComparisonTarget, shift: number): string {
 const offset = shift > 0 ? `[${shift}]` : "";
 if (typeof target === "number") {
 return `${target}`;
 }

 const p = target.params?.period ?? 14;
 const src = mapPineSource(target.params?.appliedPrice);

 switch (target.source) {
 case "PRICE_CLOSE":
 return `close${offset}`;
 case "PRICE_OPEN":
 return `open${offset}`;
 case "PRICE_HIGH":
 return `high${offset}`;
 case "PRICE_LOW":
 return `low${offset}`;
 case "EMA":
 return `ta.ema(${src}, ${p})${offset}`;
 case "SMA":
 return `ta.sma(${src}, ${p})${offset}`;
 case "BBANDS_UPPER":
 return `ta.bb(${src}, ${p}, 2.0)[1]${offset}`;
 case "BBANDS_MIDDLE":
 return `ta.bb(${src}, ${p}, 2.0)[0]${offset}`;
 case "BBANDS_LOWER":
 return `ta.bb(${src}, ${p}, 2.0)[2]${offset}`;
 case "MACD_MAIN":
 return `ta.macd(${src}, 12, 26, 9)[0]${offset}`;
 case "MACD_SIGNAL":
 return `ta.macd(${src}, 12, 26, 9)[1]${offset}`;
 case "ICHIMOKU_TENKAN":
 return `math.avg(ta.lowest(9), ta.highest(9))${offset}`;
 case "ICHIMOKU_KIJUN":
 return `math.avg(ta.lowest(26), ta.highest(26))${offset}`;
 }
}

function compilePineGroup(rules: IndicatorRule[], combinator: "AND" | "OR"): string {
 if (!rules || rules.length === 0) {
 return "false";
 }

 const joiner = combinator === "OR" ? " or " : " and ";
 const parts = rules.map((rule) => {
 const shift = rule.params.shift ?? 1;
 const lhs = buildPineIndicatorExpr(rule);
 const rhs = buildPineTargetExpr(rule.compareTo, shift);

 switch (rule.operator) {
 case "GREATER_THAN":
 return `(${lhs} > ${rhs})`;
 case "LESS_THAN":
 return `(${lhs} < ${rhs})`;
 case "EQUALS":
 return `(${lhs} == ${rhs})`;
 case "CROSSES_ABOVE":
 return `ta.crossover(${lhs}, ${rhs})`;
 case "CROSSES_BELOW":
 return `ta.crossunder(${lhs}, ${rhs})`;
 }
 });

 return `(${parts.join(joiner)})`;
}

import type { AdvancedStrategyConfig } from "./compileMql5";

export interface CompilePineV6Options {
  riskAversionEnabled?: boolean;
  calibratedAdx?: {
    h4Threshold?: number;
    h1Threshold?: number;
  };
  advancedConfig?: AdvancedStrategyConfig;
}

export function compilePineV6(strategy: ParsedStrategy, options?: CompilePineV6Options): string {
 const entryLong = compilePineGroup(strategy.entryLong, strategy.logicCombinator);
 const entryShort = compilePineGroup(strategy.entryShort, strategy.logicCombinator);
 const exitLong = compilePineGroup(strategy.exitLong, strategy.logicCombinator);
 const exitShort = compilePineGroup(strategy.exitShort, strategy.logicCombinator);
 const riskAversionEnabled = options?.riskAversionEnabled !== false;
 const h4AdxCut = (options?.calibratedAdx?.h4Threshold ?? 35).toFixed(1);
 const h1AdxCut = (options?.calibratedAdx?.h1Threshold ?? 50).toFixed(1);
 const advEnabled = Boolean(options?.advancedConfig?.enabled);
 const pairsList = (options?.advancedConfig?.selectedPairs?.length
   ? options.advancedConfig.selectedPairs
   : [strategy.symbol]
 ).map((p) => p.replace(/[^A-Za-z0-9._-]/g, ""));
 const mtfEnabled = advEnabled && Boolean(options?.advancedConfig?.mtfFilterEnabled);
 const htfTf = mapPineTimeframe(options?.advancedConfig?.higherTimeframe) ?? "240";
 const extraInd = options?.advancedConfig?.extraIndicator || "RSI";
 const extraPeriod = Math.max(2, Math.min(200, Number(options?.advancedConfig?.extraIndicatorPeriod) || 14));
 const customVars = (options?.advancedConfig?.strategyVars || [])
   .map((v) => ({
     name: v.name.replace(/[^A-Za-z0-9_]/g, ""),
     value: v.value.replace(/[^A-Za-z0-9._-]/g, ""),
   }))
   .filter((v) => v.name.length > 0 && v.value.length > 0);
 const pineVarComments = customVars.length
   ? customVars.map((v) => `// VarNode: ${v.name} = ${v.value}`).join("\n")
   : "// VarNode: none";

 return `//@version=6
strategy("${strategy.name}", overlay=true, default_qty_type=strategy.fixed, default_qty_value=${strategy.risk.lotSize})

// Risk & Alert Settings (Generated by TradeaiWorkSpace)
tpPips = input.float(${strategy.risk.takeProfitPips}, "Take Profit (Pips)", minval=5, maxval=1000)
slPips = input.float(${strategy.risk.stopLossPips}, "Stop Loss (Pips)", minval=5, maxval=500)
riskAlertPct = input.float(${strategy.risk.riskAlertPct}, "Drawdown Alert Threshold (%)", minval=1, maxval=15)
riskAversionGuidance = input.bool(${riskAversionEnabled ? "true" : "false"}, "Enable TradeaiWorkSpace Risk Aversion Guidance")
// Calibrated volatility cutoffs (H4: ${h4AdxCut}, H1: ${h1AdxCut})

previousAdx() =>
    [plusDI, minusDI, adx] = ta.dmi(7, 7)
    adx[1]

guardH4 = request.security(syminfo.tickerid, "240", previousAdx(), lookahead=barmerge.lookahead_on)
guardH1 = request.security(syminfo.tickerid, "60", previousAdx(), lookahead=barmerge.lookahead_on)
guardOk = not riskAversionGuidance or (not na(guardH4) and not na(guardH1) and guardH4 > ${h4AdxCut} and guardH1 > ${h1AdxCut})
ticksPerPip = syminfo.pricescale == 1000 or syminfo.pricescale == 100000 ? 10 : 1

// Advanced Mode Metadata & Multi-Timeframe Filter (${advEnabled ? "ENABLED" : "OFF"} | Basket: ${pairsList.join(", ")})
${pineVarComments}
// Extra indicator: ${extraInd}(${extraPeriod})
htfClose = ${mtfEnabled ? `request.security(syminfo.tickerid, "${htfTf}", close, barmerge.gaps_off, barmerge.lookahead_off)` : "close"}
htfOpen  = ${mtfEnabled ? `request.security(syminfo.tickerid, "${htfTf}", open, barmerge.gaps_off, barmerge.lookahead_off)` : "open"}
mtfBullOk = ${mtfEnabled ? "htfClose >= htfOpen" : "true"}
mtfBearOk = ${mtfEnabled ? "htfClose <= htfOpen" : "true"}

// Strategy Conditions
entryLongCond = ${entryLong}
entryShortCond = ${entryShort}
exitLongCond = ${exitLong}
exitShortCond = ${exitShort}

// Execution Logic
if exitLongCond
    strategy.close("Long")

if exitShortCond
    strategy.close("Short")

if guardOk and entryLongCond and mtfBullOk and strategy.position_size == 0
    strategy.entry("Long", strategy.long)
    strategy.exit("Exit Long", "Long", profit=tpPips * ticksPerPip, loss=slPips * ticksPerPip)

if guardOk and entryShortCond and mtfBearOk and strategy.position_size == 0
    strategy.entry("Short", strategy.short)
    strategy.exit("Exit Short", "Short", profit=tpPips * ticksPerPip, loss=slPips * ticksPerPip)

// Alert-Only Drawdown Notification (Never auto-closes positions)
balance = strategy.initial_capital + strategy.netprofit
drawdownPct = balance > 0 ? ((balance - strategy.equity) / balance) * 100 : 0
if drawdownPct >= riskAlertPct
    alert("TradeaiWorkSpace Warning: Drawdown reached " + str.tostring(drawdownPct, "#.##") + "%", alert.freq_once_per_bar_close)
`;
}