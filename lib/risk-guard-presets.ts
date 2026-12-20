export type GoldMacdPresetId =
  | "gold_macd_30m_10m"
  | "gold_macd_1h_2h"
  | "gold_macd_1h_4h";

export type RiskGuardMode = "alert_only" | "hard_stop";

export interface GoldMacdPreset {
  id: GoldMacdPresetId;
  title: string;
  subtitle: string;
  symbol: "XAUUSD";
  indicator: "MACD";
  structureFrame: "M30" | "H2" | "H4";
  entryFrame: "M10" | "H1";
  tpUsd: number;
  slUsd: number;
  plannedR: number;
  badge?: string;
  macdFast: number;
  macdSlow: number;
  macdSignal: number;
}

export const GOLD_MACD_PRESETS: GoldMacdPreset[] = [
  {
    id: "gold_macd_30m_10m",
    title: "30M & 10M Gold MACD Trading",
    subtitle: "Uses closed M30 and M10 bars to confirm momentum before new entries.",
    symbol: "XAUUSD",
    indicator: "MACD",
    structureFrame: "M30",
    entryFrame: "M10",
    tpUsd: 5,
    slUsd: 3,
    plannedR: 1.67,
    badge: "Recommended for testing",
    macdFast: 12,
    macdSlow: 26,
    macdSignal: 9,
  },
  {
    id: "gold_macd_1h_2h",
    title: "1H & 2H Gold MACD Responsive Structure",
    subtitle: "Uses closed H2 and H1 bars to check trend strength before new entries.",
    symbol: "XAUUSD",
    indicator: "MACD",
    structureFrame: "H2",
    entryFrame: "H1",
    tpUsd: 25,
    slUsd: 15,
    plannedR: 1.67,
    macdFast: 12,
    macdSlow: 26,
    macdSignal: 9,
  },
  {
    id: "gold_macd_1h_4h",
    title: "1H & 4H Gold MACD Macro Structure",
    subtitle: "Uses closed H4 and H1 bars for wider swing structure before new entries.",
    symbol: "XAUUSD",
    indicator: "MACD",
    structureFrame: "H4",
    entryFrame: "H1",
    tpUsd: 100,
    slUsd: 20,
    plannedR: 5.0,
    macdFast: 12,
    macdSlow: 26,
    macdSignal: 9,
  },
];

export function detectGoldMacdPreset(
  structureFrame: string,
  entryFrame: string
): GoldMacdPreset {
  const s = structureFrame.toUpperCase();
  const e = entryFrame.toUpperCase();

  if (s === "M30" || e === "M10" || e === "10M") {
    return GOLD_MACD_PRESETS[0];
  }
  if (s === "H4" || e === "H4") {
    return GOLD_MACD_PRESETS[2];
  }
  return GOLD_MACD_PRESETS[1];
}

export function calcPlannedR(tpUsd: number, slUsd: number): string {
  if (!slUsd || slUsd <= 0) return "0.00R";
  return `${(tpUsd / slUsd).toFixed(2)}R`;
}
