"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface RecentlyViewedState {
  slugs: string[];
  recordView: (slug: string) => void;
}

export const useRecentlyViewedStore = create<RecentlyViewedState>()(
  persist(
    (set) => ({
      slugs: [],
      recordView: (slug) =>
        set((state) => {
          const filtered = state.slugs.filter((s) => s !== slug);
          return { slugs: [slug, ...filtered].slice(0, 8) };
        }),
    }),
    { name: "sh-recently-viewed" }
  )
);
