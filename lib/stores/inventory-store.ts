"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import productsData from "@/data/products.json";
import type { ProductSummary } from "@/lib/types/catalog";

export interface DemoProductInventory {
  productId: string;
  sku: string;
  stock: number;
}

export interface PackageComponentRef {
  productId: string;
  qty: number;
}

function buildSeedInventory(): Record<string, DemoProductInventory> {
  const products = productsData as ProductSummary[];
  const seed: Record<string, DemoProductInventory> = {};
  products.forEach((p, idx) => {
    const num = String(idx + 1).padStart(3, "0");
    // Deterministic simulated stock for demo (never modifies products.json)
    const demoStock = p.inStock ? 15 + ((idx * 7) % 25) : 0;
    seed[p.id] = {
      productId: p.id,
      sku: `SH-PROD-${num}`,
      stock: demoStock,
    };
  });
  return seed;
}

interface InventoryState {
  /** Simulated demo inventory keyed by productId. */
  byProductId: Record<string, DemoProductInventory>;
  getStock: (productId: string) => number;
  getSku: (productId: string) => string;
  setProductStock: (productId: string, stock: number) => void;
  getMaxPackageStock: (items: PackageComponentRef[]) => number;
  deductComponentStock: (items: PackageComponentRef[], packageQty: number) => boolean;
  restoreComponentStock: (items: PackageComponentRef[], packageQty: number) => void;
  resetDemoInventory: () => void;
}

export const useInventoryStore = create<InventoryState>()(
  persist(
    (set, get) => ({
      byProductId: buildSeedInventory(),

      getStock: (productId) => {
        const entry = get().byProductId[productId];
        if (entry) return entry.stock;
        const p = (productsData as ProductSummary[]).find((x) => x.id === productId);
        return p?.inStock ? 20 : 0;
      },

      getSku: (productId) => {
        const entry = get().byProductId[productId];
        if (entry) return entry.sku;
        return `SH-${productId.toUpperCase()}`;
      },

      setProductStock: (productId, stock) => {
        const safeStock = Math.max(0, Math.trunc(stock));
        set((state) => ({
          byProductId: {
            ...state.byProductId,
            [productId]: {
              productId,
              sku: state.byProductId[productId]?.sku ?? `SH-${productId.toUpperCase()}`,
              stock: safeStock,
            },
          },
        }));
      },

      getMaxPackageStock: (items) => {
        if (!items.length) return 0;
        let minSellable = Infinity;
        for (const item of items) {
          if (item.qty <= 0) continue;
          const available = get().getStock(item.productId);
          const sellable = Math.floor(available / item.qty);
          if (sellable < minSellable) minSellable = sellable;
        }
        return Number.isFinite(minSellable) ? Math.max(0, minSellable) : 0;
      },

      deductComponentStock: (items, packageQty) => {
        const qty = Math.max(1, Math.trunc(packageQty));
        const maxSellable = get().getMaxPackageStock(items);
        if (maxSellable < qty) return false;

        set((state) => {
          const next = { ...state.byProductId };
          for (const item of items) {
            const current = next[item.productId]?.stock ?? get().getStock(item.productId);
            const updated = Math.max(0, current - item.qty * qty);
            next[item.productId] = {
              productId: item.productId,
              sku: next[item.productId]?.sku ?? `SH-${item.productId.toUpperCase()}`,
              stock: updated,
            };
          }
          return { byProductId: next };
        });
        return true;
      },

      restoreComponentStock: (items, packageQty) => {
        const qty = Math.max(1, Math.trunc(packageQty));
        set((state) => {
          const next = { ...state.byProductId };
          for (const item of items) {
            const current = next[item.productId]?.stock ?? get().getStock(item.productId);
            next[item.productId] = {
              productId: item.productId,
              sku: next[item.productId]?.sku ?? `SH-${item.productId.toUpperCase()}`,
              stock: current + item.qty * qty,
            };
          }
          return { byProductId: next };
        });
      },

      resetDemoInventory: () => set({ byProductId: buildSeedInventory() }),
    }),
    { name: "sh-demo-inventory" }
  )
);
