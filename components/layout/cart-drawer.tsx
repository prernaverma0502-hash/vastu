"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { ShoppingBag, Trash2, ChevronDown, Tag, X } from "lucide-react";
import { toast } from "sonner";
import { useUiStore } from "@/lib/stores/ui-store";
import { useCartStore } from "@/lib/stores/cart-store";
import { useCurrencyStore } from "@/lib/stores/currency-store";
import { calculateCartTotals } from "@/lib/utils/cart-totals";
import { formatMoney } from "@/lib/utils/money";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { EmptyState } from "@/components/common/empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { QuantityStepper } from "@/components/common/quantity-stepper";

export function CartDrawer() {
  const { cartDrawerOpen, setCartDrawerOpen } = useUiStore();
  const {
    items,
    couponCode,
    shippingZone,
    updateQty,
    removeItem,
    restoreItem,
    applyCoupon,
    removeCoupon,
    syncPrices,
  } = useCartStore();
  const currency = useCurrencyStore((s) => s.currency);

  const [mounted, setMounted] = React.useState(false);
  const [couponInput, setCouponInput] = React.useState("");
  const [expandedKeys, setExpandedKeys] = React.useState<Record<string, boolean>>({});

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    if (cartDrawerOpen) {
      syncPrices();
    }
  }, [cartDrawerOpen, syncPrices]);

  const safeItems = mounted ? items : [];
  const totals = calculateCartTotals(safeItems, {
    couponCode: mounted ? couponCode : null,
    shippingZone: mounted ? shippingZone : "IN",
  });

  const handleRemove = (lineKey: string) => {
    const removed = removeItem(lineKey);
    if (!removed) return;
    toast("Removed from bag", {
      description: removed.name,
      action: {
        label: "Undo",
        onClick: () => restoreItem(removed),
      },
    });
  };

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyCoupon(couponInput);
    if (res.valid) {
      toast.success(res.message);
      setCouponInput("");
    } else {
      toast.error(res.message);
    }
  };

  const toggleExpanded = (key: string) => {
    setExpandedKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <Sheet open={cartDrawerOpen} onOpenChange={setCartDrawerOpen}>
      <SheetContent side="right" className="flex flex-col justify-between p-0">
        {/* Top Header */}
        <div className="border-b border-brand-border px-6 py-4">
          <SheetHeader>
            <SheetTitle>Your Bag ({safeItems.reduce((s, i) => s + i.qty, 0)})</SheetTitle>
            <SheetDescription>
              {shippingZone === "IN" && totals.hasPhysicalItems ? (
                totals.freeShippingRemainingPaise > 0 ? (
                  <span>
                    Add {formatMoney(totals.freeShippingRemainingPaise, currency)} more for free
                    India shipping
                  </span>
                ) : (
                  <span className="font-medium text-brand-green">
                    ✦ You unlocked free India shipping
                  </span>
                )
              ) : (
                <span>Worldwide tracked delivery available</span>
              )}
            </SheetDescription>
          </SheetHeader>

          {shippingZone === "IN" && totals.hasPhysicalItems && safeItems.length > 0 && (
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-pill bg-brand-ivory">
              <div
                className="h-full rounded-pill bg-brand-green transition-all duration-300"
                style={{ width: `${totals.freeShippingProgressPct}%` }}
              />
            </div>
          )}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {safeItems.length === 0 ? (
            <EmptyState
              icon={<ShoppingBag className="h-5 w-5" />}
              title="Your bag is empty"
              description="Explore Vastu essentials, sacred collections, or build a personalized kit."
              action={
                <div className="flex flex-wrap justify-center gap-2">
                  <Button asChild variant="primary" onClick={() => setCartDrawerOpen(false)}>
                    <Link href="/shop">Explore Shop</Link>
                  </Button>
                  <Button asChild variant="secondary" onClick={() => setCartDrawerOpen(false)}>
                    <Link href="/kit-builder">Build a Kit</Link>
                  </Button>
                </div>
              }
            />
          ) : (
            <ul className="divide-y divide-brand-border">
              {safeItems.map((line) => {
                const hasSubItems = Boolean(line.subItems && line.subItems.length > 0);
                const isExpanded = Boolean(expandedKeys[line.lineKey]);
                return (
                  <li key={line.lineKey} className="py-4">
                    <div className="flex gap-3.5">
                      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-brand-border bg-brand-ivory">
                        <Image
                          src={line.image}
                          alt={line.name}
                          fill
                          className="object-cover"
                        />
                      </div>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={
                              line.type === "PACKAGE"
                                ? `/packages/${line.slug}`
                                : `/product/${line.slug}`
                            }
                            onClick={() => setCartDrawerOpen(false)}
                            className="line-clamp-2 font-serif text-base font-semibold text-brand-text hover:text-brand-green"
                          >
                            {line.name}
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleRemove(line.lineKey)}
                            aria-label={`Remove ${line.name}`}
                            className="rounded p-1 text-brand-muted hover:bg-brand-ivory hover:text-red-700"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="flex flex-wrap gap-1.5 text-[11px] text-brand-muted">
                          {line.variantName && <span>{line.variantName}</span>}
                          {line.boxType && <span>· {line.boxType} Box</span>}
                        </div>

                        {hasSubItems && (
                          <button
                            type="button"
                            onClick={() => toggleExpanded(line.lineKey)}
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-brand-green hover:underline"
                          >
                            <span>{isExpanded ? "Hide" : "Show"} contents ({line.subItems!.length})</span>
                            <ChevronDown
                              className={`h-3 w-3 transition-transform ${
                                isExpanded ? "rotate-180" : ""
                              }`}
                            />
                          </button>
                        )}

                        {isExpanded && line.subItems && (
                          <ul className="mt-1 space-y-0.5 rounded bg-brand-ivory/60 px-2.5 py-1.5 text-[11px] text-brand-muted">
                            {line.subItems.map((sub, idx) => (
                              <li key={idx}>
                                {sub.qty}× {sub.name}
                              </li>
                            ))}
                          </ul>
                        )}

                        <div className="flex items-center justify-between pt-1.5">
                          <QuantityStepper
                            value={line.qty}
                            onChange={(next) => updateQty(line.lineKey, next)}
                          />
                          <span className="text-sm font-semibold tabular-nums text-brand-text">
                            {formatMoney(line.pricePaise * line.qty, currency)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer Totals */}
        {safeItems.length > 0 && (
          <div className="space-y-4 border-t border-brand-border bg-brand-ivory/40 px-6 py-4">
            {/* Coupon */}
            {couponCode ? (
              <div className="flex items-center justify-between rounded-lg border border-brand-gold/40 bg-brand-surface px-3 py-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium text-brand-green">
                  <Tag className="h-3.5 w-3.5" />
                  {couponCode} applied (-{formatMoney(totals.discountPaise, currency)})
                </span>
                <button
                  type="button"
                  onClick={removeCoupon}
                  aria-label="Remove coupon"
                  className="text-brand-muted hover:text-brand-text"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <Input
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Coupon (e.g. WELCOME10)"
                  className="h-9 bg-brand-surface text-xs"
                />
                <Button type="submit" variant="secondary" size="sm" className="h-9 shrink-0">
                  Apply
                </Button>
              </form>
            )}

            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-brand-muted">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatMoney(totals.subtotalPaise, currency)}</span>
              </div>
              {totals.discountPaise > 0 && (
                <div className="flex justify-between text-brand-green">
                  <span>Discount</span>
                  <span className="tabular-nums">
                    -{formatMoney(totals.discountPaise, currency)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-brand-muted">
                <span>Shipping</span>
                <span className="tabular-nums">
                  {totals.shippingPaise === 0
                    ? "Free"
                    : formatMoney(totals.shippingPaise, currency)}
                </span>
              </div>
              <div className="flex justify-between border-t border-brand-border pt-2 font-semibold text-brand-text">
                <span>Total</span>
                <span className="tabular-nums">{formatMoney(totals.totalPaise, currency)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <Button
                asChild
                variant="secondary"
                onClick={() => setCartDrawerOpen(false)}
              >
                <Link href="/cart">View Cart</Link>
              </Button>
              <Button
                asChild
                variant="primary"
                onClick={() => setCartDrawerOpen(false)}
              >
                <Link href="/checkout">Checkout</Link>
              </Button>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
