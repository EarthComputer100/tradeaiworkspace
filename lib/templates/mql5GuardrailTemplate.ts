export interface Mql5TemplateConfig {
  symbol?: string;             // Defaults to "XAUUSD"
  riskPercent?: number;        // Bounded 0.5 - 2.0
  drawdownAlertPct?: number;   // Bounded 1.0 - 15.0
  circuitBreakerAlert?: boolean;
  rsiPeriod?: number;          // Defaults to 7
  adxPeriod?: number;          // Defaults to 7
  adxH4Min?: number;           // Defaults to 35.0
  adxH1Min?: number;           // Defaults to 50.0
  normLookback?: number;       // Defaults to 50
  maxSigmaBand?: number;       // Defaults to 2.0
  atrPeriod?: number;          // Defaults to 14
  atrSlMult?: number;          // Defaults to 1.5
  atrTpMult?: number;          // Defaults to 3.0
  preTpBufferMult?: number;    // Defaults to 0.75
  preTpResetMult?: number;     // Defaults to 1.5
  magicNumber?: number;        // Defaults to 202612
}

export const MQL5_GUARDRAIL_TEMPLATE = `//+------------------------------------------------------------------+
//|                            TradeaiXauusdMtfGuardrailAlerts.mq5   |
//|         TradeaiWorkSpace - XAUUSD 1D/4H/1H Filter + Guardrails   |
//+------------------------------------------------------------------+
#property copyright "TradeaiWorkSpace"
#property version   "1.20"
#property strict

#include <Trade\\Trade.mqh>
CTrade trade;

//--- Guardrail & Routing Inputs (Non-Custodial: Never Auto-Closes Positions)
input string          InpSymbol              = "XAUUSD";    // Target symbol
input double          InpRiskPercent         = 1.0;         // Risk per trade (% equity: 0.5 - 2.0)
input double          InpDrawdownAlertPct    = 5.0;         // Drawdown alert threshold (%: 1.0 - 15.0)
input bool            InpCircuitBreakerAlert = true;        // Pause new entries + alert on DD threshold
input string          InpVpsRoutingMode      = "demo_default"; // "demo_default" | "live_consented"

//--- 1D / 4H / 1H Trend, Momentum & Normal-Distribution Inputs
input int             InpRsiPeriod           = 7;           // RSI(7) period across D1, H4, H1
input int             InpAdxPeriod           = 7;           // volatility filter period across H4 & H1
input double          InpAdxH4Min            = 35.0;        // 4H volatility filter minimum threshold
input double          InpAdxH1Min            = 50.0;        // 1H volatility filter minimum threshold
input int             InpNormLookback        = 50;          // Rolling normal-distribution lookback (bars)
input double          InpMaxSigmaBand        = 2.0;         // Normal-distribution sigma threshold (+/-)

//--- ATR Stop Loss, Take Profit & Pre-TP Proximity Alert Inputs
input ENUM_TIMEFRAMES InpAtrTimeframe        = PERIOD_H1;   // ATR timeframe for SL, TP & pre-TP buffer
input int             InpAtrPeriod           = 14;          // ATR period
input double          InpAtrSlMult           = 1.5;         // Stop Loss distance (ATR multiplier)
input double          InpAtrTpMult           = 3.0;         // Take Profit distance (ATR multiplier)
input double          InpPreTpBufferMult     = 0.75;        // Pre-TP alert buffer (ATR multiplier)
input double          InpPreTpResetMult      = 1.50;        // Hysteresis reset distance from TP (ATR multiplier)

input ulong           InpMagicNumber         = 202612;      // Magic number

//--- Indicator Handles
int hRsiD1 = INVALID_HANDLE;
int hRsiH4 = INVALID_HANDLE;
int hRsiH1 = INVALID_HANDLE;
int hAdxH4 = INVALID_HANDLE;
int hAdxH1 = INVALID_HANDLE;
int hAoH4  = INVALID_HANDLE;
int hAoH1  = INVALID_HANDLE;
int hAtr   = INVALID_HANDLE;

//--- State Tracking
double   gPeakEquity      = 0.0;
datetime gLastDdAlertTime = 0;
bool     gPreTpAlertSent  = false;
ulong    gTrackedTicket   = 0;

double ClampRisk(double r) { return MathMin(2.0, MathMax(0.5, r)); }
double ClampDd(double d)   { return MathMin(15.0, MathMax(1.0, d)); }

//+------------------------------------------------------------------+
//| Rolling Normal Distribution Z-Score on Close Prices              |
//+------------------------------------------------------------------+
bool GetRollingZScore(const string sym, ENUM_TIMEFRAMES tf, int lookback, int shift, double &outZ)
{
   int n = MathMax(10, lookback);
   double closes[];
   ArraySetAsSeries(closes, true);
   if(CopyClose(sym, tf, shift, n, closes) < n)
      return(false);

   double sum = 0.0;
   for(int i = 0; i < n; i++)
      sum += closes[i];
   double mean = sum / n;

   double sqDiffSum = 0.0;
   for(int i = 0; i < n; i++)
   {
      double diff = closes[i] - mean;
      sqDiffSum += diff * diff;
   }
   double stdDev = MathSqrt(sqDiffSum / n);
   if(stdDev <= 0.0)
      return(false);

   outZ = (closes[0] - mean) / stdDev;
   return(true);
}

//+------------------------------------------------------------------+
//| Expert initialization function                                   |
//+------------------------------------------------------------------+
int OnInit()
{
   if(InpRiskPercent < 0.5 || InpRiskPercent > 2.0)
   {
      Print("Error: InpRiskPercent must be between 0.5% and 2.0%.");
      return(INIT_PARAMETERS_INCORRECT);
   }
   if(InpDrawdownAlertPct < 1.0 || InpDrawdownAlertPct > 15.0)
   {
      Print("Error: InpDrawdownAlertPct must be between 1.0% and 15.0%.");
      return(INIT_PARAMETERS_INCORRECT);
   }

   hRsiD1 = iRSI(InpSymbol, PERIOD_D1, InpRsiPeriod, PRICE_CLOSE);
   hRsiH4 = iRSI(InpSymbol, PERIOD_H4, InpRsiPeriod, PRICE_CLOSE);
   hRsiH1 = iRSI(InpSymbol, PERIOD_H1, InpRsiPeriod, PRICE_CLOSE);
   hAdxH4 = iADX(InpSymbol, PERIOD_H4, InpAdxPeriod);
   hAdxH1 = iADX(InpSymbol, PERIOD_H1, InpAdxPeriod);
   hAoH4  = iAO(InpSymbol, PERIOD_H4);
   hAoH1  = iAO(InpSymbol, PERIOD_H1);
   hAtr   = iATR(InpSymbol, InpAtrTimeframe, InpAtrPeriod);

   if(hRsiD1 == INVALID_HANDLE || hRsiH4 == INVALID_HANDLE || hRsiH1 == INVALID_HANDLE ||
      hAdxH4 == INVALID_HANDLE || hAdxH1 == INVALID_HANDLE ||
      hAoH4  == INVALID_HANDLE || hAoH1  == INVALID_HANDLE || hAtr == INVALID_HANDLE)
   {
      Print("Error creating XAUUSD MTF indicator handles.");
      return(INIT_FAILED);
   }

   gPeakEquity = AccountInfoDouble(ACCOUNT_EQUITY);
   trade.SetExpertMagicNumber(InpMagicNumber);
   return(INIT_SUCCEEDED);
}

//+------------------------------------------------------------------+
//| Expert deinitialization function                                 |
//+------------------------------------------------------------------+
void OnDeinit(const int reason)
{
   if(hRsiD1 != INVALID_HANDLE) IndicatorRelease(hRsiD1);
   if(hRsiH4 != INVALID_HANDLE) IndicatorRelease(hRsiH4);
   if(hRsiH1 != INVALID_HANDLE) IndicatorRelease(hRsiH1);
   if(hAdxH4 != INVALID_HANDLE) IndicatorRelease(hAdxH4);
   if(hAdxH1 != INVALID_HANDLE) IndicatorRelease(hAdxH1);
   if(hAoH4  != INVALID_HANDLE) IndicatorRelease(hAoH4);
   if(hAoH1  != INVALID_HANDLE) IndicatorRelease(hAoH1);
   if(hAtr   != INVALID_HANDLE) IndicatorRelease(hAtr);
}

//+------------------------------------------------------------------+
//| Get Latest ATR Value in Price Units                              |
//+------------------------------------------------------------------+
double GetCurrentAtr()
{
   double atrBuf[];
   ArraySetAsSeries(atrBuf, true);
   if(CopyBuffer(hAtr, 0, 1, 1, atrBuf) < 1)
      return(0.0);
   return(atrBuf[0]);
}

//+------------------------------------------------------------------+
//| Drawdown Alert + Entry Pause Only (Never Auto-Closes Positions)  |
//+------------------------------------------------------------------+
bool IsCircuitBreakerBlockingEntries()
{
   double equity = AccountInfoDouble(ACCOUNT_EQUITY);
   if(equity > gPeakEquity)
      gPeakEquity = equity;

   if(!InpCircuitBreakerAlert || gPeakEquity <= 0.0)
      return(false);

   double threshold = ClampDd(InpDrawdownAlertPct);
   double ddPct = ((gPeakEquity - equity) / gPeakEquity) * 100.0;
   if(ddPct >= threshold)
   {
      if(TimeCurrent() - gLastDdAlertTime > 3600)
      {
         gLastDdAlertTime = TimeCurrent();
         string msg = StringFormat(
            "[TradeaiWorkSpace Alert] %s equity drawdown is %.2f%% (threshold: %.2f%%). New entries paused. Open positions are NOT auto-closed.",
            InpSymbol, ddPct, threshold
         );
         Alert(msg);
         SendNotification(msg);
      }
      return(true);
   }
   return(false);
}

//+------------------------------------------------------------------+
//| Calculate Lot Size Capped to Workspace Risk %                    |
//+------------------------------------------------------------------+
double CalculateLotSizeFromPriceDistance(double slDistancePrice)
{
   if(slDistancePrice <= 0.0) return(0.0);

   double safeRiskPct = ClampRisk(InpRiskPercent);
   double equity      = AccountInfoDouble(ACCOUNT_EQUITY);
   double riskAmount  = equity * (safeRiskPct / 100.0);

   double tickValue = SymbolInfoDouble(InpSymbol, SYMBOL_TRADE_TICK_VALUE);
   double tickSize  = SymbolInfoDouble(InpSymbol, SYMBOL_TRADE_TICK_SIZE);

   if(tickValue <= 0.0 || tickSize <= 0.0)
      return(0.0);

   double moneyPerLotForSL = (slDistancePrice / tickSize) * tickValue;
   if(moneyPerLotForSL <= 0.0) return(0.0);

   double rawLots = riskAmount / moneyPerLotForSL;
   double step    = SymbolInfoDouble(InpSymbol, SYMBOL_VOLUME_STEP);
   double minLot  = SymbolInfoDouble(InpSymbol, SYMBOL_VOLUME_MIN);
   double maxLot  = SymbolInfoDouble(InpSymbol, SYMBOL_VOLUME_MAX);

   double lots = MathFloor(rawLots / step) * step;
   lots = MathMax(minLot, MathMin(maxLot, lots));
   return(NormalizeDouble(lots, 2));
}

//+------------------------------------------------------------------+
//| Pre-TP Proximity Alert with Deduplication & Hysteresis Reset     |
//+------------------------------------------------------------------+
void CheckPreTpProximityAlert(double atrValue)
{
   if(atrValue <= 0.0) return;

   if(!PositionSelect(InpSymbol))
   {
      gPreTpAlertSent = false;
      gTrackedTicket  = 0;
      return;
   }

   ulong ticket = (ulong)PositionGetInteger(POSITION_TICKET);
   if(ticket != gTrackedTicket)
   {
      gTrackedTicket  = ticket;
      gPreTpAlertSent = false;
   }

   double tp = PositionGetDouble(POSITION_TP);
   if(tp <= 0.0) return;

   long posType = PositionGetInteger(POSITION_TYPE);
   double currentPrice = (posType == POSITION_TYPE_BUY)
      ? SymbolInfoDouble(InpSymbol, SYMBOL_BID)
      : SymbolInfoDouble(InpSymbol, SYMBOL_ASK);

   double distanceToTp = (posType == POSITION_TYPE_BUY)
      ? (tp - currentPrice)
      : (currentPrice - tp);

   double alertZone = InpPreTpBufferMult * atrValue;
   double resetZone = InpPreTpResetMult * atrValue;

   if(distanceToTp > resetZone)
   {
      gPreTpAlertSent = false;
      return;
   }

   if(!gPreTpAlertSent && distanceToTp > 0.0 && distanceToTp <= alertZone)
   {
      gPreTpAlertSent = true;
      string sideStr = (posType == POSITION_TYPE_BUY) ? "Long" : "Short";
      string msg = StringFormat(
         "[TradeaiWorkSpace Pre-TP Alert] %s %s is within %.5f of TP (%.5f). Current price: %.5f.",
         InpSymbol, sideStr, distanceToTp, tp, currentPrice
      );
      Alert(msg);
      SendNotification(msg);
   }
}

//+------------------------------------------------------------------+
//| Expert tick function                                             |
//+------------------------------------------------------------------+
void OnTick()
{
   double atr = GetCurrentAtr();
   CheckPreTpProximityAlert(atr);

   static datetime lastBarTime = 0;
   datetime currentBarTime = iTime(InpSymbol, PERIOD_H1, 0);
   if(currentBarTime == 0 || currentBarTime == lastBarTime)
      return;
   lastBarTime = currentBarTime;

   if(IsCircuitBreakerBlockingEntries() || atr <= 0.0)
      return;

   double rsiD1[], rsiH4[], rsiH1[], adxH4[], adxH1[], aoH4[], aoH1[];
   ArraySetAsSeries(rsiD1, true); ArraySetAsSeries(rsiH4, true); ArraySetAsSeries(rsiH1, true);
   ArraySetAsSeries(adxH4, true); ArraySetAsSeries(adxH1, true);
   ArraySetAsSeries(aoH4,  true); ArraySetAsSeries(aoH1,  true);

   if(CopyBuffer(hRsiD1, 0, 1, 1, rsiD1) < 1 ||
      CopyBuffer(hRsiH4, 0, 1, 1, rsiH4) < 1 ||
      CopyBuffer(hRsiH1, 0, 1, 1, rsiH1) < 1 ||
      CopyBuffer(hAdxH4, 0, 1, 1, adxH4) < 1 ||
      CopyBuffer(hAdxH1, 0, 1, 1, adxH1) < 1 ||
      CopyBuffer(hAoH4,  0, 1, 1, aoH4)  < 1 ||
      CopyBuffer(hAoH1,  0, 1, 1, aoH1)  < 1)
      return;

   double zD1 = 0.0, zH4 = 0.0, zH1 = 0.0;
   if(!GetRollingZScore(InpSymbol, PERIOD_D1, InpNormLookback, 1, zD1) ||
      !GetRollingZScore(InpSymbol, PERIOD_H4, InpNormLookback, 1, zH4) ||
      !GetRollingZScore(InpSymbol, PERIOD_H1, InpNormLookback, 1, zH1))
      return;

   double band = InpMaxSigmaBand;

   bool d1Buy  = (zD1 >= band)  && (rsiD1[0] > 50.0);
   bool h4Buy  = (zH4 >= band)  && (rsiH4[0] > 50.0) && (aoH4[0] > 0.0) && (adxH4[0] > InpAdxH4Min);
   bool h1Buy  = (zH1 >= band)  && (rsiH1[0] > 50.0) && (aoH1[0] > 0.0) && (adxH1[0] > InpAdxH1Min);

   bool d1Sell = (zD1 <= -band) && (rsiD1[0] < 50.0);
   bool h4Sell = (zH4 <= -band) && (rsiH4[0] < 50.0) && (aoH4[0] < 0.0) && (adxH4[0] > InpAdxH4Min);
   bool h1Sell = (zH1 <= -band) && (rsiH1[0] < 50.0) && (aoH1[0] < 0.0) && (adxH1[0] > InpAdxH1Min);

   if(PositionSelect(InpSymbol))
      return;

   double slDistance = InpAtrSlMult * atr;
   double tpDistance = InpAtrTpMult * atr;
   double lots       = CalculateLotSizeFromPriceDistance(slDistance);
   if(lots <= 0.0) return;

   int digits = (int)SymbolInfoInteger(InpSymbol, SYMBOL_DIGITS);
   double ask = SymbolInfoDouble(InpSymbol, SYMBOL_ASK);
   double bid = SymbolInfoDouble(InpSymbol, SYMBOL_BID);

   if(d1Buy && h4Buy && h1Buy)
   {
      double sl = NormalizeDouble(ask - slDistance, digits);
      double tp = NormalizeDouble(ask + tpDistance, digits);
      trade.Buy(lots, InpSymbol, ask, sl, tp, "Tradeai XAUUSD MTF BUY");
   }
   else if(d1Sell && h4Sell && h1Sell)
   {
      double sl = NormalizeDouble(bid + slDistance, digits);
      double tp = NormalizeDouble(bid - tpDistance, digits);
      trade.Sell(lots, InpSymbol, bid, sl, tp, "Tradeai XAUUSD MTF SELL");
   }
}
//+------------------------------------------------------------------+
`;

export function buildMql5GuardrailScript(config: Mql5TemplateConfig = {}): string {
  const clamp = (val: number, min: number, max: number) => Math.min(max, Math.max(min, val));

  const symbol = (config.symbol ?? 'XAUUSD').replace(/"/g, '');
  const riskPercent = clamp(config.riskPercent ?? 1.0, 0.5, 2.0).toFixed(2);
  const drawdownAlertPct = clamp(config.drawdownAlertPct ?? 5.0, 1.0, 15.0).toFixed(2);
  const circuitBreakerAlert = (config.circuitBreakerAlert ?? true) ? 'true' : 'false';
  const rsiPeriod = Math.round(config.rsiPeriod ?? 7);
  const adxPeriod = Math.round(config.adxPeriod ?? 7);
  const adxH4Min = (config.adxH4Min ?? 35.0).toFixed(1);
  const adxH1Min = (config.adxH1Min ?? 50.0).toFixed(1);
  const normLookback = Math.round(config.normLookback ?? 50);
  const maxSigmaBand = (config.maxSigmaBand ?? 2.0).toFixed(2);
  const atrPeriod = Math.round(config.atrPeriod ?? 14);
  const atrSlMult = (config.atrSlMult ?? 1.5).toFixed(2);
  const atrTpMult = (config.atrTpMult ?? 3.0).toFixed(2);
  const preTpBufferMult = (config.preTpBufferMult ?? 0.75).toFixed(2);
  const preTpResetMult = (config.preTpResetMult ?? 1.5).toFixed(2);
  const magicNumber = Math.round(config.magicNumber ?? 202612);

  return MQL5_GUARDRAIL_TEMPLATE
    .replace(/input string\s+InpSymbol\s*=\s*[^;]+;/, `input string          InpSymbol              = "${symbol}";`)
    .replace(/input double\s+InpRiskPercent\s*=\s*[^;]+;/, `input double          InpRiskPercent         = ${riskPercent};`)
    .replace(/input double\s+InpDrawdownAlertPct\s*=\s*[^;]+;/, `input double          InpDrawdownAlertPct    = ${drawdownAlertPct};`)
    .replace(/input bool\s+InpCircuitBreakerAlert\s*=\s*[^;]+;/, `input bool            InpCircuitBreakerAlert = ${circuitBreakerAlert};`)
    .replace(/input int\s+InpRsiPeriod\s*=\s*[^;]+;/, `input int             InpRsiPeriod           = ${rsiPeriod};`)
    .replace(/input int\s+InpAdxPeriod\s*=\s*[^;]+;/, `input int             InpAdxPeriod           = ${adxPeriod};`)
    .replace(/input double\s+InpAdxH4Min\s*=\s*[^;]+;/, `input double          InpAdxH4Min            = ${adxH4Min};`)
    .replace(/input double\s+InpAdxH1Min\s*=\s*[^;]+;/, `input double          InpAdxH1Min            = ${adxH1Min};`)
    .replace(/input int\s+InpNormLookback\s*=\s*[^;]+;/, `input int             InpNormLookback        = ${normLookback};`)
    .replace(/input double\s+InpMaxSigmaBand\s*=\s*[^;]+;/, `input double          InpMaxSigmaBand        = ${maxSigmaBand};`)
    .replace(/input int\s+InpAtrPeriod\s*=\s*[^;]+;/, `input int             InpAtrPeriod           = ${atrPeriod};`)
    .replace(/input double\s+InpAtrSlMult\s*=\s*[^;]+;/, `input double          InpAtrSlMult           = ${atrSlMult};`)
    .replace(/input double\s+InpAtrTpMult\s*=\s*[^;]+;/, `input double          InpAtrTpMult           = ${atrTpMult};`)
    .replace(/input double\s+InpPreTpBufferMult\s*=\s*[^;]+;/, `input double          InpPreTpBufferMult     = ${preTpBufferMult};`)
    .replace(/input double\s+InpPreTpResetMult\s*=\s*[^;]+;/, `input double          InpPreTpResetMult      = ${preTpResetMult};`)
    .replace(/input ulong\s+InpMagicNumber\s*=\s*[^;]+;/, `input ulong           InpMagicNumber         = ${magicNumber};`);
}