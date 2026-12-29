"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronDown, ShoppingBag, Tag, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import type { ProductSummary } from "@/lib/types/catalog";
import { useCartStore, type ShippingZone } from "@/lib/stores/cart-store";
import { useCurrencyStore } from "@/lib/stores/currency-store";
import {
  calculateCartTotals,
  SHIPPING_ZONE_LABELS,
} from "@/lib/utils/cart-totals";
import { formatMoney } from "@/lib/utils/money";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EmptyState } from "@/components/common/empty-state";
import { QuantityStepper } from "@/components/common/quantity-stepper";
import { SectionHeading } from "@/components/common/section-heading";
import { ProductCard } from "@/components/product/product-card";

interface CartPageClientProps {
  recommendedProducts: ProductSummary[];
}

export function CartPageClient({ recommendedProducts }: CartPageClientProps) {
  const {
    items,
    couponCode,
    shippingZone,
    updateQty,
    removeItem,
    restoreItem,
    applyCoupon,
    removeCoupon,
    setShippingZone,
    syncPrices,
  } = useCartStore();
  const currency = useCurrencyStore((s) => s.currency);

  const [mounted, setMounted] = React.useState(false);
  const [couponInput, setCouponInput] = React.useState("");
  const [couponFeedback, setCouponFeedback] = React.useState<{
    valid: boolean;
    message: string;
  } | null>(null);
  const [expandedKeys, setExpandedKeys] = React.useState<Record<string, boolean>>({});

  React.useEffect(() => {
    setMounted(true);
    syncPrices();
  }, [syncPrices]);

  const safeItems = mounted ? items : [];
  const activeZone = mounted ? shippingZone : "IN";
  const totals = calculateCartTotals(safeItems, {
    couponCode: mounted ? couponCode : null,
    shippingZone: activeZone,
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
    setCouponFeedback({ valid: res.valid, message: res.message });
    if (res.valid) {
      toast.success(res.message);
      setCouponInput("");
    }
  };

  return (
    <div className="space-y-16">
      {safeItems.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag className="h-6 w-6" />}
          title="Your shopping bag is empty"
          description="Discover Vastu essentials, sacred collections across 9 traditions, or build a personalized kit."
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <Button asChild variant="primary" size="lg">
                <Link href="/shop">Explore Shop</Link>
              </Button>
              <Button asChild variant="secondary" size="lg">
                <Link href="/kit-builder">Build a Kit</Link>
              </Button>
            </div>
          }
        />
      ) : (
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left: Line Items */}
          <div className="space-y-4 lg:col-span-8">
            {activeZone === "IN" && totals.hasPhysicalItems && (
              <div className="rounded-card border border-brand-border bg-brand-ivory/60 p-4">
                <p className="text-xs font-medium text-brand-text">
                  {totals.freeShippingRemainingPaise > 0
                    ? `Add ${formatMoney(
                        totals.freeShippingRemainingPaise,
                        currency
                      )} more for complimentary India shipping.`
                    : "✦ Your order qualifies for complimentary India shipping."}
                </p>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-pill bg-brand-surface">
                  <div
                    className="h-full rounded-pill bg-brand-green transition-all duration-300"
                    style={{ width: `${totals.freeShippingProgressPct}%` }}
                  />
                </div>
              </div>
            )}

            <div className="divide-y divide-brand-border rounded-card border border-brand-border bg-brand-surface shadow-soft">
              {safeItems.map((line) => {
                const hasSubItems = Boolean(line.subItems && line.subItems.length > 0);
                const isExpanded = Boolean(expandedKeys[line.lineKey]);
                return (
                  <div key={line.lineKey} className="flex flex-col gap-4 p-5 sm:flex-row">
                    <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg border border-brand-border bg-brand-ivory">
                      <Image
                        src={line.image}
                        alt={line.name}
                        fill
                        className="object-cover"
                      />
                    </div>

                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-brand-gold-dark">
                            {line.type}
                          </span>
                          <Link
                            href={
                              line.type === "PACKAGE"
                                ? `/packages/${line.slug}`
                                : `/product/${line.slug}`
                            }
                            className="block font-serif text-xl font-semibold text-brand-text hover:text-brand-green"
                          >
                            {line.name}
                          </Link>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemove(line.lineKey)}
                          aria-label={`Remove ${line.name}`}
                          className="rounded-full p-1.5 text-brand-muted hover:bg-brand-ivory hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      {(line.variantName || line.boxType || line.giftMessage) && (
                        <div className="flex flex-wrap gap-2 text-xs text-brand-muted">
                          {line.variantName && <span>Edition: {line.variantName}</span>}
                          {line.boxType && <span>· Box: {line.boxType}</span>}
                          {line.giftMessage && (
                            <span>· Note: &ldquo;{line.giftMessage}&rdquo;</span>
                          )}
                        </div>
                      )}

                      {hasSubItems && (
                        <div>
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedKeys((p) => ({
                                ...p,
                                [line.lineKey]: !p[line.lineKey],
                              }))
                            }
                            className="inline-flex items-center gap-1 text-xs font-medium text-brand-green hover:underline"
                          >
                            <span>
                              {isExpanded ? "Hide" : "View"} included items ({line.subItems!.length})
                            </span>
                            <ChevronDown
                              className={`h-3.5 w-3.5 transition-transform ${
                                isExpanded ? "rotate-180" : ""
                              }`}
                            />
                          </button>
                          {isExpanded && (
                            <ul className="mt-2 space-y-1 rounded-lg bg-brand-ivory/50 p-3 text-xs text-brand-muted">
                              {line.subItems!.map((sub, idx) => (
                                <li key={idx}>
                                  {sub.qty}× {sub.name}
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <QuantityStepper
                          value={line.qty}
                          onChange={(next) => updateQty(line.lineKey, next)}
                        />
                        <div className="text-right">
                          <p className="text-base font-semibold tabular-nums text-brand-text">
                            {formatMoney(line.pricePaise * line.qty, currency)}
                          </p>
                          {line.qty > 1 && (
                            <p className="text-xs tabular-nums text-brand-muted">
                              {formatMoney(line.pricePaise, currency)} each
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Summary */}
          <aside className="lg:col-span-4">
            <div className="sticky top-32 space-y-5 rounded-card border border-brand-border bg-brand-surface p-6 shadow-soft">
              <h2 className="font-serif text-2xl font-semibold text-brand-text">
                Order Summary
              </h2>

              {/* Shipping Zone */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-brand-muted">
                  Shipping Destination
                </label>
                <Select
                  value={activeZone}
                  onValueChange={(v) => setShippingZone(v as ShippingZone)}
                >
                  <SelectTrigger aria-label="Shipping Destination">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.keys(SHIPPING_ZONE_LABELS) as ShippingZone[]).map((z) => (
                      <SelectItem key={z} value={z}>
                        {SHIPPING_ZONE_LABELS[z]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Coupon */}
              <div className="space-y-2">
                {couponCode ? (
                  <div className="flex items-center justify-between rounded-lg border border-brand-gold/40 bg-brand-ivory/60 px-3 py-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-medium text-brand-green">
                      <Tag className="h-3.5 w-3.5" />
                      {couponCode} applied
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        removeCoupon();
                        setCouponFeedback(null);
                      }}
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
                      placeholder="WELCOME10 or HARMONY500"
                      className="h-10 text-xs"
                    />
                    <Button type="submit" variant="secondary" className="h-10 shrink-0">
                      Apply
                    </Button>
                  </form>
                )}
                {couponFeedback && (
                  <p
                    className={`text-xs ${
                      couponFeedback.valid ? "text-brand-green" : "text-red-700"
                    }`}
                  >
                    {couponFeedback.message}
                  </p>
                )}
              </div>

              {/* Totals */}
              <div className="space-y-2 border-t border-brand-border pt-4 text-sm">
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
                  <span>Shipping Estimate</span>
                  <span className="tabular-nums">
                    {totals.shippingPaise === 0
                      ? "Free"
                      : formatMoney(totals.shippingPaise, currency)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-brand-border pt-3 text-base font-semibold text-brand-text">
                  <span>Total</span>
                  <span className="tabular-nums">{formatMoney(totals.totalPaise, currency)}</span>
                </div>
              </div>

              <Button asChild variant="primary" size="lg" className="w-full">
                <Link href="/checkout">Proceed to Checkout</Link>
              </Button>
            </div>
          </aside>
        </div>
      )}

      {/* You May Also Like */}
      {recommendedProducts.length > 0 && (
        <section className="space-y-6 border-t border-brand-border pt-12">
          <SectionHeading eyebrow="Complete Your Space" title="You May Also Like" />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {recommendedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
