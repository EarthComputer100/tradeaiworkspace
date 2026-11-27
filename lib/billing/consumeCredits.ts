import { createClient } from "@/lib/supabase/server";
import { ACTION_CREDIT_COSTS } from "./creditCatalog";

export async function consumeActionCredits(
  userId: string,
  action: keyof typeof ACTION_CREDIT_COSTS,
  metadata: Record<string, unknown> = {}
) {
  const supabase = await createClient();
  const cost = ACTION_CREDIT_COSTS[action];

  const { data, error } = await supabase.rpc("deduct_user_credits", {
    p_user_id: userId,
    p_cost: cost,
    p_event_type: action,
    p_metadata: metadata,
  });

  if (error || !data?.[0]?.success) {
    return {
      ok: false as const,
      reason: data?.[0]?.error_code ?? "CREDIT_DEDUCTION_FAILED",
    };
  }

  return {
    ok: true as const,
    remainingMonthly: data[0].remaining_monthly as number,
    remainingTopup: data[0].remaining_topup as number,
  };
}