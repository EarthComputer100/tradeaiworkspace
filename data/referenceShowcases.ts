export interface StrategyPassport {
  passportId: string;
  version: '1.0.0';
  name: string;
  editionAvailability: ('us' | 'global')[];
  instrument: {
    symbol: string;
    assetClass: 'FX' | 'Metals_CFD' | 'CME_Micro_Futures';
    contractUnit: string;
    tickValueNote: string;
  };
  architecture: {
    executionModel: 'Non-Custodial Client-Side Code Generation';
    targetOutputs: ('MQL5' | 'PineScript_v6')[];
    fifoCompliant: boolean;
    hedgingAllowed: boolean;
  };
  rules: {
    timeframes: string[];
    entryConditions: string[];
    exitConditions: string[];
    stopLossRule: string;
    riskPerTradePct: number;
    maxDrawdownAlertPct: number;
  };
  hypotheticalDisclaimer: string;
}

export const HYPOTHETICAL_PERFORMANCE_DISCLAIMER =
  'HYPOTHETICAL PERFORMANCE DISCLOSURE: Any simulated or backtested metrics referenced in this Strategy Passport reflect historical modeling rather than live brokerage execution. Simulated results carry inherent limitations, including hindsight design bias and the inability to fully replicate live liquidity, slippage, spread widening, or exchange fees. Past simulated outcomes do not indicate future live trading results. TradeaiWorkSpace provides non-custodial software tooling only and does not act as a broker, commodity trading advisor, or investment fiduciary.';

export const REFERENCE_SHOWCASES: StrategyPassport[] = [
  {
    passportId: 'TAW-REF-001',
    version: '1.0.0',
    name: 'XAUUSD Volatility Breakout',
    editionAvailability: ['global'],
    instrument: {
      symbol: 'XAUUSD',
      assetClass: 'Metals_CFD',
      contractUnit: '100 troy ounces per 1.00 standard lot',
      tickValueNote: '$1.00 per $0.01 move on 1.00 lot ($0.10 on 0.10 lot)',
    },
    architecture: {
      executionModel: 'Non-Custodial Client-Side Code Generation',
      targetOutputs: ['MQL5', 'PineScript_v6'],
      fifoCompliant: true,
      hedgingAllowed: false,
    },
    rules: {
      timeframes: ['H1', 'M15'],
      entryConditions: [
        'Compute 00:00–07:00 UTC Asian session high/low range',
        'Trigger breakout order during 07:00–16:00 UTC window when M15 close clears range boundary and ATR(14) exceeds 20-period ATR average',
      ],
      exitConditions: [
        'Primary Take-Profit at 2.5x initial stop distance',
        'Time-based flat exit 15 minutes prior to daily rollover',
      ],
      stopLossRule: 'Hard Stop-Loss placed at 1.5x ATR(14) from entry price',
      riskPerTradePct: 0.75,
      maxDrawdownAlertPct: 10,
    },
    hypotheticalDisclaimer: HYPOTHETICAL_PERFORMANCE_DISCLAIMER,
  },
  {
    passportId: 'TAW-REF-002',
    version: '1.0.0',
    name: 'EURUSD MTF Trend',
    editionAvailability: ['global', 'us'],
    instrument: {
      symbol: 'EURUSD',
      assetClass: 'FX',
      contractUnit: '100,000 base units per 1.00 standard lot',
      tickValueNote: '~$10.00 per pip on 1.00 lot (~$1.00 per pip on 0.10 mini lot)',
    },
    architecture: {
      executionModel: 'Non-Custodial Client-Side Code Generation',
      targetOutputs: ['MQL5', 'PineScript_v6'],
      fifoCompliant: true,
      hedgingAllowed: false,
    },
    rules: {
      timeframes: ['H4', 'M15'],
      entryConditions: [
        'H4 EMA(50) above EMA(200) for long bias (below for short bias)',
        'M15 RSI(14) dips below 40 and closes back above 45 in trend direction',
        'Maximum 1 open position per symbol (US FIFO compliant)',
      ],
      exitConditions: [
        'Move Stop-Loss to breakeven at +1.0R unrealized gain',
        'Primary Take-Profit at +2.0R',
      ],
      stopLossRule: 'Hard Stop-Loss fixed at 20 pips (or 1.2x H1 ATR) at order entry',
      riskPerTradePct: 0.5,
      maxDrawdownAlertPct: 8,
    },
    hypotheticalDisclaimer: HYPOTHETICAL_PERFORMANCE_DISCLAIMER,
  },
  {
    passportId: 'TAW-REF-003',
    version: '1.0.0',
    name: 'MGC Micro-Futures Mean Reversion',
    editionAvailability: ['us'],
    instrument: {
      symbol: 'MGC',
      assetClass: 'CME_Micro_Futures',
      contractUnit: '10 troy ounces (1/10th standard COMEX GC contract)',
      tickValueNote: '$0.10 minimum tick = $1.00 per contract ($10.00 per $1.00 gold move)',
    },
    architecture: {
      executionModel: 'Non-Custodial Client-Side Code Generation',
      targetOutputs: ['PineScript_v6', 'MQL5'],
      fifoCompliant: true,
      hedgingAllowed: false,
    },
    rules: {
      timeframes: ['M15'],
      entryConditions: [
        'Active only during COMEX Regular Trading Hours (08:20–13:30 ET)',
        'ADX(14) below 22 confirming range-bound regime',
        'Price closes outside Bollinger Bands(20, 2.2) and re-enters inside band',
      ],
      exitConditions: [
        'Target reversion to intraday anchored VWAP midline',
        'Mandatory flat exit 10 minutes before COMEX RTH close',
      ],
      stopLossRule: 'Hard Stop-Loss fixed at 18 ticks ($18.00 risk per MGC contract)',
      riskPerTradePct: 0.5,
      maxDrawdownAlertPct: 10,
    },
    hypotheticalDisclaimer: HYPOTHETICAL_PERFORMANCE_DISCLAIMER,
  },
];