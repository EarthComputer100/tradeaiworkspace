import { z } from "zod";

export const RegionalEditionSchema = z.enum(["US", "GLOBAL"]);
export type RegionalEdition = z.infer<typeof RegionalEditionSchema>;

export interface InstrumentSpec {
  symbol: string;
  name: string;
  category: "Metals" | "Forex Majors" | "Indices" | "Crypto" | "US Micro-Futures" | "Stocks";
  regionsAllowed: RegionalEdition[];
  tickSize: number;
  tickValuePerUnit: number;
  pipOrPointValuePerLot: number;
  unitLabel: string;
  volumeStep: number;
  defaultSl: number;
  requiresFifo: boolean;
  requiresExchangeDataLicense: boolean;
}

export const INSTRUMENTS: InstrumentSpec[] = [
  // Metals (3)
  { symbol: "XAUUSD", name: "Gold vs USD", category: "Metals", regionsAllowed: ["GLOBAL"], tickSize: 0.01, tickValuePerUnit: 1.0, pipOrPointValuePerLot: 10.0, unitLabel: "Pips ($0.10)", volumeStep: 0.01, defaultSl: 50, requiresFifo: false, requiresExchangeDataLicense: false },
  { symbol: "XAGUSD", name: "Silver vs USD", category: "Metals", regionsAllowed: ["GLOBAL"], tickSize: 0.001, tickValuePerUnit: 5.0, pipOrPointValuePerLot: 5.0, unitLabel: "Pips ($0.001)", volumeStep: 0.01, defaultSl: 40, requiresFifo: false, requiresExchangeDataLicense: false },
  { symbol: "XPTUSD", name: "Platinum vs USD", category: "Metals", regionsAllowed: ["GLOBAL"], tickSize: 0.01, tickValuePerUnit: 1.0, pipOrPointValuePerLot: 10.0, unitLabel: "Pips ($0.10)", volumeStep: 0.01, defaultSl: 60, requiresFifo: false, requiresExchangeDataLicense: false },

  // Forex Majors & Crosses (7)
  { symbol: "EURUSD", name: "Euro vs USD", category: "Forex Majors", regionsAllowed: ["US", "GLOBAL"], tickSize: 0.0001, tickValuePerUnit: 10.0, pipOrPointValuePerLot: 10.0, unitLabel: "Pips (0.0001)", volumeStep: 0.01, defaultSl: 25, requiresFifo: true, requiresExchangeDataLicense: false },
  { symbol: "GBPUSD", name: "British Pound vs USD", category: "Forex Majors", regionsAllowed: ["US", "GLOBAL"], tickSize: 0.0001, tickValuePerUnit: 10.0, pipOrPointValuePerLot: 10.0, unitLabel: "Pips (0.0001)", volumeStep: 0.01, defaultSl: 30, requiresFifo: true, requiresExchangeDataLicense: false },
  { symbol: "USDJPY", name: "USD vs Japanese Yen", category: "Forex Majors", regionsAllowed: ["US", "GLOBAL"], tickSize: 0.01, tickValuePerUnit: 6.7, pipOrPointValuePerLot: 6.7, unitLabel: "Pips (0.01)", volumeStep: 0.01, defaultSl: 30, requiresFifo: true, requiresExchangeDataLicense: false },
  { symbol: "USDCHF", name: "USD vs Swiss Franc", category: "Forex Majors", regionsAllowed: ["US", "GLOBAL"], tickSize: 0.0001, tickValuePerUnit: 11.2, pipOrPointValuePerLot: 11.2, unitLabel: "Pips (0.0001)", volumeStep: 0.01, defaultSl: 25, requiresFifo: true, requiresExchangeDataLicense: false },
  { symbol: "AUDUSD", name: "Australian Dollar vs USD", category: "Forex Majors", regionsAllowed: ["US", "GLOBAL"], tickSize: 0.0001, tickValuePerUnit: 10.0, pipOrPointValuePerLot: 10.0, unitLabel: "Pips (0.0001)", volumeStep: 0.01, defaultSl: 25, requiresFifo: true, requiresExchangeDataLicense: false },
  { symbol: "USDCAD", name: "USD vs Canadian Dollar", category: "Forex Majors", regionsAllowed: ["US", "GLOBAL"], tickSize: 0.0001, tickValuePerUnit: 7.3, pipOrPointValuePerLot: 7.3, unitLabel: "Pips (0.0001)", volumeStep: 0.01, defaultSl: 25, requiresFifo: true, requiresExchangeDataLicense: false },
  { symbol: "NZDUSD", name: "New Zealand Dollar vs USD", category: "Forex Majors", regionsAllowed: ["US", "GLOBAL"], tickSize: 0.0001, tickValuePerUnit: 10.0, pipOrPointValuePerLot: 10.0, unitLabel: "Pips (0.0001)", volumeStep: 0.01, defaultSl: 25, requiresFifo: true, requiresExchangeDataLicense: false },

  // Global Indices (5)
  { symbol: "NAS100", name: "US Tech 100 (Nasdaq)", category: "Indices", regionsAllowed: ["GLOBAL"], tickSize: 0.1, tickValuePerUnit: 1.0, pipOrPointValuePerLot: 1.0, unitLabel: "Points ($1.00)", volumeStep: 0.1, defaultSl: 40, requiresFifo: false, requiresExchangeDataLicense: false },
  { symbol: "US30", name: "Wall Street 30 (Dow)", category: "Indices", regionsAllowed: ["GLOBAL"], tickSize: 1.0, tickValuePerUnit: 1.0, pipOrPointValuePerLot: 1.0, unitLabel: "Points ($1.00)", volumeStep: 0.1, defaultSl: 60, requiresFifo: false, requiresExchangeDataLicense: false },
  { symbol: "SPX500", name: "S&P 500 Index", category: "Indices", regionsAllowed: ["GLOBAL"], tickSize: 0.1, tickValuePerUnit: 1.0, pipOrPointValuePerLot: 1.0, unitLabel: "Points ($1.00)", volumeStep: 0.1, defaultSl: 20, requiresFifo: false, requiresExchangeDataLicense: false },
  { symbol: "DE40", name: "Germany 40 (DAX)", category: "Indices", regionsAllowed: ["GLOBAL"], tickSize: 0.1, tickValuePerUnit: 1.08, pipOrPointValuePerLot: 1.08, unitLabel: "Points (EUR 1.00)", volumeStep: 0.1, defaultSl: 35, requiresFifo: false, requiresExchangeDataLicense: false },
  { symbol: "EU50", name: "EURO STOXX 50 Index", category: "Indices", regionsAllowed: ["GLOBAL"], tickSize: 0.1, tickValuePerUnit: 1.0, pipOrPointValuePerLot: 1.0, unitLabel: "Points (EUR 1.00)", volumeStep: 0.1, defaultSl: 25, requiresFifo: false, requiresExchangeDataLicense: false },
  { symbol: "JP225", name: "Nikkei 225 Index", category: "Indices", regionsAllowed: ["GLOBAL"], tickSize: 1.0, tickValuePerUnit: 0.67, pipOrPointValuePerLot: 0.67, unitLabel: "Points (JPY 100)", volumeStep: 0.1, defaultSl: 150, requiresFifo: false, requiresExchangeDataLicense: false },

  // Crypto (4)
  { symbol: "BTCUSD", name: "Bitcoin vs USD", category: "Crypto", regionsAllowed: ["GLOBAL"], tickSize: 1.0, tickValuePerUnit: 1.0, pipOrPointValuePerLot: 1.0, unitLabel: "Points ($1.00)", volumeStep: 0.01, defaultSl: 250, requiresFifo: false, requiresExchangeDataLicense: false },
  { symbol: "ETHUSD", name: "Ethereum vs USD", category: "Crypto", regionsAllowed: ["GLOBAL"], tickSize: 0.1, tickValuePerUnit: 1.0, pipOrPointValuePerLot: 1.0, unitLabel: "Points ($1.00)", volumeStep: 0.01, defaultSl: 30, requiresFifo: false, requiresExchangeDataLicense: false },
  { symbol: "SOLUSD", name: "Solana vs USD", category: "Crypto", regionsAllowed: ["GLOBAL"], tickSize: 0.01, tickValuePerUnit: 1.0, pipOrPointValuePerLot: 1.0, unitLabel: "Points ($1.00)", volumeStep: 0.1, defaultSl: 5, requiresFifo: false, requiresExchangeDataLicense: false },
  { symbol: "XRPUSD", name: "Ripple vs USD", category: "Crypto", regionsAllowed: ["GLOBAL"], tickSize: 0.0001, tickValuePerUnit: 10.0, pipOrPointValuePerLot: 10.0, unitLabel: "Pips (0.0001)", volumeStep: 0.1, defaultSl: 20, requiresFifo: false, requiresExchangeDataLicense: false },

  // US Micro-Futures (4)
  { symbol: "MES", name: "Micro E-mini S&P 500", category: "US Micro-Futures", regionsAllowed: ["US"], tickSize: 0.25, tickValuePerUnit: 1.25, pipOrPointValuePerLot: 5.0, unitLabel: "Contracts ($1.25/tick)", volumeStep: 1, defaultSl: 12, requiresFifo: false, requiresExchangeDataLicense: true },
  { symbol: "MNQ", name: "Micro E-mini Nasdaq-100", category: "US Micro-Futures", regionsAllowed: ["US"], tickSize: 0.25, tickValuePerUnit: 0.5, pipOrPointValuePerLot: 2.0, unitLabel: "Contracts ($0.50/tick)", volumeStep: 1, defaultSl: 25, requiresFifo: false, requiresExchangeDataLicense: true },
  { symbol: "MGC", name: "Micro Gold Futures", category: "US Micro-Futures", regionsAllowed: ["US"], tickSize: 0.1, tickValuePerUnit: 1.0, pipOrPointValuePerLot: 10.0, unitLabel: "Contracts ($1.00/tick)", volumeStep: 1, defaultSl: 15, requiresFifo: false, requiresExchangeDataLicense: true },
  { symbol: "MCL", name: "Micro WTI Crude Oil Futures", category: "US Micro-Futures", regionsAllowed: ["US"], tickSize: 0.01, tickValuePerUnit: 1.0, pipOrPointValuePerLot: 10.0, unitLabel: "Contracts ($1.00/tick)", volumeStep: 1, defaultSl: 35, requiresFifo: false, requiresExchangeDataLicense: true },
  // Stocks (1)
  { symbol: "STARBUCKS", name: "Starbucks", category: "Stocks", regionsAllowed: ["GLOBAL"], tickSize: 0.01, tickValuePerUnit: 1.0, pipOrPointValuePerLot: 1.0, unitLabel: "Units (.01)", volumeStep: 0.01, defaultSl: 2.0, requiresFifo: false, requiresExchangeDataLicense: false },
];
export const INSTRUMENT_REGISTRY: Record<string, InstrumentSpec> = Object.fromEntries(
  INSTRUMENTS.map((item) => [item.symbol, item])
);