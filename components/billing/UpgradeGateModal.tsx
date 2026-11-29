'use client';

import React, { useState } from 'react';
import {
  SUBSCRIPTION_TIERS,
  type SubscriptionTierId,
} from '@/lib/billing/tier-gating';

interface UpgradeGateModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTier: SubscriptionTierId;
  recommendedTier?: SubscriptionTierId;
  gateReason?: string;
  onSelectPreviewTier?: (tier: SubscriptionTierId) => void;
}

export function UpgradeGateModal({
  isOpen,
  onClose,
  currentTier,
  recommendedTier = 'pro_29',
  gateReason,
  onSelectPreviewTier,
}: UpgradeGateModalProps) {
  const [loadingTier, setLoadingTier] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleCheckout = async (tierId: SubscriptionTierId) => {
    if (tierId === 'free') {
      onClose();
      return;
    }

    setLoadingTier(tierId);
    try {
      const res = await fetch('/api/billing/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tier: tierId }),
      });
      const data = await res.json();
      if (data?.url) {
        window.location.href = data.url;
        return;
      }
    } catch {
      // Fallback to preview mode if Stripe keys are not yet configured in local env
    } finally {
      setLoadingTier(null);
    }

    if (onSelectPreviewTier) {
      onSelectPreviewTier(tierId);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0D10]/85 p-4 backdrop-blur-sm">
      <div className="w-full max-w-5xl rounded-xl border border-[#2A2F38] bg-[#14171C] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#2A2F38] bg-[#181B20] px-6 py-4">
          <div>
            <div className="text-[11px] font-semibold tracking-wider text-[#2EBD85] uppercase">
              TradeaiWorkSpace · Non-Custodial SaaS Plans
            </div>
            <h2 className="mt-0.5 text-lg font-semibold text-white">
              Unlock Your Strategy Development Tier
            </h2>
            {gateReason && (
              <p className="mt-1 text-xs text-[#D99B26]">{gateReason}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-[#2A2F38] bg-[#121417] px-2.5 py-1.5 text-xs text-[#94A3B8] hover:text-white"
          >
            ✕
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 p-6 md:grid-cols-4">
          {(Object.keys(SUBSCRIPTION_TIERS) as SubscriptionTierId[]).map((key) => {
            const tier = SUBSCRIPTION_TIERS[key];
            const isCurrent = currentTier === key;
            const isHighlighted = recommendedTier === key;

            return (
              <div
                key={key}
                className={`flex flex-col justify-between rounded-xl border p-4 ${
                  isHighlighted
                    ? 'border-[#2EBD85] bg-[#181B20]'
                    : 'border-[#2A2F38] bg-[#121417]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span
                      className="text-xs font-semibold uppercase"
                      style={{ color: tier.badgeColor }}
                    >
                      {tier.name}
                    </span>
                    {isHighlighted && (
                      <span className="rounded bg-[#2EBD85]/15 px-1.5 py-0.5 text-[9px] font-semibold text-[#2EBD85]">
                        RECOMMENDED
                      </span>
                    )}
                  </div>

                  <div className="mt-2 flex items-baseline gap-1">
                    <span className="font-mono text-2xl font-bold text-white">
                      ${tier.priceMonthlyUsd}
                    </span>
                    <span className="text-xs text-[#64748B]">/ month</span>
                  </div>

                  <div className="mt-1 font-mono text-[11px] text-[#38BDF8]">
                    {tier.includedCredits} Credits / mo
                  </div>

                  <p className="mt-2 text-[11px] leading-relaxed text-[#94A3B8]">
                    {tier.tagline}
                  </p>

                  <ul className="mt-3 space-y-1.5 border-t border-[#2A2F38] pt-3 text-[11px] text-[#CBD5E1]">
                    {tier.highlights.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span className="text-[#2EBD85]">✓</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  disabled={isCurrent || loadingTier === key}
                  onClick={() => handleCheckout(key)}
                  className={`mt-5 w-full rounded-lg py-2 text-xs font-semibold transition-colors ${
                    isCurrent
                      ? 'border border-[#2A2F38] bg-[#181B20] text-[#64748B] cursor-default'
                      : isHighlighted
                        ? 'bg-[#2EBD85] text-[#0B0D10] hover:bg-[#34D399]'
                        : 'border border-[#2A2F38] bg-[#181B20] text-white hover:border-[#2EBD85]/60'
                  }`}
                >
                  {isCurrent
                    ? 'Current Plan'
                    : loadingTier === key
                      ? 'Connecting Stripe...'
                      : key === 'free'
                        ? 'Continue Free'
                        : `Upgrade to $${tier.priceMonthlyUsd}/mo`}
                </button>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#2A2F38] bg-[#121417] px-6 py-3 text-[11px] text-[#94A3B8]">
          <span>
            Need extra AI extractions? On-demand Workspace Credit Top-Ups are available on any active plan.
          </span>
          <span className="font-mono text-[10px] text-[#64748B]">
            Stripe Billing · Cancel Anytime
          </span>
        </div>
      </div>
    </div>
  );
}