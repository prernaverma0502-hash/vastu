"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface WishlistState {
  productIds: string[];
  toggle: (id: string) => boolean;
  has: (id: string) => boolean;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      productIds: [],
      toggle: (id) => {
        const exists = get().productIds.includes(id);
        set((state) => ({
          productIds: exists
            ? state.productIds.filter((item) => item !== id)
            : [...state.productIds, id],
        }));
        return !exists;
      },
      has: (id) => get().productIds.includes(id),
    }),
    { name: "sh-wishlist" }
  )
);
