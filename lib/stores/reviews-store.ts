"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface LocalReview {
  id: string;
  author: string;
  location: string;
  rating: number;
  title: string;
  body: string;
  createdAt: string;
}

interface ReviewsState {
  bySlug: Record<string, LocalReview[]>;
  addReview: (slug: string, review: Omit<LocalReview, "id" | "createdAt">) => void;
}

export const useReviewsStore = create<ReviewsState>()(
  persist(
    (set) => ({
      bySlug: {},
      addReview: (slug, review) =>
        set((state) => {
          const existing = state.bySlug[slug] ?? [];
          const next: LocalReview = {
            ...review,
            id: `local-${Date.now()}`,
            createdAt: new Date().toISOString().slice(0, 10),
          };
          return {
            bySlug: {
              ...state.bySlug,
              [slug]: [next, ...existing],
            },
          };
        }),
    }),
    { name: "sh-local-reviews" }
  )
);
