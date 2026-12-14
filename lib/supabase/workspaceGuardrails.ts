import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";

export const VpsRoutingModeSchema = z.enum(["demo_default", "live_consented"]);
export type VpsRoutingMode = z.infer<typeof VpsRoutingModeSchema>;

export const WorkspaceGuardrailsInputSchema = z.object({
  risk_percent: z.number().min(0.5).max(2.0).default(1.0),
  drawdown_alert_pct: z.number().min(1.0).max(15.0).default(5.0),
  circuit_breaker_alert: z.boolean().default(true),
  vps_routing_mode: VpsRoutingModeSchema.default("demo_default"),
  daily_sma_period: z.number().int().min(5).max(200).default(20),
  daily_rsi_period: z.number().int().min(2).max(100).default(14),
  h4_rsi_period: z.number().int().min(2).max(100).default(14),
  norm_lookback: z.number().int().min(10).max(500).default(50),
  max_sigma_band: z.number().min(1.0).max(4.0).default(2.0),
  atr_period: z.number().int().min(2).max(100).default(14),
  atr_sl_mult: z.number().positive().max(20).default(1.5),
  atr_tp_mult: z.number().positive().max(50).default(3.0),
});

export type WorkspaceGuardrailsInput = z.infer<typeof WorkspaceGuardrailsInputSchema>;

export interface WorkspaceGuardrailsRow extends WorkspaceGuardrailsInput {
  id: string;
  user_id: string;
  created_at: string;
  updated_at: string;
}

export const DEFAULT_WORKSPACE_GUARDRAILS: WorkspaceGuardrailsInput = {
  risk_percent: 1.0,
  drawdown_alert_pct: 5.0,
  circuit_breaker_alert: true,
  vps_routing_mode: "demo_default",
  daily_sma_period: 20,
  daily_rsi_period: 14,
  h4_rsi_period: 14,
  norm_lookback: 50,
  max_sigma_band: 2.0,
  atr_period: 14,
  atr_sl_mult: 1.5,
  atr_tp_mult: 3.0,
};

export async function getWorkspaceGuardrails(
  supabase: SupabaseClient,
  userId: string
): Promise<WorkspaceGuardrailsRow | null> {
  const { data, error } = await supabase
    .from("workspace_guardrails")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load workspace_guardrails: ${error.message}`);
  }

  return data as WorkspaceGuardrailsRow | null;
}

export async function upsertWorkspaceGuardrails(
  supabase: SupabaseClient,
  userId: string,
  input: Partial<WorkspaceGuardrailsInput>
): Promise<WorkspaceGuardrailsRow> {
  const parsed = WorkspaceGuardrailsInputSchema.parse({
    ...DEFAULT_WORKSPACE_GUARDRAILS,
    ...input,
  });

  const { data, error } = await supabase
    .from("workspace_guardrails")
    .upsert(
      {
        user_id: userId,
        ...parsed,
      },
      { onConflict: "user_id" }
    )
    .select("*")
    .single();

  if (error) {
    throw new Error(`Failed to save workspace_guardrails: ${error.message}`);
  }

  return data as WorkspaceGuardrailsRow;
}