"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { GeneratedKit, KitAnswers } from "@/lib/types/kit";

export const DEFAULT_KIT_ANSWERS: KitAnswers = {
  goal: "home-harmony",
  tradition: "VASTU",
  budgetMaxPaise: 299900,
  durationDays: 30,
  recipient: "home",
  recipientName: "",
};

interface KitState {
  step: number;
  answers: KitAnswers;
  kitsById: Record<string, GeneratedKit>;
  savedPlanIds: string[];
  setStep: (step: number) => void;
  updateAnswers: (patch: Partial<KitAnswers>) => void;
  saveGeneratedKit: (kit: GeneratedKit) => void;
  updateKit: (kit: GeneratedKit) => void;
  toggleSavePlan: (kitId: string) => boolean;
  resetWizard: () => void;
}

export const useKitStore = create<KitState>()(
  persist(
    (set, get) => ({
      step: 1,
      answers: DEFAULT_KIT_ANSWERS,
      kitsById: {},
      savedPlanIds: [],

      setStep: (step) => set({ step: Math.max(1, Math.min(5, step)) }),

      updateAnswers: (patch) =>
        set((state) => ({
          answers: { ...state.answers, ...patch },
        })),

      saveGeneratedKit: (kit) =>
        set((state) => ({
          kitsById: { ...state.kitsById, [kit.id]: kit },
        })),

      updateKit: (kit) =>
        set((state) => ({
          kitsById: { ...state.kitsById, [kit.id]: kit },
        })),

      toggleSavePlan: (kitId) => {
        const exists = get().savedPlanIds.includes(kitId);
        set((state) => ({
          savedPlanIds: exists
            ? state.savedPlanIds.filter((id) => id !== kitId)
            : [kitId, ...state.savedPlanIds],
        }));
        return !exists;
      },

      resetWizard: () => set({ step: 1, answers: DEFAULT_KIT_ANSWERS }),
    }),
    { name: "sh-kit-builder" }
  )
);
