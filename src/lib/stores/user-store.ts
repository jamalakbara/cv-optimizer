import { create } from "zustand";
import { persist } from "zustand/middleware";

interface UserState {
  // Subscription status
  isPro: boolean;
  subscriptionEndDate: string | null;

  // Usage tracking (for free tier)
  freeAuditsUsed: number;
  maxFreeAudits: number;

  // Actions
  setIsPro: (isPro: boolean) => void;
  setSubscriptionEndDate: (date: string | null) => void;
  incrementAuditCount: () => void;
  resetAuditCount: () => void;
  canRunAudit: () => boolean;
  getRemainingAudits: () => number;
}

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      isPro: false,
      subscriptionEndDate: null,
      freeAuditsUsed: 0,
      maxFreeAudits: 3,

      setIsPro: (isPro) => set({ isPro }),

      setSubscriptionEndDate: (date) => set({ subscriptionEndDate: date }),

      incrementAuditCount: () => set((state) => ({
        freeAuditsUsed: state.freeAuditsUsed + 1
      })),

      resetAuditCount: () => set({ freeAuditsUsed: 0 }),

      canRunAudit: () => {
        const state = get();
        if (state.isPro) return true;
        return state.freeAuditsUsed < state.maxFreeAudits;
      },

      getRemainingAudits: () => {
        const state = get();
        if (state.isPro) return Infinity;
        return Math.max(0, state.maxFreeAudits - state.freeAuditsUsed);
      },
    }),
    {
      name: "cv-optimizer-user",
    }
  )
);
