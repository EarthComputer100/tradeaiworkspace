import { INSTRUMENT_REGISTRY, RegionalEdition } from '@/config/instruments';

export interface PositionSizeInput {
  symbol: string;
  browsingEdition: RegionalEdition;
  verifiedCountryCode: string | null;
  accountBalance: number;
  riskPercent: number;
  stopLossDistance: number;
  drawdownAlertPercent: number;
  liveQuoteConversionRate?: number;
}

export interface PositionSizeResult {
  allowedForExport: boolean;
  restrictionReason?: string;
  dollarRiskAmount: number;
  calculatedSize: number;
  unitLabel: string;
  drawdownAlertDollarDrop: number;
  requiresFifoCompliance: boolean;
  requiresCmeDataLicenseWarning: boolean;
}

export function calculateUniversalPositionSize(
  input: PositionSizeInput
): PositionSizeResult {
  const spec = INSTRUMENT_REGISTRY[input.symbol.toUpperCase()];
  if (!spec) {
    throw new Error(`Unsupported instrument symbol: ${input.symbol}`);
  }

  const isResidencyVerified = input.verifiedCountryCode !== null;
  const isRegionMatch = spec.regionsAllowed.includes(input.browsingEdition);
  const isUsRestrictedCategory =
    input.verifiedCountryCode === 'US' &&
    !spec.regionsAllowed.includes('US') &&
    ['Metals', 'Indices', 'Crypto'].includes(spec.category);

  const allowedForExport = isResidencyVerified && isRegionMatch && !isUsRestrictedCategory;

  let restrictionReason: string | undefined;
  if (!isResidencyVerified) {
    restrictionReason =
      'Preview mode only: verify country of residence before exporting code or enabling broker integrations.';
  } else if (isUsRestrictedCategory || !isRegionMatch) {
    restrictionReason = `${spec.symbol} is restricted in your verified jurisdiction (${input.verifiedCountryCode}).`;
  }

  const clampedRiskPct = Math.max(0.05, Math.min(input.riskPercent, 10));
  const clampedAlertPct = Math.max(1, Math.min(input.drawdownAlertPercent, 15));

  const dollarRiskAmount = input.accountBalance * (clampedRiskPct / 100);
  const drawdownAlertDollarDrop = input.accountBalance * (clampedAlertPct / 100);

  const safeTickSize = spec.tickSize > 0 ? spec.tickSize : 0.01;
  const ticksInStopLoss = Math.max(0, input.stopLossDistance) / safeTickSize;
  const baseRiskPerStandardUnit = ticksInStopLoss * spec.tickValuePerUnit;

  const effectiveRiskPerStandardUnit =
    input.liveQuoteConversionRate && input.liveQuoteConversionRate > 0
      ? baseRiskPerStandardUnit / input.liveQuoteConversionRate
      : baseRiskPerStandardUnit;

  const rawUnits =
    effectiveRiskPerStandardUnit > 0 ? dollarRiskAmount / effectiveRiskPerStandardUnit : 0;

  const step = spec.volumeStep > 0 ? spec.volumeStep : 0.01;
  const steppedUnits = Math.floor((rawUnits + 1e-9) / step) * step;
  const calculatedSize = Number(Math.max(0, steppedUnits).toFixed(2));

  const unitLabel =
    spec.category === 'US Micro-Futures'
      ? 'contracts'
      : spec.category === 'Stocks'
      ? 'shares'
      : 'lots';

  return {
    allowedForExport,
    restrictionReason,
    dollarRiskAmount: Number(dollarRiskAmount.toFixed(2)),
    calculatedSize,
    unitLabel,
    drawdownAlertDollarDrop: Number(drawdownAlertDollarDrop.toFixed(2)),
    requiresFifoCompliance: input.browsingEdition === 'US' && spec.requiresFifo,
    requiresCmeDataLicenseWarning: spec.requiresExchangeDataLicense,
  };
}
