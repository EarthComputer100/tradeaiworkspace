// TradeAI Workspace | RSI return | v1.0
// RSI(14) crosses back above 30 or below 70. Closed bars only. Educational simulation.
// Unverified in the native editor. Check tick size, costs and data before interpreting results.
#property strict
#property version "1.00"
#include <Trade\Trade.mqh>

input int StopTicks = 100;
input int TargetTicks = 200;
CTrade orders;
datetime lastBar = 0;
int rsi = INVALID_HANDLE;

int OnInit()
{
   if(!MQLInfoInteger(MQL_TESTER))
   {
      Print("Use the MT5 Strategy Tester. Chart trading is disabled.");
      return INIT_FAILED;
   }
   if(StopTicks <= 0 || TargetTicks <= 0) return INIT_PARAMETERS_INCORRECT;
   orders.SetTypeFillingBySymbol(_Symbol);
   rsi = iRSI(_Symbol, PERIOD_CURRENT, 14, PRICE_CLOSE);
   if(rsi == INVALID_HANDLE) return INIT_FAILED;
   return INIT_SUCCEEDED;
}

void OnDeinit(const int reason)
{
   if(rsi != INVALID_HANDLE) IndicatorRelease(rsi);
}

bool Ready(double value)
{
   return MathIsValidNumber(value) && value != EMPTY_VALUE;
}

void OnTick()
{
   if(!MQLInfoInteger(MQL_TESTER)) return;
   datetime bar = iTime(_Symbol, PERIOD_CURRENT, 0);
   if(bar == 0 || lastBar == bar || Bars(_Symbol, PERIOD_CURRENT) < 17) return;
   if(PositionSelect(_Symbol)) { lastBar = bar; return; }
   double a[2];
   if(CopyBuffer(rsi, 0, 1, 2, a) != 2 || !Ready(a[0]) || !Ready(a[1])) return;
   bool buy = a[0] <= 30 && a[1] > 30;
   bool sell = a[0] >= 70 && a[1] < 70;
   lastBar = bar;
   if(!buy && !sell) return;

   MqlTick quote;
   if(!SymbolInfoTick(_Symbol, quote)) return;
   double tick = SymbolInfoDouble(_Symbol, SYMBOL_TRADE_TICK_SIZE);
   double volume = SymbolInfoDouble(_Symbol, SYMBOL_VOLUME_MIN);
   if(tick <= 0 || volume <= 0) return;
   double entry = buy ? quote.ask : quote.bid;
   double direction = buy ? 1.0 : -1.0;
   double sl = NormalizeDouble(entry - direction * StopTicks * tick, _Digits);
   double tp = NormalizeDouble(entry + direction * TargetTicks * tick, _Digits);
   if(sl <= 0 || tp <= 0 || sl == entry || tp == entry) return;
   bool sent = buy ? orders.Buy(volume, _Symbol, entry, sl, tp)
                   : orders.Sell(volume, _Symbol, entry, sl, tp);
   if(!sent || orders.ResultRetcode() != TRADE_RETCODE_DONE)
      Print("Check simulated order result: ", orders.ResultRetcodeDescription());
}
