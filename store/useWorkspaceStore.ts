"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { RegionalEdition } from "@/config/instruments";

export type VerificationStatus = "UNVERIFIED" | "SELF_DECLARED" | "VERIFIED";

interface WorkspaceState {
  scopeFrozenV1: boolean;
  browsingEdition: RegionalEdition;
  verifiedCountryCode: string | null; // null = default restricted export
  verificationStatus: VerificationStatus;
  canActivatePayments: boolean; // Gated until Paddle written AUP approval
  accountBalance: number;
  riskPercent: number; // 0.25% - 5.0%
  stopLossDistance: number;
  drawdownAlertPercent: number; // 1% - 15% informational alert only
  _hasHydrated: boolean;
  setBrowsingEdition: (edition: RegionalEdition) => void;
  setAccountBalance: (balance: number) => void;
  setRiskPercent: (risk: number) => void;
  setStopLossDistance: (sl: number) => void;
  setDrawdownAlertPercent: (dd: number) => void;
  setVerifiedResidency: (countryCode: string | null, status: VerificationStatus) => void;
  setHasHydrated: (hydrated: boolean) => void;
}

export const useWorkspaceStore = create<WorkspaceState>()(
  persist(
    (set) => ({
      scopeFrozenV1: true,
      browsingEdition: "GLOBAL",
      verifiedCountryCode: null,
      verificationStatus: "UNVERIFIED",
      canActivatePayments: false,
      accountBalance: 10000,
      riskPercent: 1.0,
      stopLossDistance: 50,
      drawdownAlertPercent: 5,
      _hasHydrated: false,
      setBrowsingEdition: (browsingEdition) => set({ browsingEdition }),
      setAccountBalance: (accountBalance) => set({ accountBalance: Math.max(0, accountBalance) }),
      setRiskPercent: (riskPercent) => set({ riskPercent: Math.min(5, Math.max(0.1, riskPercent)) }),
      setStopLossDistance: (stopLossDistance) => set({ stopLossDistance: Math.max(0.01, stopLossDistance) }),
      setDrawdownAlertPercent: (drawdownAlertPercent) =>
        set({ drawdownAlertPercent: Math.min(15, Math.max(1, drawdownAlertPercent)) }),
      setVerifiedResidency: (verifiedCountryCode, verificationStatus) =>
        set({ verifiedCountryCode, verificationStatus }),
      setHasHydrated: (hydrated) => set({ _hasHydrated: hydrated }),
    }),
    {
      name: "tradeaiworkspace-workspace-v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        browsingEdition: state.browsingEdition,
        accountBalance: state.accountBalance,
        riskPercent: state.riskPercent,
        stopLossDistance: state.stopLossDistance,
        drawdownAlertPercent: state.drawdownAlertPercent,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);