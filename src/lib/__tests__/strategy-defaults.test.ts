import { describe, it, expect } from "vitest";
import {
  StrategyConfigSchema,
  RiskGuardSchema,
  DEFAULT_XAUUSD_CONFIG,
  XAUUSD_MTF_PRESETS,
  TIMEFRAMES,
  shouldEmitPineMaxDrawdown,
} from "../strategy-defaults";

describe("XAUUSD MTF Presets", () => {
  it("exposes distinct 1H/2H and 1H/4H presets", () => {
    const ids = XAUUSD_MTF_PRESETS.map((p) => p.id);
    expect(ids).toEqual(["xauusd_1h_2h", "xauusd_1h_4h"]);

    const h2Preset = XAUUSD_MTF_PRESETS.find((p) => p.id === "xauusd_1h_2h");
    const h4Preset = XAUUSD_MTF_PRESETS.find((p) => p.id === "xauusd_1h_4h");

    expect(h2Preset?.structureFrame).toBe("H2");
    expect(h2Preset?.entryFrame).toBe("H1");
    expect(h2Preset?.label).toBe("XAUUSD 1H / 2H");

    expect(h4Preset?.structureFrame).toBe("H4");
    expect(h4Preset?.entryFrame).toBe("H1");
    expect(h4Preset?.label).toBe("XAUUSD 1H / 4H");
  });

  it("includes H2 in supported timeframes", () => {
    expect(TIMEFRAMES).toContain("H2");
  });
});

describe("RiskGuard 2-Option Mode", () => {
  it("defaults to alert_only and does not emit Pine max_drawdown halt", () => {
    const parsed = RiskGuardSchema.parse({});
    expect(parsed.mode).toBe("alert_only");
    expect(parsed.liveHardStopConsent).toBe(false);
    expect(shouldEmitPineMaxDrawdown(parsed.mode)).toBe(false);
  });

  it("supports hard_stop and emits Pine max_drawdown halt", () => {
    const parsed = RiskGuardSchema.parse({
      mode: "hard_stop",
      dailyLossPct: 5,
      maxDrawdownPct: 10,
      liveHardStopConsent: true,
    });
    expect(parsed.mode).toBe("hard_stop");
    expect(shouldEmitPineMaxDrawdown(parsed.mode)).toBe(true);
  });

  it("rejects unknown RiskGuard modes", () => {
    const result = RiskGuardSchema.safeParse({ mode: "auto_close_all" });
    expect(result.success).toBe(false);
  });
});

describe("StrategyConfigSchema", () => {
  it("accepts the default XAUUSD 1H/2H alert_only configuration", () => {
    const parsed = StrategyConfigSchema.safeParse(DEFAULT_XAUUSD_CONFIG);
    expect(parsed.success).toBe(true);
  });

  it("accepts XAUUSD 1H/4H with hard_stop RiskGuard", () => {
    const parsed = StrategyConfigSchema.safeParse({
      ...DEFAULT_XAUUSD_CONFIG,
      presetId: "xauusd_1h_4h",
      structureFrame: "H4",
      frame: "H1",
      riskGuard: {
        ...DEFAULT_XAUUSD_CONFIG.riskGuard,
        mode: "hard_stop",
        liveHardStopConsent: true,
      },
    });
    expect(parsed.success).toBe(true);
  });

  it("rejects invalid strategy parameters", () => {
    const invalidCases = [
      { stop: 0 },
      { risk: 101 },
      { fast: 200 },
      { atr: -1 },
      { start: 24 },
      { symbol: "@" },
      { fee: -2 },
    ];

    for (const patch of invalidCases) {
      const result = StrategyConfigSchema.safeParse({
        ...DEFAULT_XAUUSD_CONFIG,
        ...patch,
      });
      expect(result.success).toBe(false);
    }
  });
});
