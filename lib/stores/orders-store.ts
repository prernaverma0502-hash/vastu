"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartLineItem } from "@/lib/utils/cart-totals";
import type { CurrencyCode } from "@/lib/utils/money";
import type { PaymentMethod } from "@/lib/schemas/checkout";
import { useInventoryStore } from "@/lib/stores/inventory-store";
import { usePackagesStore } from "@/lib/stores/packages-store";

export type OrderStatus =
  | "PAID"
  | "PROCESSING"
  | "PACKED"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED"
  | "RETURN_REQUESTED";

export interface OrderShippingAddress {
  fullName: string;
  country: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
}

export interface OrderRecord {
  orderNumber: string;
  userId?: string;
  status: OrderStatus;
  statusReason?: string;
  createdAt: string;
  currency: CurrencyCode;
  email: string;
  phone: string;
  fullName: string;
  shippingAddress?: OrderShippingAddress;
  deliverySpeed: "STANDARD" | "EXPRESS";
  paymentMethod: PaymentMethod;
  paymentId: string;
  gstin?: string;
  items: CartLineItem[];
  subtotalPaise: number;
  discountPaise: number;
  shippingPaise: number;
  totalPaise: number;
}

interface OrdersState {
  ordersByNumber: Record<string, OrderRecord>;
  orderNumbers: string[];
  createOrder: (
    order: Omit<OrderRecord, "orderNumber" | "status" | "createdAt">
  ) => OrderRecord;
  attachGuestOrders: (email: string, userId: string) => void;
  cancelOrder: (orderNumber: string, reason: string) => void;
  requestReturn: (orderNumber: string, reason: string) => void;
}

export const useOrdersStore = create<OrdersState>()(
  persist(
    (set) => ({
      ordersByNumber: {},
      orderNumbers: [],

      createOrder: (input) => {
        const year = new Date().getFullYear();
        const rand = String(Math.floor(10000 + Math.random() * 90000));
        const orderNumber = `SH-${year}-${rand}`;
        const record: OrderRecord = {
          ...input,
          orderNumber,
          status: "PAID",
          createdAt: new Date().toISOString(),
        };

        // Simulated demo inventory deduction for package component products
        const allPackages = usePackagesStore.getState().packages;
        const inventory = useInventoryStore.getState();
        for (const line of input.items) {
          if (line.type === "PACKAGE") {
            const pkg = allPackages.find((p) => p.id === line.id || p.slug === line.slug);
            if (pkg?.items?.length) {
              inventory.deductComponentStock(pkg.items, line.qty);
            }
          }
        }

        set((state) => ({
          ordersByNumber: { ...state.ordersByNumber, [orderNumber]: record },
          orderNumbers: [orderNumber, ...state.orderNumbers],
        }));
        return record;
      },

      attachGuestOrders: (email, userId) =>
        set((state) => {
          const targetEmail = email.trim().toLowerCase();
          const next: Record<string, OrderRecord> = {};
          for (const [key, ord] of Object.entries(state.ordersByNumber)) {
            if (!ord.userId && ord.email.trim().toLowerCase() === targetEmail) {
              next[key] = { ...ord, userId };
            } else {
              next[key] = ord;
            }
          }
          return { ordersByNumber: next };
        }),

      cancelOrder: (orderNumber, reason) =>
        set((state) => {
          const target = state.ordersByNumber[orderNumber];
          if (!target || target.status === "CANCELLED") return state;

          // Restore simulated component stock on cancellation
          const allPackages = usePackagesStore.getState().packages;
          const inventory = useInventoryStore.getState();
          for (const line of target.items) {
            if (line.type === "PACKAGE") {
              const pkg = allPackages.find((p) => p.id === line.id || p.slug === line.slug);
              if (pkg?.items?.length) {
                inventory.restoreComponentStock(pkg.items, line.qty);
              }
            }
          }

          return {
            ordersByNumber: {
              ...state.ordersByNumber,
              [orderNumber]: {
                ...target,
                status: "CANCELLED",
                statusReason: reason,
              },
            },
          };
        }),

      requestReturn: (orderNumber, reason) =>
        set((state) => {
          const target = state.ordersByNumber[orderNumber];
          if (!target || target.status === "RETURN_REQUESTED") return state;

          // Restore simulated component stock on return/refund request
          const allPackages = usePackagesStore.getState().packages;
          const inventory = useInventoryStore.getState();
          for (const line of target.items) {
            if (line.type === "PACKAGE") {
              const pkg = allPackages.find((p) => p.id === line.id || p.slug === line.slug);
              if (pkg?.items?.length) {
                inventory.restoreComponentStock(pkg.items, line.qty);
              }
            }
          }

          return {
            ordersByNumber: {
              ...state.ordersByNumber,
              [orderNumber]: {
                ...target,
                status: "RETURN_REQUESTED",
                statusReason: reason,
              },
            },
          };
        }),
    }),
    { name: "sh-orders" }
  )
);
