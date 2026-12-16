import { z } from "zod";

const fields = { drawdownAlertPct: z.number().min(1).max(15).optional() };
const configSchema = z.looseObject({
  ...fields,
  riskGuardrails: z.looseObject(fields).optional(),
  executionGuards: z.looseObject(fields).optional(),
  drawdownGuardrail: z.looseObject({ alertPctDefault: fields.drawdownAlertPct }).optional(),
});

export function presetWithAlerts(input: unknown) {
  const config = configSchema.parse(input);
  const drawdownAlertPct = config.riskGuardrails?.drawdownAlertPct ??
    config.drawdownAlertPct ?? config.executionGuards?.drawdownAlertPct ??
    config.drawdownGuardrail?.alertPctDefault ?? 5;
  const alerts = { drawdownAlertPct, drawdownAction: "alert_only" as const };
  return {
    ...config,
    ...alerts,
    executionGuards: { ...config.executionGuards, ...alerts },
    riskGuardrails: { ...config.executionGuards, ...config.riskGuardrails, ...alerts },
  };
}
