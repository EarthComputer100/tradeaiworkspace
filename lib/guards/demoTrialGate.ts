export interface DemoTrialTelemetry {
  demoStartedAt?: string | Date | null;
  closedDemoTrades: number;
  maxDemoDrawdownPct: number;
  drawdownAlertCapPct: number;
  criticalErrorsCount: number;
  liveConsentAcknowledged: boolean;
}

export interface DemoTrialPolicy {
  minDemoDays: number;
  minClosedTrades: number;
  maxAllowedDrawdownPct: number;
}

export interface DemoTrialEvaluation {
  eligibleForLiveBridge: boolean;
  routingMode: "demo_default" | "live_consented";
  daysElapsed: number;
  checks: {
    timeRequirementMet: boolean;
    tradeSampleMet: boolean;
    guardrailStabilityMet: boolean;
    consentAcknowledged: boolean;
  };
  remaining: {
    daysRemaining: number;
    tradesRemaining: number;
  };
  reasons: string[];
}

export const DEFAULT_DEMO_TRIAL_POLICY: DemoTrialPolicy = {
  minDemoDays: 14,
  minClosedTrades: 30,
  maxAllowedDrawdownPct: 15,
};

export function evaluateDemoTrialGate(
  telemetry: DemoTrialTelemetry,
  policy: DemoTrialPolicy = DEFAULT_DEMO_TRIAL_POLICY,
  now: Date = new Date()
): DemoTrialEvaluation {
  const startedAt = telemetry.demoStartedAt ? new Date(telemetry.demoStartedAt) : null;
  const validStart = startedAt && !Number.isNaN(startedAt.getTime());

  const msPerDay = 1000 * 60 * 60 * 24;
  const daysElapsed = validStart
    ? Math.max(0, Math.floor((now.getTime() - startedAt.getTime()) / msPerDay))
    : 0;

  const timeRequirementMet = daysElapsed >= policy.minDemoDays;
  const tradeSampleMet = telemetry.closedDemoTrades >= policy.minClosedTrades;

  const effectiveDrawdownCap = Math.min(
    policy.maxAllowedDrawdownPct,
    Math.max(1, telemetry.drawdownAlertCapPct || policy.maxAllowedDrawdownPct)
  );

  const guardrailStabilityMet = Boolean(
    validStart &&
      telemetry.criticalErrorsCount === 0 &&
      telemetry.maxDemoDrawdownPct <= effectiveDrawdownCap
  );

  const consentAcknowledged = Boolean(telemetry.liveConsentAcknowledged);

  const eligibleForLiveBridge =
    timeRequirementMet && tradeSampleMet && guardrailStabilityMet;

  const routingMode: "demo_default" | "live_consented" =
    eligibleForLiveBridge && consentAcknowledged
      ? "live_consented"
      : "demo_default";

  const reasons: string[] = [];
  if (!validStart || !timeRequirementMet) {
    reasons.push(
      `Complete at least ${policy.minDemoDays} demo days (${daysElapsed}/${policy.minDemoDays} elapsed).`
    );
  }
  if (!tradeSampleMet) {
    reasons.push(
      `Record at least ${policy.minClosedTrades} closed demo trades (${telemetry.closedDemoTrades}/${policy.minClosedTrades} completed).`
    );
  }
  if (!guardrailStabilityMet) {
    if (!validStart) {
      reasons.push("Start a tracked demo trial session before requesting live routing.");
    }
    if (telemetry.criticalErrorsCount > 0) {
      reasons.push(
        `Resolve ${telemetry.criticalErrorsCount} critical execution/telemetry error(s) on demo first.`
      );
    }
    if (telemetry.maxDemoDrawdownPct > effectiveDrawdownCap) {
      reasons.push(
        `Demo peak drawdown (${telemetry.maxDemoDrawdownPct.toFixed(2)}%) exceeded the ${effectiveDrawdownCap.toFixed(2)}% guardrail limit.`
      );
    }
  }
  if (eligibleForLiveBridge && !consentAcknowledged) {
    reasons.push("Acknowledge non-custodial live-routing terms to switch from demo_default.");
  }

  return {
    eligibleForLiveBridge,
    routingMode,
    daysElapsed,
    checks: {
      timeRequirementMet,
      tradeSampleMet,
      guardrailStabilityMet,
      consentAcknowledged,
    },
    remaining: {
      daysRemaining: Math.max(0, policy.minDemoDays - daysElapsed),
      tradesRemaining: Math.max(0, policy.minClosedTrades - telemetry.closedDemoTrades),
    },
    reasons,
  };
}