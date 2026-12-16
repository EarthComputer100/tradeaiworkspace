export type MarketSymbol = 'XAUUSD' | 'EURUSD' | 'NAS100' | 'BTCUSD' | 'MGC' | 'MES' | 'GOOGL';

interface SymbolSpec {
 label: string;
 unitLabel: 'lots' | 'contracts' | 'shares';
 stepSize: number;
 unitValuePerMove: number;
 defaultPrice: number;
 defaultStopDistance: number;
 presetLabel: string;
 presetCode: string;
}

export const SYMBOL_SPECS: Record<MarketSymbol, SymbolSpec> = {
 XAUUSD: {
 label: 'XAUUSD - Gold vs USD (~$10.00 / $0.10 move per 1.00 lot)',
 unitLabel: 'lots',
 stepSize: 0.01,
 unitValuePerMove: 100.0,
 defaultPrice: 2750.0,
 defaultStopDistance: 5.0,
 presetLabel: 'EMA Trend',
 presetCode: 'gold_ema_trend',
 },
 EURUSD: {
 label: 'EURUSD - Euro vs US Dollar ($10.00 / pip per 1.00 lot)',
 unitLabel: 'lots',
 stepSize: 0.01,
 unitValuePerMove: 100000.0,
 defaultPrice: 1.085,
 defaultStopDistance: 0.0025,
 presetLabel: 'London Breakout',
 presetCode: 'london_breakout',
 },
 NAS100: {
 label: 'NAS100 - US Tech 100 Index ($1.00 / pt per 1.00 lot)',
 unitLabel: 'lots',
 stepSize: 0.01,
 unitValuePerMove: 1.0,
 defaultPrice: 20500.0,
 defaultStopDistance: 40.0,
 presetLabel: 'NY Momentum',
 presetCode: 'ny_momentum',
 },
 BTCUSD: {
 label: 'BTCUSD - Bitcoin vs USD ($1.00 / pt per 1.00 lot)',
 unitLabel: 'lots',
 stepSize: 0.01,
 unitValuePerMove: 1.0,
 defaultPrice: 92000.0,
 defaultStopDistance: 250.0,
 presetLabel: '24/7 Volatility',
 presetCode: 'volatility_24_7',
 },
 MGC: {
 label: 'MGC - Micro Gold Futures ($1.00 / $0.10 move per contract)',
 unitLabel: 'contracts',
 stepSize: 1,
 unitValuePerMove: 10.0,
 defaultPrice: 2750.0,
 defaultStopDistance: 4.0,
 presetLabel: 'Micro Gold Trend',
 presetCode: 'mgc_trend',
 },
 MES: {
 label: 'MES - Micro E-mini S&P 500 ($1.25 / 0.25 pt per contract)',
 unitLabel: 'contracts',
 stepSize: 1,
 unitValuePerMove: 5.0,
 defaultPrice: 6000.0,
 defaultStopDistance: 15.0,
 presetLabel: 'Index Breakout',
 presetCode: 'mes_breakout',
 },
GOOGL: {
  label: 'GOOGL - Alphabet Class A Equity Reference ($1.00 / $1.00 move per unit)',
  unitLabel: 'shares',
  stepSize: 0.01,
  unitValuePerMove: 1.0,
  defaultPrice: 180.0,
  defaultStopDistance: 3.0,
  presetLabel: 'Equity Swing',
  presetCode: 'equity_swing',
},
};

