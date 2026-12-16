import { z } from "zod";
import { ParsedStrategySchema, RiskManagementSchema } from "@/types/strategy";

// Validate explicit exits before the parser can fill omitted fields with defaults.
export const CanvasRiskSchema = RiskManagementSchema.extend({
  stopLossPips: z.number().int().min(5).max(500),
  takeProfitPips: z.number().int().min(5).max(1000),
  riskAlertPct: z.number().min(1).max(15),
  notifyPopup: z.boolean().default(true),
  notifyPush: z.boolean().default(true),
  notifyEmail: z.boolean().default(false),
}).refine(r => r.notifyPopup || r.notifyPush || r.notifyEmail, {
  message: "Enable at least one MT5 drawdown alert channel.",
});

export const CanvasExportSchema = ParsedStrategySchema.extend({ risk: CanvasRiskSchema })
  .refine(s => s.entryLong.length + s.entryShort.length > 0, {
    message: "Add at least one entry rule.",
  });
