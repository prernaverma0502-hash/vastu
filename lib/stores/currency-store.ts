"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { SUPPORTED_CURRENCIES, type CurrencyCode } from "@/lib/utils/money";

interface CurrencyState {
  currency: CurrencyCode;
  setCurrency: (currency: CurrencyCode) => void;
}

function setCurrencyCookie(currency: CurrencyCode) {
  if (typeof document === "undefined") return;
  document.cookie = `sh_currency=${currency}; path=/; max-age=31536000; SameSite=Lax`;
}

export const useCurrencyStore = create<CurrencyState>()(
  persist(
    (set) => ({
      currency: "INR",
      setCurrency: (currency) => {
        if (!SUPPORTED_CURRENCIES.includes(currency)) return;
        setCurrencyCookie(currency);
        set({ currency });
      },
    }),
    {
      name: "sh-currency",
      onRehydrateStorage: () => (state) => {
        if (state?.currency) {
          setCurrencyCookie(state.currency);
        }
      },
    }
  )
);
