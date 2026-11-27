import { ParsedStrategy, ParsedStrategySchema } from "@/types/strategy";
import { compileMql5 } from "./compileMql5";
import { compilePineV6 } from "./compilePineV6";

export interface ExportedStrategyBundle {
  strategyName: string;
  mql5Filename: string;
  mql5Code: string;
  pineFilename: string;
  pineCode: string;
  validatedSpec: ParsedStrategy;
}

function sanitizeFilename(name: string): string {
  return (
    name
      .trim()
      .replace(/[^a-zA-Z0-9_-]+/g, "_")
      .replace(/^_+|_+$/g, "") || "TradeaiWorkSpace_EA"
  );
}

export function exportStrategy(rawStrategy: unknown): ExportedStrategyBundle {
  const validated = ParsedStrategySchema.parse(rawStrategy);
  const safeBaseName = sanitizeFilename(validated.name);

  return {
    strategyName: validated.name,
    mql5Filename: `${safeBaseName}.mq5`,
    mql5Code: compileMql5(validated),
    pineFilename: `${safeBaseName}_v6.pine`,
    pineCode: compilePineV6(validated),
    validatedSpec: validated,
  };
}       