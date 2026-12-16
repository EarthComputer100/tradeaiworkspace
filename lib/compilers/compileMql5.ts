import {
 ParsedStrategy,
 IndicatorRule,
 AppliedPrice,
 Timeframe,
 ComparisonTarget,
} from "@/types/strategy";

function mapMql5Timeframe(tf: Timeframe): string {
 const map: Record<Timeframe, string> = {
 M1: "PERIOD_M1",
 M5: "PERIOD_M5",
 M15: "PERIOD_M15",
 M30: "PERIOD_M30",
 H1: "PERIOD_H1",
 H4: "PERIOD_H4",
 D1: "PERIOD_D1",
 W1: "PERIOD_W1",
 };
 return map[tf] || "PERIOD_H1";
}

function mapMql5Price(price: AppliedPrice = "CLOSE"): string {
 const map: Record<AppliedPrice, string> = {
 CLOSE: "PRICE_CLOSE",
 OPEN: "PRICE_OPEN",
 HIGH: "PRICE_HIGH",
 LOW: "PRICE_LOW",
 MEDIAN: "PRICE_MEDIAN",
 TYPICAL: "PRICE_TYPICAL",
 };
 return map[price] || "PRICE_CLOSE";
}

function buildIndicatorHandle(rule: IndicatorRule, varPrefix: string): {
 handleDecl: string;
 handleInit: string;
 valueExpr: (shiftOffset: number) => string;
} {
 const { indicator, params } = rule;
 const period = params.period ?? 14;
 const tf = params.timeframe ? mapMql5Timeframe(params.timeframe) : "InpTimeframe";
 const price = mapMql5Price(params.appliedPrice);
 const handleVar = `h_${varPrefix}`;

 switch (indicator) {
 case "EMA":
 return {
 handleDecl: `int ${handleVar} = INVALID_HANDLE;`,
 handleInit: `${handleVar} = iMA(_Symbol, ${tf}, ${period}, 0, MODE_EMA, ${price});`,
 valueExpr: (s) => `GetBufferValue(${handleVar}, 0, ${s})`,
 };
 case "SMA":
 case "LINEAR_REG":
 return {
 handleDecl: `int ${handleVar} = INVALID_HANDLE;`,
 handleInit: `${handleVar} = iMA(_Symbol, ${tf}, ${period}, 0, MODE_SMA, ${price});`,
 valueExpr: (s) => `GetBufferValue(${handleVar}, 0, ${s})`,
 };
 case "RSI":
 return {
 handleDecl: `int ${handleVar} = INVALID_HANDLE;`,
 handleInit: `${handleVar} = iRSI(_Symbol, ${tf}, ${period}, ${price});`,
 valueExpr: (s) => `GetBufferValue(${handleVar}, 0, ${s})`,
 };
 case "MACD": {
 const fast = params.fastPeriod ?? 12;
 const slow = params.slowPeriod ?? 26;
 const sig = params.signalPeriod ?? 9;
 return {
 handleDecl: `int ${handleVar} = INVALID_HANDLE;`,
 handleInit: `${handleVar} = iMACD(_Symbol, ${tf}, ${fast}, ${slow}, ${sig}, ${price});`,
 valueExpr: (s) => `GetBufferValue(${handleVar}, 0, ${s})`,
 };
 }
 case "BBANDS": {
 const dev = params.deviation ?? 2.0;
 return {
 handleDecl: `int ${handleVar} = INVALID_HANDLE;`,
 handleInit: `${handleVar} = iBands(_Symbol, ${tf}, ${period}, 0, ${dev}, ${price});`,
 valueExpr: (s) => `GetBufferValue(${handleVar}, 0, ${s})`,
 };
 }
 case "ADX":
 return {
 handleDecl: `int ${handleVar} = INVALID_HANDLE;`,
 handleInit: `${handleVar} = iADX(_Symbol, ${tf}, ${period});`,
 valueExpr: (s) => `GetBufferValue(${handleVar}, 0, ${s})`,
 };
 case "ATR":
 return {
 handleDecl: `int ${handleVar} = INVALID_HANDLE;`,
 handleInit: `${handleVar} = iATR(_Symbol, ${tf}, ${period});`,
 valueExpr: (s) => `GetBufferValue(${handleVar}, 0, ${s})`,
 };
 case "PSAR": {
 const step = params.step ?? 0.02;
 const max = params.maximum ?? 0.2;
 return {
 handleDecl: `int ${handleVar} = INVALID_HANDLE;`,
 handleInit: `${handleVar} = iSAR(_Symbol, ${tf}, ${step}, ${max});`,
 valueExpr: (s) => `GetBufferValue(${handleVar}, 0, ${s})`,
 };
 }
 case "ICHIMOKU":
 return {
 handleDecl: `int ${handleVar} = INVALID_HANDLE;`,
 handleInit: ` = iIchimoku(_Symbol, ${tf}, 9, 26, 52);`,
 valueExpr: (s) => `GetBufferValue(${handleVar}, 0, ${s})`,
 };
 case "AO":
 return {
 handleDecl: `int ${handleVar} = INVALID_HANDLE;`,
 handleInit: ` = iAO(_Symbol, InpTimeframe);`,
 valueExpr: (s) => `GetBufferValue(${handleVar}, 0, ${s})`,
 };
 case "STDDEV":
 return {
 handleDecl: `int ${handleVar} = INVALID_HANDLE;`,
 handleInit: ` = iStdDev(_Symbol, ${tf}, ${period}, 0, MODE_SMA, ${price});`,
 valueExpr: (s) => `GetBufferValue(${handleVar}, 0, ${s})`,
 };
 case "DEMARKER":
 return {
 handleDecl: `int ${handleVar} = INVALID_HANDLE;`,
 handleInit: ` = iDeMarker(_Symbol, ${tf}, ${period});`,
 valueExpr: (s) => `GetBufferValue(${handleVar}, 0, ${s})`,
 };
 case "STOCHASTIC": {
 const k = params.kPeriod ?? period ?? 14;
 const d = params.dPeriod ?? 3;
 const slow = params.slowing ?? 3;
 return {
 handleDecl: `int ${handleVar} = INVALID_HANDLE;`,
 handleInit: ` = iStochastic(_Symbol, ${tf}, ${k}, ${d}, ${slow}, MODE_SMA, STO_LOWHIGH);`,
 valueExpr: (s) => `GetBufferValue(${handleVar}, 0, ${s})`,
 };
 }
 case "OBV":
 return {
 handleDecl: `int ${handleVar} = INVALID_HANDLE;`,
 handleInit: ` = iOBV(_Symbol, ${tf}, VOLUME_TICK);`,
 valueExpr: (s) => `GetBufferValue(${handleVar}, 0, ${s})`,
 };
 case "MFI":
 return {
 handleDecl: `int ${handleVar} = INVALID_HANDLE;`,
 handleInit: ` = iMFI(_Symbol, ${tf}, ${period}, VOLUME_TICK);`,
 valueExpr: (s) => `GetBufferValue(${handleVar}, 0, ${s})`,
 };
 }
}

function buildRightHandExpr(
 target: ComparisonTarget,
 shift: number,
 extraDecls: string[],
 extraInits: string[],
 uid: string
): string {
 if (typeof target === "number") {
 return `${target}`;
 }

 const p = target.params?.period ?? 14;
 const price = mapMql5Price(target.params?.appliedPrice);
 const hVar = `h_rhs_${uid}`;

 switch (target.source) {
 case "PRICE_CLOSE":
 return `iClose(_Symbol, InpTimeframe, ${shift})`;
 case "PRICE_OPEN":
 return `iOpen(_Symbol, InpTimeframe, ${shift})`;
 case "PRICE_HIGH":
 return `iHigh(_Symbol, InpTimeframe, ${shift})`;
 case "PRICE_LOW":
 return `iLow(_Symbol, InpTimeframe, ${shift})`;
 case "EMA":
 extraDecls.push(`int ${hVar} = INVALID_HANDLE;`);
 extraInits.push(`${hVar} = iMA(_Symbol, InpTimeframe, ${p}, 0, MODE_EMA, ${price});`);
 return `GetBufferValue(${hVar}, 0, ${shift})`;
 case "SMA":
 extraDecls.push(`int ${hVar} = INVALID_HANDLE;`);
 extraInits.push(`${hVar} = iMA(_Symbol, InpTimeframe, ${p}, 0, MODE_SMA, ${price});`);
 return `GetBufferValue(${hVar}, 0, ${shift})`;
 case "BBANDS_UPPER":
 extraDecls.push(`int ${hVar} = INVALID_HANDLE;`);
 extraInits.push(`${hVar} = iBands(_Symbol, InpTimeframe, ${p}, 0, 2.0, ${price});`);
 return `GetBufferValue(${hVar}, 1, ${shift})`;
 case "BBANDS_MIDDLE":
 extraDecls.push(`int ${hVar} = INVALID_HANDLE;`);
 extraInits.push(`${hVar} = iBands(_Symbol, InpTimeframe, ${p}, 0, 2.0, ${price});`);
 return `GetBufferValue(${hVar}, 0, ${shift})`;
 case "BBANDS_LOWER":
 extraDecls.push(`int ${hVar} = INVALID_HANDLE;`);
 extraInits.push(`${hVar} = iBands(_Symbol, InpTimeframe, ${p}, 0, 2.0, ${price});`);
 return `GetBufferValue(${hVar}, 2, ${shift})`;
 case "MACD_MAIN":
 extraDecls.push(`int ${hVar} = INVALID_HANDLE;`);
 extraInits.push(`${hVar} = iMACD(_Symbol, InpTimeframe, 12, 26, 9, ${price});`);
 return `GetBufferValue(${hVar}, 0, ${shift})`;
 case "MACD_SIGNAL":
 extraDecls.push(`int ${hVar} = INVALID_HANDLE;`);
 extraInits.push(`${hVar} = iMACD(_Symbol, InpTimeframe, 12, 26, 9, ${price});`);
 return `GetBufferValue(${hVar}, 1, ${shift})`;
 case "ICHIMOKU_TENKAN":
 extraDecls.push(`int ${hVar} = INVALID_HANDLE;`);
 extraInits.push(`${hVar} = iIchimoku(_Symbol, InpTimeframe, 9, 26, 52);`);
 return `GetBufferValue(${hVar}, 0, ${shift})`;
 case "ICHIMOKU_KIJUN":
 extraDecls.push(`int ${hVar} = INVALID_HANDLE;`);
 extraInits.push(`${hVar} = iIchimoku(_Symbol, InpTimeframe, 9, 26, 52);`);
 return `GetBufferValue(${hVar}, 1, ${shift})`;
 }
}

function compileRuleGroup(
 rules: IndicatorRule[],
 combinator: "AND" | "OR",
 groupName: string,
 decls: string[],
 inits: string[]
): string {
 if (!rules || rules.length === 0) {
 return "false";
 }

 const joiner = combinator === "OR" ? " || " : " && ";
 const clauses = rules.map((rule, idx) => {
 const uid = `${groupName}_${idx}`;
 const shift = rule.params.shift ?? 1;
 const lhs = buildIndicatorHandle(rule, uid);
 decls.push(lhs.handleDecl);
 inits.push(lhs.handleInit);

 const rhsCurr = buildRightHandExpr(rule.compareTo, shift, decls, inits, `${uid}_c`);
 const rhsPrev = buildRightHandExpr(rule.compareTo, shift + 1, decls, inits, `${uid}_p`);

 switch (rule.operator) {
 case "GREATER_THAN":
 return `(${lhs.valueExpr(shift)} > ${rhsCurr})`;
 case "LESS_THAN":
 return `(${lhs.valueExpr(shift)} < ${rhsCurr})`;
 case "EQUALS":
 return `(MathAbs(${lhs.valueExpr(shift)} - ${rhsCurr}) < _Point)`;
 case "CROSSES_ABOVE":
 return `(${lhs.valueExpr(shift + 1)} <= ${rhsPrev} && ${lhs.valueExpr(shift)} > ${rhsCurr})`;
 case "CROSSES_BELOW":
 return `(${lhs.valueExpr(shift + 1)} >= ${rhsPrev} && ${lhs.valueExpr(shift)} < ${rhsCurr})`;
 }
 });

 return `(${clauses.join(joiner)})`;
}

export interface AdvancedStrategyConfig {
  enabled?: boolean;
  selectedPairs?: string[];
  mtfFilterEnabled?: boolean;
  higherTimeframe?: string;
  extraIndicator?: "RSI" | "ADX" | "ATR";
  extraIndicatorPeriod?: number;
  strategyVars?: Array<{ id?: string; name: string; value: string }>;
}

export interface CompileMql5Options {
  riskAversionEnabled?: boolean;
  calibratedAdx?: {
    h4Threshold?: number;
    h1Threshold?: number;
  };
  advancedConfig?: AdvancedStrategyConfig;
}

export function compileMql5(strategy: ParsedStrategy, options?: CompileMql5Options): string {
 const decls: string[] = [];
 const inits: string[] = [];

 const entryLongExpr = compileRuleGroup(
 strategy.entryLong,
 strategy.logicCombinator,
 "el",
 decls,
 inits
 );
 const entryShortExpr = compileRuleGroup(
 strategy.entryShort,
 strategy.logicCombinator,
 "es",
 decls,
 inits
 );
 const exitLongExpr = compileRuleGroup(
 strategy.exitLong,
 strategy.logicCombinator,
 "xl",
 decls,
 inits
 );
 const exitShortExpr = compileRuleGroup(
 strategy.exitShort,
 strategy.logicCombinator,
 "xs",
 decls,
 inits
 );

 const uniqueDecls = Array.from(new Set(decls)).join("\n");
 const uniqueInits = Array.from(new Set(inits)).join("\n ");
 const tfConst = mapMql5Timeframe(strategy.timeframe);
 const riskAversionEnabled = options?.riskAversionEnabled !== false;
 const h4AdxCut = (options?.calibratedAdx?.h4Threshold ?? 35).toFixed(1);
 const h1AdxCut = (options?.calibratedAdx?.h1Threshold ?? 50).toFixed(1);
 const advEnabled = Boolean(options?.advancedConfig?.enabled);
 const pairsList = (options?.advancedConfig?.selectedPairs?.length
   ? options.advancedConfig.selectedPairs
   : [strategy.symbol]
 ).map((p) => p.replace(/[^A-Za-z0-9._-]/g, ""));
 const mtfEnabled = advEnabled && Boolean(options?.advancedConfig?.mtfFilterEnabled);
 const allowedTfs: Timeframe[] = ["M1", "M5", "M15", "M30", "H1", "H4", "D1", "W1"];
 const rawHtf = options?.advancedConfig?.higherTimeframe || "H4";
 const htfLabel: Timeframe = allowedTfs.includes(rawHtf as Timeframe) ? (rawHtf as Timeframe) : "H4";
 const htfConst = mapMql5Timeframe(htfLabel);
 const extraInd = options?.advancedConfig?.extraIndicator || "RSI";
 const extraPeriod = Math.max(2, Math.min(200, Number(options?.advancedConfig?.extraIndicatorPeriod) || 14));
 const customVars = (options?.advancedConfig?.strategyVars || [])
   .map((v) => ({
     name: v.name.replace(/[^A-Za-z0-9_]/g, ""),
     value: v.value.replace(/[^A-Za-z0-9._-]/g, ""),
   }))
   .filter((v) => v.name.length > 0 && v.value.length > 0);
 const varBlock = customVars.length
   ? customVars.map((v) => `// VarNode: ${v.name} = ${v.value}`).join("\n")
   : "// VarNode: none";

 return `//+------------------------------------------------------------------+
//| ${strategy.name}.mq5 |
//| Generated by TradeaiWorkSpace MQL5 Engine |
//+------------------------------------------------------------------+
#property copyright "TradeaiWorkSpace"
#property version "1.00"
#property strict

#include <Trade\\Trade.mqh>

input ENUM_TIMEFRAMES InpTimeframe = ${tfConst};
input double InpLotSize = ${strategy.risk.lotSize};
input int InpStopLossPips = ${strategy.risk.stopLossPips};
input int InpTakeProfitPips = ${strategy.risk.takeProfitPips};
input int InpMaxSpreadPips = ${strategy.risk.maxSpreadPips};
input ulong InpMagicNumber = ${strategy.magicNumber};
// Alert-only drawdown threshold (1% - 15%). Sends warning only; never auto-closes positions.
input double InpRiskAlertPct = ${strategy.risk.riskAlertPct};
input bool InpNotifyPopup = ${strategy.risk.notifyPopup !== false};
input bool InpNotifyPush = ${strategy.risk.notifyPush ? "true" : "false"};
input bool InpNotifyEmail = ${strategy.risk.notifyEmail ? "true" : "false"};
// Optional TradeaiWorkSpace Risk Aversion Guidance (ON/OFF) & adaptive volatility calibration
input bool InpRiskAversionGuidance = ${riskAversionEnabled ? "true" : "false"};
// Calibrated volatility cutoffs (H4: ${h4AdxCut}, H1: ${h1AdxCut})
// Advanced Mode: ${advEnabled ? "ENABLED" : "OFF"} | Basket: ${pairsList.join(", ")} | MTF (${htfLabel}): ${mtfEnabled ? "ON" : "OFF"} | Filter: ${extraInd}(${extraPeriod})
${varBlock}

CTrade trade;
datetime lastBarTime = 0;
bool riskAlertSent = false;
int guardH4 = INVALID_HANDLE, guardH1 = INVALID_HANDLE;

bool PassesRiskGuard()
{
 if(!InpRiskAversionGuidance) return true;
 double h4[1], h1[1];
 if(CopyBuffer(guardH4, 0, 1, 1, h4) != 1 || CopyBuffer(guardH1, 0, 1, 1, h1) != 1) return false;
 return MathIsValidNumber(h4[0]) && MathIsValidNumber(h1[0])
     && h4[0] <= 100 && h1[0] <= 100
     && h4[0] > ${h4AdxCut} && h1[0] > ${h1AdxCut};
}

void OnDeinit(const int reason)
{
 if(guardH4 != INVALID_HANDLE) IndicatorRelease(guardH4);
 if(guardH1 != INVALID_HANDLE) IndicatorRelease(guardH1);
}

${uniqueDecls}

//+------------------------------------------------------------------+
//| Helper: Read indicator buffer safely |
//+------------------------------------------------------------------+
double GetBufferValue(int handle, int bufferIndex, int shift)
{
 if(handle == INVALID_HANDLE) return 0.0;
 double buf[];
 ArraySetAsSeries(buf, true);
 if(CopyBuffer(handle, bufferIndex, shift, 1, buf) <= 0) return 0.0;
 return buf[0];
}

//+------------------------------------------------------------------+
//| Expert initialization function |
//+------------------------------------------------------------------+
int OnInit()
{
 if(InpStopLossPips < 5 || InpStopLossPips > 500 || InpTakeProfitPips < 5 || InpTakeProfitPips > 1000 ||
    InpRiskAlertPct < 1 || InpRiskAlertPct > 15 || (!InpNotifyPopup && !InpNotifyPush && !InpNotifyEmail))
    return INIT_PARAMETERS_INCORRECT;
 if(InpRiskAversionGuidance)
 {
   guardH4 = iADXWilder(_Symbol, PERIOD_H4, 7);
   guardH1 = iADXWilder(_Symbol, PERIOD_H1, 7);
   if(guardH4 == INVALID_HANDLE || guardH1 == INVALID_HANDLE) return INIT_FAILED;
 }
 trade.SetExpertMagicNumber(InpMagicNumber);
 ${uniqueInits || "// No indicator handles required"}
 return(INIT_SUCCEEDED);
}

//+------------------------------------------------------------------+
//| Check user-configured drawdown warning threshold (Alert-Only) |
//+------------------------------------------------------------------+
void CheckRiskWarning()
{
 double balance = AccountInfoDouble(ACCOUNT_BALANCE);
 double equity = AccountInfoDouble(ACCOUNT_EQUITY);
 if(balance <= 0.0) return;

 double drawdownPct = ((balance - equity) / balance) * 100.0;
 if(drawdownPct >= InpRiskAlertPct && !riskAlertSent)
 {
 string msg = StringFormat(
 "[TradeaiWorkSpace Alert] %s drawdown reached %.2f%% (Threshold: %.2f%%). Positions remain open for your review.",
 _Symbol, drawdownPct, InpRiskAlertPct
 );
 if(InpNotifyPopup) Alert(msg);
 if(InpNotifyPush) SendNotification(msg);
 if(InpNotifyEmail) SendMail("TradeaiWorkSpace Risk Alert: " + _Symbol, msg);
 riskAlertSent = true;
 }
 else if(drawdownPct < InpRiskAlertPct * 0.8)
 {
 riskAlertSent = false;
 }
}

//+------------------------------------------------------------------+
//| Close open positions by direction for this EA Magic Number |
//+------------------------------------------------------------------+
void ClosePositionsByType(ENUM_POSITION_TYPE posType)
{
 for(int i = PositionsTotal() - 1; i >= 0; i--)
 {
 ulong ticket = PositionGetTicket(i);
 if(PositionSelectByTicket(ticket))
 {
 if(PositionGetString(POSITION_SYMBOL) == _Symbol &&
 PositionGetInteger(POSITION_MAGIC) == (long)InpMagicNumber &&
 (ENUM_POSITION_TYPE)PositionGetInteger(POSITION_TYPE) == posType)
 {
 trade.PositionClose(ticket);
 }
 }
 }
}

//+------------------------------------------------------------------+
//| Count open positions for this EA Magic Number |
//+------------------------------------------------------------------+
int CountOpenPositions()
{
 int count = 0;
 for(int i = PositionsTotal() - 1; i >= 0; i--)
 {
 ulong ticket = PositionGetTicket(i);
 if(PositionSelectByTicket(ticket))
 {
 if(PositionGetString(POSITION_SYMBOL) == _Symbol &&
 PositionGetInteger(POSITION_MAGIC) == (long)InpMagicNumber)
 {
 count++;
 }
 }
 }
 return count;
}

//+------------------------------------------------------------------+
//| Expert tick function |
//+------------------------------------------------------------------+
void OnTick()
{
 CheckRiskWarning();

 datetime currentBarTime = iTime(_Symbol, InpTimeframe, 0);
 if(currentBarTime == lastBarTime) return;
 lastBarTime = currentBarTime;

 double pipSize = (_Digits == 3 || _Digits == 5) ? _Point * 10.0 : _Point;
 double ask = SymbolInfoDouble(_Symbol, SYMBOL_ASK);
 double bid = SymbolInfoDouble(_Symbol, SYMBOL_BID);
 double spreadPips = (ask - bid) / pipSize;

 // Evaluate Exit Rules on closed bar
 if(${exitLongExpr}) ClosePositionsByType(POSITION_TYPE_BUY);
 if(${exitShortExpr}) ClosePositionsByType(POSITION_TYPE_SELL);

 if(!PassesRiskGuard()) return;
 if(spreadPips > InpMaxSpreadPips) return;
 if(CountOpenPositions() > 0) return;

 // Evaluate Entry Rules on closed bar
 bool mtfLongOk = ${!mtfEnabled} || (iClose(_Symbol, ${htfConst}, 1) >= iOpen(_Symbol, ${htfConst}, 1));
 bool mtfShortOk = ${!mtfEnabled} || (iClose(_Symbol, ${htfConst}, 1) <= iOpen(_Symbol, ${htfConst}, 1));

 // Evaluate Entry Rules on closed bar
 if(${entryLongExpr} && mtfLongOk)
 {
 double sl = (InpStopLossPips > 0) ? NormalizeDouble(ask - InpStopLossPips * pipSize, _Digits) : 0.0;
 double tp = (InpTakeProfitPips > 0) ? NormalizeDouble(ask + InpTakeProfitPips * pipSize, _Digits) : 0.0;
 trade.Buy(InpLotSize, _Symbol, ask, sl, tp, "${strategy.name}");
 }
 else if(${entryShortExpr} && mtfShortOk)
 {
 double sl = (InpStopLossPips > 0) ? NormalizeDouble(bid + InpStopLossPips * pipSize, _Digits) : 0.0;
 double tp = (InpTakeProfitPips > 0) ? NormalizeDouble(bid - InpTakeProfitPips * pipSize, _Digits) : 0.0;
 trade.Sell(InpLotSize, _Symbol, bid, sl, tp, "${strategy.name}");
 }
}
//+------------------------------------------------------------------+
`;
}