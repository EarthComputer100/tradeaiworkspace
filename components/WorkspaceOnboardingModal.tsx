'use client';

import React, { useState, useEffect} from 'react';
import { createClient } from '@/utils/supabase/client'; // Adjust to your Supabase client path
import { upsertWorkspaceGuardrails } from '@/lib/supabase/workspaceGuardrails';

type DeploymentMode = 'self_hosted_export' | 'managed_vps';

interface WorkspaceOnboardingModalProps {
  userId: string;
  isOpen: boolean;
  onComplete: (deploymentMode: DeploymentMode) => void;
}

const OBJECTIVE_OPTIONS = [
  { id: 'capital_preservation', label: 'Capital preservation & drawdown control' },
  { id: 'trend_following', label: 'Automated trend-following execution' },
  { id: 'supplemental_workflow', label: 'Supplemental systematic trading workflow' },
  { id: 'prototyping_backtesting', label: 'Strategy prototyping & backtesting' },
];

export default function WorkspaceOnboardingModal({
  userId,
  isOpen,
  onComplete,
}: WorkspaceOnboardingModalProps) {
  const supabase = createClient();

  // Intake state
  const [selectedTags, setSelectedTags] = useState<string[]>(['capital_preservation']);
  const [hasOther, setHasOther] = useState(false);
  const [otherText, setOtherText] = useState('');

  // Deployment & Risk state
  const [deploymentMode, setDeploymentMode] = useState<DeploymentMode>('managed_vps');
  const [riskPct, setRiskPct] = useState<number>(1.0);
  const [drawdownAlertPct, setDrawdownAlertPct] = useState<number>(5.0);

  // Circuit Breaker & Friction Modal state
  const [circuitBreakerEnabled, setCircuitBreakerEnabled] = useState<boolean>(true);
  const [showFrictionModal, setShowFrictionModal] = useState<boolean>(false);
  const [frictionAcknowledged, setFrictionAcknowledged] = useState<boolean>(false);
  const [disabledAt, setDisabledAt] = useState<string | null>(null);

  // Submission state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !userId) return;
    let active = true;

    supabase
      .from('workspace_guardrails')
      .select('risk_percent, drawdown_alert_pct, circuit_breaker_alert, vps_routing_mode')
      .eq('user_id', userId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!active || error || !data) return;
        if (typeof data.risk_percent === 'number') setRiskPct(data.risk_percent);
        if (typeof data.drawdown_alert_pct === 'number') setDrawdownAlertPct(data.drawdown_alert_pct);
        if (typeof data.circuit_breaker_alert === 'boolean') {
          setCircuitBreakerEnabled(data.circuit_breaker_alert);
        }
        if (data.vps_routing_mode === 'live_consented') {
          setDeploymentMode('managed_vps');
        } else if (data.vps_routing_mode === 'demo_default') {
          setDeploymentMode('self_hosted_export');
        }
      });

    return () => {
      active = false;
    };
  }, [isOpen, userId, supabase]);

  if (!isOpen) return null;

  const toggleTag = (tagId: string) => {
    setSelectedTags((prev) =>
      prev.includes(tagId) ? prev.filter((id) => id !== tagId) : [...prev, tagId]
    );
  };

  // Intercept attempts to uncheck the Circuit Breaker
  const handleCircuitBreakerChange = (nextChecked: boolean) => {
    if (!nextChecked) {
      setFrictionAcknowledged(false);
      setShowFrictionModal(true);
    } else {
      setCircuitBreakerEnabled(true);
      setDisabledAt(null);
    }
  };

  const confirmDisableCircuitBreaker = () => {
    if (!frictionAcknowledged) return;
    setCircuitBreakerEnabled(false);
    setDisabledAt(new Date().toISOString());
    setShowFrictionModal(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg(null);

    const clampedRiskPct = Number(Math.min(2.0, Math.max(0.5, riskPct)).toFixed(2));
    const clampedDrawdownPct = Number(Math.min(15.0, Math.max(1.0, drawdownAlertPct)).toFixed(2));
    const finalTags = hasOther ? [...selectedTags, 'other'] : selectedTags;

    const { error: prefsError } = await supabase.from('workspace_preferences').upsert(
      {
        user_id: userId,
        objective_tags: finalTags,
        objective_other: hasOther && otherText.trim() ? otherText.trim() : null,
        deployment_mode: deploymentMode,
        default_risk_pct: clampedRiskPct,
        drawdown_alert_pct: clampedDrawdownPct,
        circuit_breaker_enabled: circuitBreakerEnabled,
        circuit_breaker_disabled_at: circuitBreakerEnabled ? null : disabledAt,
        circuit_breaker_ack_version: circuitBreakerEnabled ? null : 'v1_non_custodial_ack',
        onboarding_completed: true,
      },
      { onConflict: 'user_id' }
    );

    if (prefsError) {
      setIsSubmitting(false);
      setErrorMsg(prefsError.message);
      return;
    }

    try {
      await upsertWorkspaceGuardrails(supabase, userId, {
        risk_percent: clampedRiskPct,
        drawdown_alert_pct: clampedDrawdownPct,
        circuit_breaker_alert: circuitBreakerEnabled,
        vps_routing_mode: deploymentMode === 'managed_vps' ? 'live_consented' : 'demo_default',
      });
    } catch (guardrailErr) {
      setIsSubmitting(false);
      setErrorMsg(
        guardrailErr instanceof Error
          ? guardrailErr.message
          : 'Failed to save workspace guardrails'
      );
      return;
    }

    setIsSubmitting(false);
    onComplete(deploymentMode);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
      {/* Main Onboarding Modal */}
      <div className="w-full max-w-2xl rounded-xl border border-slate-800 bg-slate-900 text-slate-100 shadow-2xl overflow-hidden">
        <div className="border-b border-slate-800 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-white">Configure Your Workspace Defaults</h2>
            <p className="text-xs text-slate-400">
              Used strictly to pre-fill software defaults, risk guardrails, and alert thresholds.
            </p>
          </div>
          <span className="rounded-full bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 text-xs font-medium text-emerald-400">
            Non-Custodial Setup
          </span>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[82vh] overflow-y-auto">
          {/* 1. Objective Summary Checkboxes + Other */}
          <div className="space-y-2.5">
            <label className="block text-sm font-medium text-slate-200">
              1. Tell us about your trading workflow objective
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {OBJECTIVE_OPTIONS.map((option) => (
                <label
                  key={option.id}
                  className="flex items-start gap-2.5 rounded-lg border border-slate-800 bg-slate-950/60 p-3 cursor-pointer hover:border-slate-700"
                >
                  <input
                    type="checkbox"
                    checked={selectedTags.includes(option.id)}
                    onChange={() => toggleTag(option.id)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-700 bg-slate-900 text-emerald-500 focus:ring-emerald-500"
                  />
                  <span className="text-xs text-slate-300">{option.label}</span>
                </label>
              ))}
            </div>

            {/* Other Checkbox + Blank Space */}
            <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3 space-y-2">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasOther}
                  onChange={(e) => setHasOther(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-700 bg-slate-900 text-emerald-500 focus:ring-emerald-500"
                />
                <span className="text-xs text-slate-300">Other (specify below)</span>
              </label>
              {hasOther && (
                <input
                  type="text"
                  value={otherText}
                  onChange={(e) => setOtherText(e.target.value)}
                  placeholder="Describe your specific workflow or automation goal..."
                  className="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                />
              )}
            </div>
          </div>

          {/* 2. 2-Choice Deployment Mode */}
          <div className="space-y-2.5">
            <label className="block text-sm font-medium text-slate-200">
              2. How do you want to run your strategies?
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Choice 1: Self-Hosted */}
              <button
                type="button"
                onClick={() => setDeploymentMode('self_hosted_export')}
                className={`text-left rounded-lg border p-3.5 transition ${
                  deploymentMode === 'self_hosted_export'
                    ? 'border-emerald-500 bg-emerald-500/10'
                    : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-semibold text-white">Self-Hosted Code Export</span>
                  <span className="text-[11px] text-slate-400">Included</span>
                </div>
                <p className="text-xs text-slate-300">
                  I have a PC and can run the robot on my own (MQL5 / Pine Script v6 export).
                </p>
              </button>

              {/* Choice 2: Managed VPS */}
              <button
                type="button"
                onClick={() => setDeploymentMode('managed_vps')}
                className={`text-left rounded-lg border p-3.5 transition ${
                  deploymentMode === 'managed_vps'
                    ? 'border-emerald-500 bg-emerald-500/10'
                    : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-semibold text-white">Managed 24/7 Cloud VPS</span>
                  <span className="text-[11px] font-medium text-emerald-400">$20 / mo</span>
                </div>
                <p className="text-xs text-slate-300">
                  Use TradeaiWorkSpace VPS host and run it 24/7 without keeping a laptop on.
                </p>
              </button>
            </div>
          </div>

          {/* 3. Risk Caps & Drawdown Circuit Breaker */}
          <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-4 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Max Risk Per Trade (0.5% - 2.0%)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0.5"
                  max="2.0"
                  value={riskPct}
                  onChange={(e) => setRiskPct(parseFloat(e.target.value) || 1.0)}
                  className="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Drawdown Alert Threshold (1% - 15%)
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="1.0"
                  max="15.0"
                  value={drawdownAlertPct}
                  onChange={(e) => setDrawdownAlertPct(parseFloat(e.target.value) || 5.0)}
                  className="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm text-white"
                />
              </div>
            </div>

            {/* Circuit Breaker Toggle */}
            <div className="pt-2 border-t border-slate-800 flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-white">
                    Drawdown Circuit Breaker Alert & Entry Pause
                  </span>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
                      circuitBreakerEnabled
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : 'bg-amber-500/20 text-amber-400'
                    }`}
                  >
                    {circuitBreakerEnabled ? 'ENABLED' : 'DISABLED'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Pauses new entries and alerts you at {drawdownAlertPct}% drawdown. Never closes existing open positions.
                </p>
              </div>
              <input
                type="checkbox"
                checked={circuitBreakerEnabled}
                onChange={(e) => handleCircuitBreakerChange(e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-slate-700 bg-slate-900 text-emerald-500 focus:ring-emerald-500 cursor-pointer"
              />
            </div>
          </div>

          {/* 4. Reputable Education Hub Link & Liability Footer */}
          <div className="rounded-lg border border-slate-800/80 bg-slate-900/50 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <p className="text-[11px] text-slate-400">
              New to systematic trading? Review market mechanics and volatility guides from{' '}
              <a
                href="/education-hub"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-400 underline hover:text-emerald-300"
              >
                CME Group, CFTC &amp; TradingView Docs
              </a>
              .
            </p>
          </div>

          {errorMsg && (
            <p className="text-xs text-rose-400 bg-rose-950/40 border border-rose-800 rounded p-2">
              {errorMsg}
            </p>
          )}

          <div className="space-y-2 pt-1">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 px-4 py-2.5 text-sm font-semibold text-slate-950 transition"
            >
              {isSubmitting ? 'Saving Workspace Defaults...' : 'Save & Launch Workspace'}
            </button>
            <p className="text-[11px] text-center text-slate-500">
              Software configuration only: TradeaiWorkSpace provides non-custodial automation tools and does not provide financial or investment advice.
            </p>
          </div>
        </form>
      </div>

      {/* High-Visibility Circuit Breaker Friction Modal */}
      {showFrictionModal && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-md rounded-xl border border-amber-500/50 bg-slate-900 p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-2 text-amber-400">
              <span className="text-lg">โ ๏ธ</span>
              <h3 className="text-base font-semibold text-white">
                Disable Drawdown Circuit Breaker?
              </h3>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Disabling the Drawdown Circuit Breaker stops the system from pausing new trade execution or alerting you when your account equity drops past your threshold.
            </p>

            <div className="rounded-lg border border-slate-800 bg-slate-950 p-3 text-xs text-slate-300">
              <strong className="text-white">Important Notice:</strong> Whether enabled or disabled, this circuit breaker{' '}
              <span className="underline">never closes your open positions</span>. Existing trades remain governed solely by your broker-side Stop Loss and Take Profit orders.
            </div>

            <label className="flex items-start gap-2.5 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={frictionAcknowledged}
                onChange={(e) => setFrictionAcknowledged(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-700 bg-slate-900 text-amber-500 focus:ring-amber-500"
              />
              <span className="text-xs text-slate-200">
                I understand and accept full responsibility for unmonitored drawdown alerts.
              </span>
            </label>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowFrictionModal(false)}
                className="rounded-lg bg-emerald-500 hover:bg-emerald-400 px-4 py-2 text-xs font-semibold text-slate-950"
              >
                Keep Enabled
              </button>
              <button
                type="button"
                disabled={!frictionAcknowledged}
                onClick={confirmDisableCircuitBreaker}
                className="rounded-lg border border-amber-500/50 bg-amber-500/10 hover:bg-amber-500/20 disabled:opacity-40 px-4 py-2 text-xs font-medium text-amber-300"
              >
                Confirm Disable
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}