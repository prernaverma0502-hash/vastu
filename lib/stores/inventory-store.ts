"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import productsData from "@/data/products.json";
import packagesData from "@/data/packages.json";
import type { ProductSummary } from "@/lib/types/catalog";

const DEMO_PACKAGE_COMPONENT_IDS = [
  "prod-1",
  "prod-3",
  "prod-5",
  "prod-7",
  "prod-14",
  "prod-15",
  "prod-17",
  "prod-18",
  "prod-22",
  "prod-23",
  "prod-24",
  "prod-28",
  "prod-76",
  "prod-98",
  "prod-118",
  "prod-121",
  "prod-122",
  "prod-160",
  "prod-161",
  "prod-189",
  "prod-191",
  "prod-192",
  "prod-240",
  "prod-300",
  "prod-302",
  "prod-303",
];

const PACKAGE_COMPONENT_IDS = new Set<string>([
  ...(packagesData as Array<{ productIds?: string[] }>).flatMap((p) => p.productIds ?? []),
  ...DEMO_PACKAGE_COMPONENT_IDS,
]);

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
    // Ensure all active package components start with healthy stock > 0
    const isPackageComponent = PACKAGE_COMPONENT_IDS.has(p.id);
    const demoStock = p.inStock || isPackageComponent ? 15 + ((idx * 7) % 25) : 0;
    seed[p.id] = {
      productId: p.id,
      sku: `SH-PROD-${num}`,
      stock: demoStock,
    };
  });
  // Ensure any package component referenced in packages.json (even non-standalone guides/inserts) has stock
  for (const id of PACKAGE_COMPONENT_IDS) {
    if (!seed[id]) {
      seed[id] = {
        productId: id,
        sku: `SH-${id.toUpperCase()}`,
        stock: 25,
      };
    }
  }
  return seed;
}

interface InventoryState {
  /** Simulated demo inventory keyed by productId. */
  byProductId: Record<string, DemoProductInventory>;
  /** Product IDs whose stock was explicitly modified in admin. */
  manuallyEditedIds?: string[];
  getStock: (productId: string) => number;
  getSku: (productId: string) => string;
  setProductStock: (productId: string, stock: number) => void;
  getMaxPackageStock: (items: PackageComponentRef[]) => number;
  deductComponentStock: (items: PackageComponentRef[], packageQty: number) => boolean;
  restoreComponentStock: (items: PackageComponentRef[], packageQty: number) => void;
  repairPackageStock: () => void;
  resetDemoInventory: () => void;
}

export const useInventoryStore = create<InventoryState>()(
  persist(
    (set, get) => ({
      byProductId: buildSeedInventory(),
      manuallyEditedIds: [],

      getStock: (productId) => {
        const entry = get().byProductId[productId];
        if (entry) return entry.stock;
        const p = (productsData as ProductSummary[]).find((x) => x.id === productId);
        if (!p) return 25;
        return p.inStock || PACKAGE_COMPONENT_IDS.has(productId) ? 20 : 0;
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
          manuallyEditedIds: Array.from(
            new Set([...(state.manuallyEditedIds ?? []), productId])
          ),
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

      repairPackageStock: () => {
        const state = get();
        const manual = new Set(state.manuallyEditedIds ?? []);
        let changed = false;
        const next = { ...state.byProductId };

        for (const id of PACKAGE_COMPONENT_IDS) {
          if (manual.has(id)) continue;
          const existing = next[id];
          if (!existing || existing.stock <= 0) {
            next[id] = {
              productId: id,
              sku: existing?.sku ?? `SH-${id.toUpperCase()}`,
              stock: 25,
            };
            changed = true;
          }
        }

        if (changed) {
          set({ byProductId: next });
        }
      },

      resetDemoInventory: () =>
        set({ byProductId: buildSeedInventory(), manuallyEditedIds: [] }),
    }),
    {
      name: "sh-demo-inventory",
      onRehydrateStorage: () => (state) => {
        state?.repairPackageStock();
      },
    }
  )
);
