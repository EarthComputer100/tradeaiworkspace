import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import {
  ACTION_COST_CATALOG,
  hasTierAccess,
  type MeteredActionType,
} from '@/lib/credits-config';

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const actionType = body?.actionType as MeteredActionType;
    const metadata = typeof body?.metadata === 'object' && body.metadata !== null ? body.metadata : {};

    const spec = ACTION_COST_CATALOG[actionType];
    if (!spec) {
      return NextResponse.json({ error: 'Invalid metered action type' }, { status: 400 });
    }

    // 1. Verify subscription tier entitlement
    const { data: workspace, error: wsError } = await supabase
      .from('user_workspaces')
      .select('plan_tier, credits_balance')
      .eq('user_id', user.id)
      .single();

    if (wsError || !workspace) {
      return NextResponse.json({ error: 'Workspace not found' }, { status: 404 });
    }

    if (!hasTierAccess(workspace.plan_tier, spec.minTier)) {
      return NextResponse.json(
        {
          error: 'TIER_UPGRADE_REQUIRED',
          requiredTier: spec.minTier,
          currentTier: workspace.plan_tier,
        },
        { status: 403 }
      );
    }

    // 2. Skip RPC deduction if action is included at 0 credits for this tier
    if (spec.creditCost === 0) {
      return NextResponse.json({
        ok: true,
        creditsDeducted: 0,
        remainingCredits: workspace.credits_balance,
      });
    }

    // 3. Atomic credit deduction & cost logging via Supabase RPC
    const { data: newBalance, error: rpcError } = await supabase.rpc('consume_workspace_credits', {
      p_action_type: actionType,
      p_credit_cost: spec.creditCost,
      p_estimated_usd: spec.estimatedComputeUsd,
      p_metadata: metadata,
    });

    if (rpcError) {
      if (rpcError.message.includes('INSUFFICIENT_WORKSPACE_CREDITS')) {
        return NextResponse.json(
          {
            error: 'INSUFFICIENT_WORKSPACE_CREDITS',
            requiredCredits: spec.creditCost,
            currentCredits: workspace.credits_balance,
          },
          { status: 402 }
        );
      }
      return NextResponse.json({ error: rpcError.message }, { status: 500 });
    }

    return NextResponse.json({
      ok: true,
      creditsDeducted: spec.creditCost,
      remainingCredits: newBalance,
    });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}