"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { DemoUser } from "@/lib/auth";
import { useOrdersStore } from "@/lib/stores/orders-store";

export interface SavedAddress {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  country: string;
  line1: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

interface AuthState {
  user: DemoUser | null;
  addresses: SavedAddress[];
  login: (user: DemoUser) => void;
  updateProfile: (patch: Partial<DemoUser>) => void;
  logout: () => void;
  addAddress: (addr: Omit<SavedAddress, "id">) => void;
  deleteAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
}

function setSessionCookie(active: boolean) {
  if (typeof document === "undefined") return;
  if (active) {
    document.cookie = "sh_session=1; path=/; max-age=2592000; SameSite=Lax";
  } else {
    document.cookie = "sh_session=; path=/; max-age=0; SameSite=Lax";
  }
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      addresses: [],

      login: (user) => {
        setSessionCookie(true);
        useOrdersStore.getState().attachGuestOrders(user.email, user.id);
        set({ user });
      },

      updateProfile: (patch) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...patch } : null,
        })),

      logout: () => {
        setSessionCookie(false);
        set({ user: null });
      },

      addAddress: (addr) =>
        set((state) => {
          const id = `addr-${Date.now().toString(36)}`;
          const nextList = addr.isDefault
            ? state.addresses.map((a) => ({ ...a, isDefault: false }))
            : state.addresses.slice();
          return {
            addresses: [
              ...nextList,
              { ...addr, id, isDefault: addr.isDefault || nextList.length === 0 },
            ],
          };
        }),

      deleteAddress: (id) =>
        set((state) => ({
          addresses: state.addresses.filter((a) => a.id !== id),
        })),

      setDefaultAddress: (id) =>
        set((state) => ({
          addresses: state.addresses.map((a) => ({
            ...a,
            isDefault: a.id === id,
          })),
        })),
    }),
    {
      name: "sh-auth",
      onRehydrateStorage: () => (state) => {
        if (state?.user) setSessionCookie(true);
      },
    }
  )
);
