"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  calculateCartTotals,
  validateCoupon,
  type BoxType,
  type CartItemType,
  type CartLineItem,
  type CartSubItem,
  type CouponValidationResult,
  type ShippingZone,
} from "@/lib/utils/cart-totals";
import { useUiStore } from "@/lib/stores/ui-store";
import { trackEvent } from "@/lib/analytics";

export type { CartLineItem, CartItemType, BoxType, ShippingZone, CartSubItem };

export interface AddCartLineInput {
  id: string;
  type: CartItemType;
  slug: string;
  name: string;
  variantName?: string;
  boxType?: BoxType;
  giftMessage?: string;
  subItems?: CartSubItem[];
  pricePaise: number;
  image: string;
}

interface CartState {
  items: CartLineItem[];
  couponCode: string | null;
  shippingZone: ShippingZone;
  addItem: (
    item: AddCartLineInput,
    qty?: number,
    options?: { openDrawer?: boolean }
  ) => void;
  updateQty: (lineKey: string, qty: number) => void;
  removeItem: (lineKey: string) => CartLineItem | null;
  restoreItem: (item: CartLineItem) => void;
  applyCoupon: (code: string) => CouponValidationResult;
  removeCoupon: () => void;
  setShippingZone: (zone: ShippingZone) => void;
  syncPrices: () => Promise<void>;
  clearCart: () => void;
  totalCount: () => number;
}

function makeLineKey(item: AddCartLineInput): string {
  return [item.type, item.id, item.boxType ?? "STD", item.giftMessage ?? ""].join("::");
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      couponCode: null,
      shippingZone: "IN",

      addItem: (item, qty = 1, options) => {
        const lineKey = makeLineKey(item);
        const safeQty = Math.max(1, Math.trunc(qty));
        set((state) => {
          const existing = state.items.find((line) => line.lineKey === lineKey);
          if (existing) {
            return {
              items: state.items.map((line) =>
                line.lineKey === lineKey
                  ? { ...line, qty: line.qty + safeQty }
                  : line
              ),
            };
          }
          return {
            items: [...state.items, { ...item, lineKey, qty: safeQty }],
          };
        });

        trackEvent("add_to_cart", {
          id: item.id,
          type: item.type,
          name: item.name,
          qty: safeQty,
          pricePaise: item.pricePaise,
        });

        if (options?.openDrawer !== false) {
          useUiStore.getState().setCartDrawerOpen(true);
        }
      },

      updateQty: (lineKey, qty) => {
        const safeQty = Math.max(1, Math.trunc(qty));
        set((state) => ({
          items: state.items.map((line) =>
            line.lineKey === lineKey ? { ...line, qty: safeQty } : line
          ),
        }));
      },

      removeItem: (lineKey) => {
        const target = get().items.find((line) => line.lineKey === lineKey) ?? null;
        if (!target) return null;
        set((state) => ({
          items: state.items.filter((line) => line.lineKey !== lineKey),
        }));
        return target;
      },

      restoreItem: (item) => {
        set((state) => {
          if (state.items.some((line) => line.lineKey === item.lineKey)) {
            return state;
          }
          return { items: [...state.items, item] };
        });
      },

      applyCoupon: (code) => {
        const totals = calculateCartTotals(get().items, {
          shippingZone: get().shippingZone,
        });
        const res = validateCoupon(code, totals.subtotalPaise);
        if (res.valid && res.coupon) {
          set({ couponCode: res.coupon.code });
        }
        return res;
      },

      removeCoupon: () => set({ couponCode: null }),

      setShippingZone: (zone) => set({ shippingZone: zone }),

      syncPrices: async () => {
        const current = get().items;
        if (current.length === 0) return;

        const { getProductBySlug } = await import("@/lib/data/products");
        const updated = await Promise.all(
          current.map(async (line) => {
            if (line.type !== "PRODUCT") return line;
            const product = await getProductBySlug(line.slug);
            if (!product) return line;
            const variant = product.variants.find((v) => v.id === line.id);
            const freshPrice = variant?.pricePaise ?? product.pricePaise;
            return freshPrice === line.pricePaise
              ? line
              : { ...line, pricePaise: freshPrice };
          })
        );

        set({ items: updated });
      },

      clearCart: () => set({ items: [], couponCode: null }),

      totalCount: () => get().items.reduce((sum, item) => sum + item.qty, 0),
    }),
    { name: "sh-cart" }
  )
);
