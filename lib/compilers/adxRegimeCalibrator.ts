export interface AdxCalibrationInput {
  timeframe: "H4" | "H1";
  baseThreshold: number;
  recentAdxValues?: number[];
  minThreshold?: number;
  maxThreshold?: number;
}

export interface AdxCalibrationResult {
  recommendedThreshold: number;
  regimeLabel: "quiet" | "normal" | "elevated" | "extreme";
  sampleCount: number;
}

function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  const idx = (sorted.length - 1) * p;
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  if (lo === hi) return sorted[lo];
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (idx - lo);
}

export function calibrateAdxVolatilityThreshold(
  input: AdxCalibrationInput
): AdxCalibrationResult {
  const floor = input.minThreshold ?? (input.timeframe === "H4" ? 25 : 35);
  const ceiling = input.maxThreshold ?? (input.timeframe === "H4" ? 55 : 70);
  const clamp = (v: number) => Math.min(ceiling, Math.max(floor, v));

  const series = (input.recentAdxValues ?? []).filter(
    (v) => typeof v === "number" && Number.isFinite(v) && v >= 0
  );

  if (series.length < 10) {
    const baseline = Number(clamp(input.baseThreshold).toFixed(1));
    return {
      recommendedThreshold: baseline,
      regimeLabel: "normal",
      sampleCount: series.length,
    };
  }

  const mean = series.reduce((acc, v) => acc + v, 0) / series.length;
  const variance =
    series.reduce((acc, v) => acc + (v - mean) ** 2, 0) / series.length;
  const stdDev = Math.sqrt(variance);

  const sorted = [...series].sort((a, b) => a - b);
  const p75 = percentile(sorted, 0.75);
  const p85 = percentile(sorted, 0.85);

  const dispersionAnchor = mean + stdDev * 0.75;
  const percentileAnchor = input.timeframe === "H1" ? p85 : p75;
  const blended =
    input.baseThreshold * 0.4 + dispersionAnchor * 0.3 + percentileAnchor * 0.3;

  const recommendedThreshold = Number(clamp(blended).toFixed(1));

  let regimeLabel: AdxCalibrationResult["regimeLabel"] = "normal";
  if (mean < input.baseThreshold * 0.75) {
    regimeLabel = "quiet";
  } else if (recommendedThreshold > input.baseThreshold + 6) {
    regimeLabel = "extreme";
  } else if (recommendedThreshold > input.baseThreshold + 2) {
    regimeLabel = "elevated";
  }

  return {
    recommendedThreshold,
    regimeLabel,
    sampleCount: series.length,
  };
}