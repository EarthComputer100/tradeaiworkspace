// TradeAI Workspace | Range breakout | v1.0
// Close outside the previous 20 bars. Closed bars only. Educational simulation.
// Unverified in the native editor. Check tick size, costs and data before interpreting results.
#property strict
#property version "1.00"
#include <Trade\Trade.mqh>

input int StopTicks = 100;
input int TargetTicks = 200;
CTrade orders;
datetime lastBar = 0;


int OnInit()
{
   if(!MQLInfoInteger(MQL_TESTER))
   {
      Print("Use the MT5 Strategy Tester. Chart trading is disabled.");
      return INIT_FAILED;
   }
   if(StopTicks <= 0 || TargetTicks <= 0) return INIT_PARAMETERS_INCORRECT;
   orders.SetTypeFillingBySymbol(_Symbol);

   return INIT_SUCCEEDED;
}

bool Ready(double value)
{
   return MathIsValidNumber(value) && value != EMPTY_VALUE;
}

void OnTick()
{
   if(!MQLInfoInteger(MQL_TESTER)) return;
   datetime bar = iTime(_Symbol, PERIOD_CURRENT, 0);
   if(bar == 0 || lastBar == bar || Bars(_Symbol, PERIOD_CURRENT) < 22) return;
   if(PositionSelect(_Symbol)) { lastBar = bar; return; }
   double highs[20], lows[20];
   // Shift 1 is the signal bar. The comparison range starts at shift 2.
   if(CopyHigh(_Symbol, PERIOD_CURRENT, 2, 20, highs) != 20 ||
      CopyLow(_Symbol, PERIOD_CURRENT, 2, 20, lows) != 20) return;
   double price = iClose(_Symbol, PERIOD_CURRENT, 1);
   if(price == 0 || !Ready(price)) return;
   bool buy = price > highs[ArrayMaximum(highs)];
   bool sell = price < lows[ArrayMinimum(lows)];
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
