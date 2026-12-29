"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface UiState {
  promoDismissed: boolean;
  dismissPromo: () => void;
  cartDrawerOpen: boolean;
  setCartDrawerOpen: (open: boolean) => void;
}

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      promoDismissed: false,
      dismissPromo: () => set({ promoDismissed: true }),
      cartDrawerOpen: false,
      setCartDrawerOpen: (open) => set({ cartDrawerOpen: open }),
    }),
    {
      name: "sh-ui",
      partialize: (state) => ({ promoDismissed: state.promoDismissed }),
    }
  )
);
