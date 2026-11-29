export interface VerifiedMt5Metrics {
  fileName: string;
  verifiedAt: string;
  symbol: string;
  netProfit: number;
  profitFactor: number;
  maxDrawdownPct: number;
  totalTrades: number;
  winRatePct: number;
  sharpeRatio: number;
}

export interface StrategyPassportRecord {
  passportId: string;
  version: string;
  createdAt: string;
  developmentMethod: 'Guided Wizard' | 'Template Blueprint' | 'Manual Canvas';
  logicStatus: 'Passed' | 'Pending';
  compilerStatus: 'MQL5 / Pine Ready' | 'Pending';
  evidenceStatus: 'MT5-Verified' | 'Unavailable';
  mt5Metrics: VerifiedMt5Metrics | null;
}

export function generatePassportId(seedName: string): string {
  let hash = 2166136261;
  const input = seedName || 'TradeaiWorkSpace_Bot';
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const num = (Math.abs(hash) % 899999) + 100000;
  return `TAW-${num}`;
}

function extractNumericMetric(cleanText: string, labels: string[]): number | null {
  for (const label of labels) {
    const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`${escaped}[^0-9\\-]*(-?[0-9][0-9\\s,.]*)`, 'i');
    const match = cleanText.match(regex);
    if (match && match[1]) {
      const normalized = match[1].replace(/\s+/g, '').replace(/,/g, '');
      const val = parseFloat(normalized);
      if (Number.isFinite(val)) return val;
    }
  }
  return null;
}

function extractPercentMetric(cleanText: string, labels: string[]): number | null {
  for (const label of labels) {
    const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`${escaped}[^%\\n]{0,60}?\\(?([0-9]+(?:\\.[0-9]+)?)\\s*%`, 'i');
    const match = cleanText.match(regex);
    if (match && match[1]) {
      const val = parseFloat(match[1]);
      if (Number.isFinite(val)) return val;
    }
  }
  return null;
}

export function parseMt5StrategyTesterHtml(
  rawContent: string,
  fileName: string,
  fallbackSymbol = 'XAUUSD'
): VerifiedMt5Metrics {
  const stripped = rawContent
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const symbolMatch = stripped.match(/Symbol:\s*([A-Z0-9._-]{3,15})/i);
  const symbol = symbolMatch ? symbolMatch[1].toUpperCase() : fallbackSymbol;

  const netProfit = extractNumericMetric(stripped, ['Total Net Profit:', 'Net Profit:']);
  const profitFactor = extractNumericMetric(stripped, ['Profit Factor:']);
  const totalTrades = extractNumericMetric(stripped, ['Total Trades:']);
  const sharpeRatio = extractNumericMetric(stripped, ['Sharpe Ratio:']) ?? 0;

  const maxDrawdownPct =
    extractPercentMetric(stripped, [
      'Equity Drawdown Maximal:',
      'Balance Drawdown Maximal:',
      'Equity Drawdown Relative:',
      'Maximal Drawdown:',
    ]) ?? 0;

  const winRatePct =
    extractPercentMetric(stripped, ['Profit Trades (% of total):', 'Profit Trades:']) ?? 0;

  if (netProfit === null && profitFactor === null && totalTrades === null) {
    throw new Error(
      'Could not detect standard MT5 Strategy Tester metrics. Export your report directly from MetaTrader 5 (Right-click Report -> Open XML / HTML).'
    );
  }

  return {
    fileName,
    verifiedAt: new Date().toISOString().slice(0, 10),
    symbol,
    netProfit: netProfit ?? 0,
    profitFactor: profitFactor ?? 0,
    maxDrawdownPct,
    totalTrades: Math.round(totalTrades ?? 0),
    winRatePct,
    sharpeRatio,
  };
}