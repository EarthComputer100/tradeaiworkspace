import { CanvasExportSchema } from "@/lib/guards/canvasRisk";
import type { ParsedStrategy } from "@/types/strategy";
import { compileMql5, type AdvancedStrategyConfig } from "./compileMql5";
import { compilePineV6 } from "./compilePineV6";
import {
  calibrateAdxVolatilityThreshold,
  type AdxCalibrationResult,
} from "./adxRegimeCalibrator";

export interface ExportStrategyOptions {
  riskAversionEnabled?: boolean;
  adxHistory?: {
    h4?: number[];
    h1?: number[];
  };
  advancedConfig?: AdvancedStrategyConfig;
}

export interface ExportedStrategyBundle {
  strategyName: string;
  mql5Filename: string;
  mql5Code: string;
  pineFilename: string;
  pineCode: string;
  validatedSpec: ParsedStrategy;
  riskAversionEnabled: boolean;
  calibratedAdx: {
    h4: AdxCalibrationResult;
    h1: AdxCalibrationResult;
  };
  advancedConfig?: AdvancedStrategyConfig;
}

function sanitizeFilename(name: string): string {
  return (
    name
      .trim()
      .replace(/[^a-zA-Z0-9_-]+/g, "_")
      .replace(/^_+|_+$/g, "") || "TradeaiWorkSpace_EA"
  );
}

export function exportStrategy(
  rawStrategy: unknown,
  options?: ExportStrategyOptions
): ExportedStrategyBundle {
  const validated = CanvasExportSchema.parse(rawStrategy);
  const safeBaseName = sanitizeFilename(validated.name);
  const riskAversionEnabled =
    typeof options?.riskAversionEnabled === "boolean"
      ? options.riskAversionEnabled
      : true;

  const h4Adx = calibrateAdxVolatilityThreshold({
    timeframe: "H4",
    baseThreshold: 35,
    recentAdxValues: options?.adxHistory?.h4,
  });

  const h1Adx = calibrateAdxVolatilityThreshold({
    timeframe: "H1",
    baseThreshold: 50,
    recentAdxValues: options?.adxHistory?.h1,
  });

  const compilerOptions = {
    riskAversionEnabled,
    calibratedAdx: {
      h4Threshold: h4Adx.recommendedThreshold,
      h1Threshold: h1Adx.recommendedThreshold,
    },
    advancedConfig: options?.advancedConfig,
  };

  return {
    strategyName: validated.name,
    mql5Filename: `${safeBaseName}.mq5`,
    mql5Code: compileMql5(validated, compilerOptions),
    pineFilename: `${safeBaseName}_v6.pine`,
    pineCode: compilePineV6(validated, compilerOptions),
    validatedSpec: validated,
    riskAversionEnabled,
    calibratedAdx: {
      h4: h4Adx,
      h1: h1Adx,
    },
    advancedConfig: options?.advancedConfig,
  };
}