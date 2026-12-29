"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Lock, ShoppingBag, Sparkles } from "lucide-react";
import { toast } from "sonner";
import pincodesData from "@/data/pincodes.json";
import {
  createCheckoutSchema,
  type CheckoutFormValues,
  type PaymentMethod,
} from "@/lib/schemas/checkout";
import { calculateCartTotals, type ShippingZone } from "@/lib/utils/cart-totals";
import { formatMoney } from "@/lib/utils/money";
import { processPayment } from "@/lib/payments";
import { trackEvent } from "@/lib/analytics";
import { useCartStore } from "@/lib/stores/cart-store";
import { useCurrencyStore } from "@/lib/stores/currency-store";
import { useOrdersStore } from "@/lib/stores/orders-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioCard } from "@/components/ui/radio-card";
import { EmptyState } from "@/components/common/empty-state";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const PINCODES = pincodesData as Record<string, { city: string; state: string }>;

const COUNTRIES: Array<{ code: string; name: string; zone: ShippingZone }> = [
  { code: "IN", name: "India", zone: "IN" },
  { code: "US", name: "United States", zone: "US" },
  { code: "UK", name: "United Kingdom", zone: "UK" },
  { code: "AE", name: "United Arab Emirates", zone: "UAE" },
  { code: "DE", name: "Germany (Europe)", zone: "EU" },
  { code: "CA", name: "Canada", zone: "ROW" },
  { code: "AU", name: "Australia", zone: "ROW" },
  { code: "SG", name: "Singapore", zone: "ROW" },
];

const INDIA_PAYMENTS: Array<{ id: PaymentMethod; label: string; desc: string }> = [
  { id: "UPI", label: "UPI", desc: "GPay, PhonePe, Paytm, BHIM" },
  { id: "CARD", label: "Credit / Debit Card", desc: "Visa, Mastercard, RuPay" },
  { id: "NETBANKING", label: "Netbanking", desc: "All major Indian banks" },
  { id: "WALLET", label: "Wallets", desc: "Amazon Pay, Mobikwik" },
  { id: "COD", label: "Cash on Delivery", desc: "Available for orders up to ₹10,000" },
];

const GLOBAL_PAYMENTS: Array<{ id: PaymentMethod; label: string; desc: string }> = [
  { id: "CARD", label: "Credit / Debit Card", desc: "Visa, Mastercard, Amex" },
  { id: "APPLE_PAY", label: "Apple Pay", desc: "Fast one-tap checkout" },
  { id: "GOOGLE_PAY", label: "Google Pay", desc: "Instant wallet payment" },
];

const EXPRESS_SURCHARGE_PAISE = 19900; // ₹199
const COD_MAX_PAISE = 1000000; // ₹10,000

export function CheckoutClient() {
  const router = useRouter();
  const { items, couponCode, shippingZone, setShippingZone, clearCart, syncPrices } =
    useCartStore();
  const currency = useCurrencyStore((s) => s.currency);
  const createOrder = useOrdersStore((s) => s.createOrder);

  const [mounted, setMounted] = React.useState(false);
  const [processing, setProcessing] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
    syncPrices();
    trackEvent("begin_checkout");
  }, [syncPrices]);

  const safeItems = mounted ? items : [];
  const baseTotals = calculateCartTotals(safeItems, {
    couponCode: mounted ? couponCode : null,
    shippingZone: mounted ? shippingZone : "IN",
  });

  const schema = React.useMemo(
    () => createCheckoutSchema(baseTotals.hasPhysicalItems),
    [baseTotals.hasPhysicalItems]
  );

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      email: "",
      phone: "",
      fullName: "",
      country: "IN",
      line1: "",
      line2: "",
      city: "",
      state: "",
      pincode: "",
      billingSame: true,
      gstin: "",
      deliverySpeed: "STANDARD",
      paymentMethod: "UPI",
    },
  });

  const country = watch("country");
  const pincode = watch("pincode") ?? "";
  const billingSame = watch("billingSame");
  const deliverySpeed = watch("deliverySpeed");
  const paymentMethod = watch("paymentMethod");

  // Sync country -> shippingZone & valid default paymentMethod
  React.useEffect(() => {
    const match = COUNTRIES.find((c) => c.code === country);
    if (match) {
      setShippingZone(match.zone);
    }
    if (country === "IN" && (paymentMethod === "APPLE_PAY" || paymentMethod === "GOOGLE_PAY")) {
      setValue("paymentMethod", "UPI");
    } else if (country !== "IN" && !["CARD", "APPLE_PAY", "GOOGLE_PAY"].includes(paymentMethod)) {
      setValue("paymentMethod", "CARD");
    }
  }, [country, paymentMethod, setShippingZone, setValue]);

  // Auto-fill city & state for Indian 6-digit pincode
  React.useEffect(() => {
    if (country === "IN" && /^\d{6}$/.test(pincode)) {
      const hit = PINCODES[pincode];
      if (hit) {
        setValue("city", hit.city, { shouldValidate: true });
        setValue("state", hit.state, { shouldValidate: true });
      }
    }
  }, [country, pincode, setValue]);

  const expressAddon =
    baseTotals.hasPhysicalItems && deliverySpeed === "EXPRESS" ? EXPRESS_SURCHARGE_PAISE : 0;
  const finalShippingPaise = baseTotals.shippingPaise + expressAddon;
  const finalTotalPaise = baseTotals.totalPaise + expressAddon;

  const availablePayments =
    country === "IN"
      ? INDIA_PAYMENTS.filter(
          (p) =>
            p.id !== "COD" ||
            (baseTotals.hasPhysicalItems && finalTotalPaise <= COD_MAX_PAISE)
        )
      : GLOBAL_PAYMENTS;

  const onSubmit = async (values: CheckoutFormValues) => {
    if (safeItems.length === 0) return;
    setProcessing(true);
    try {
      const payment = await processPayment({
        amountPaise: finalTotalPaise,
        currency,
        method: values.paymentMethod,
        customerEmail: values.email,
      });

      if (!payment.success) {
        toast.error("Payment simulation failed. Please try again.");
        return;
      }

      const order = createOrder({
        currency,
        email: values.email,
        phone: values.phone,
        fullName: values.fullName,
        shippingAddress: baseTotals.hasPhysicalItems
          ? {
              fullName: values.fullName,
              country: values.country,
              line1: values.line1 ?? "",
              line2: values.line2 || undefined,
              city: values.city ?? "",
              state: values.state ?? "",
              pincode: values.pincode ?? "",
            }
          : undefined,
        deliverySpeed: values.deliverySpeed,
        paymentMethod: values.paymentMethod,
        paymentId: payment.paymentId,
        gstin: values.gstin || undefined,
        items: safeItems,
        subtotalPaise: baseTotals.subtotalPaise,
        discountPaise: baseTotals.discountPaise,
        shippingPaise: finalShippingPaise,
        totalPaise: finalTotalPaise,
      });

      clearCart();
      trackEvent("purchase", {
        orderNumber: order.orderNumber,
        totalPaise: order.totalPaise,
        currency: order.currency,
      });
      router.push(`/checkout/success/${order.orderNumber}`);
    } finally {
      setProcessing(false);
    }
  };

  if (!mounted) {
    return (
      <div className="rounded-card border border-brand-border bg-brand-surface p-10 text-center text-sm text-brand-muted">
        Loading checkout…
      </div>
    );
  }

  if (safeItems.length === 0) {
    return (
      <EmptyState
        icon={<ShoppingBag className="h-6 w-6" />}
        title="Your bag is empty"
        description="Add items, packages, or a personalized kit before proceeding to checkout."
        action={
          <Button asChild variant="primary">
            <Link href="/shop">Explore Shop</Link>
          </Button>
        }
      />
    );
  }

  const orderSummaryContent = (
    <div className="space-y-4">
      <ul className="divide-y divide-brand-border">
        {safeItems.map((line) => (
          <li key={line.lineKey} className="flex items-center gap-3 py-3">
            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-brand-border bg-brand-ivory">
              <Image src={line.image} alt={line.name} fill className="object-cover" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-brand-text">{line.name}</p>
              <p className="text-xs text-brand-muted">Qty {line.qty}</p>
            </div>
            <span className="text-sm font-semibold tabular-nums text-brand-text">
              {formatMoney(line.pricePaise * line.qty, currency)}
            </span>
          </li>
        ))}
      </ul>

      <div className="space-y-2 border-t border-brand-border pt-3 text-sm">
        <div className="flex justify-between text-brand-muted">
          <span>Subtotal</span>
          <span className="tabular-nums">{formatMoney(baseTotals.subtotalPaise, currency)}</span>
        </div>
        {baseTotals.discountPaise > 0 && (
          <div className="flex justify-between text-brand-green">
            <span>Discount ({couponCode})</span>
            <span className="tabular-nums">
              -{formatMoney(baseTotals.discountPaise, currency)}
            </span>
          </div>
        )}
        <div className="flex justify-between text-brand-muted">
          <span>Shipping</span>
          <span className="tabular-nums">
            {finalShippingPaise === 0 ? "Free" : formatMoney(finalShippingPaise, currency)}
          </span>
        </div>
        <div className="flex justify-between border-t border-brand-border pt-3 text-base font-semibold text-brand-text">
          <span>Total</span>
          <span className="tabular-nums">{formatMoney(finalTotalPaise, currency)}</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Demo Mode Notice */}
      <div className="flex items-center gap-2.5 rounded-card border border-brand-gold/50 bg-brand-ivory/70 px-4 py-3 text-xs font-medium text-brand-text">
        <Sparkles className="h-4 w-4 shrink-0 text-brand-gold-dark" aria-hidden />
        <span>
          Demo mode — no real payment is charged. Orders are saved locally in your browser.
        </span>
      </div>

      {/* Mobile Collapsible Order Summary */}
      <div className="rounded-card border border-brand-border bg-brand-surface px-4 shadow-soft lg:hidden">
        <Accordion type="single" collapsible>
          <AccordionItem value="summary" className="border-none">
            <AccordionTrigger className="text-base">
              <span>Order Summary ({safeItems.reduce((s, i) => s + i.qty, 0)} items)</span>
              <span className="mr-2 font-sans text-sm font-semibold text-brand-green">
                {formatMoney(finalTotalPaise, currency)}
              </span>
            </AccordionTrigger>
            <AccordionContent>{orderSummaryContent}</AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="grid gap-8 pb-24 lg:grid-cols-12 lg:pb-0"
      >
        {/* Left Form */}
        <div className="space-y-8 lg:col-span-7">
          {/* 1. Contact */}
          <section className="space-y-4 rounded-card border border-brand-border bg-brand-surface p-6 shadow-soft">
            <h2 className="font-serif text-2xl font-semibold text-brand-text">
              1. Contact Information
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1 sm:col-span-2">
                <label htmlFor="chk-name" className="text-xs font-medium text-brand-text">
                  Full Name
                </label>
                <Input
                  id="chk-name"
                  {...register("fullName")}
                  aria-invalid={Boolean(errors.fullName)}
                  placeholder="e.g. Aarav Sharma"
                />
                {errors.fullName && (
                  <p role="alert" className="text-xs text-red-700">
                    {errors.fullName.message}
                  </p>
                )}
              </div>

              <div className="space-y-1">
                <label htmlFor="chk-email" className="text-xs font-medium text-brand-text">
                  Email Address
                </label>
                <Input
                  id="chk-email"
                  type="email"
                  {...register("email")}
                  aria-invalid={Boolean(errors.email)}
                  placeholder="you@example.com"
                />
                {errors.email && (
                  <p role="alert" className="text-xs text-red-700">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div className="space-y-1">
                <label htmlFor="chk-phone" className="text-xs font-medium text-brand-text">
                  Phone / WhatsApp
                </label>
                <Input
                  id="chk-phone"
                  type="tel"
                  {...register("phone")}
                  aria-invalid={Boolean(errors.phone)}
                  placeholder="+91 98765 43210"
                />
                {errors.phone && (
                  <p role="alert" className="text-xs text-red-700">
                    {errors.phone.message}
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* 2. Shipping Address (skipped for digital-only carts) */}
          {baseTotals.hasPhysicalItems ? (
            <section className="space-y-4 rounded-card border border-brand-border bg-brand-surface p-6 shadow-soft">
              <h2 className="font-serif text-2xl font-semibold text-brand-text">
                2. Shipping Address
              </h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1 sm:col-span-2">
                  <label htmlFor="chk-country" className="text-xs font-medium text-brand-text">
                    Country / Region
                  </label>
                  <select
                    id="chk-country"
                    {...register("country")}
                    className="flex h-10 w-full rounded-lg border border-brand-border bg-brand-surface px-3.5 text-sm text-brand-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green"
                  >
                    {COUNTRIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label htmlFor="chk-pincode" className="text-xs font-medium text-brand-text">
                    {country === "IN" ? "Pincode (6 digits)" : "Postal / ZIP Code"}
                  </label>
                  <Input
                    id="chk-pincode"
                    {...register("pincode")}
                    aria-invalid={Boolean(errors.pincode)}
                    placeholder={country === "IN" ? "e.g. 560001" : "Postal code"}
                  />
                  {errors.pincode && (
                    <p role="alert" className="text-xs text-red-700">
                      {errors.pincode.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1">
                  <label htmlFor="chk-city" className="text-xs font-medium text-brand-text">
                    City
                  </label>
                  <Input
                    id="chk-city"
                    {...register("city")}
                    aria-invalid={Boolean(errors.city)}
                    placeholder="City"
                  />
                  {errors.city && (
                    <p role="alert" className="text-xs text-red-700">
                      {errors.city.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label htmlFor="chk-state" className="text-xs font-medium text-brand-text">
                    State / Province
                  </label>
                  <Input
                    id="chk-state"
                    {...register("state")}
                    aria-invalid={Boolean(errors.state)}
                    placeholder="State"
                  />
                  {errors.state && (
                    <p role="alert" className="text-xs text-red-700">
                      {errors.state.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label htmlFor="chk-line1" className="text-xs font-medium text-brand-text">
                    Address Line 1
                  </label>
                  <Input
                    id="chk-line1"
                    {...register("line1")}
                    aria-invalid={Boolean(errors.line1)}
                    placeholder="House / Flat / Street"
                  />
                  {errors.line1 && (
                    <p role="alert" className="text-xs text-red-700">
                      {errors.line1.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label htmlFor="chk-line2" className="text-xs font-medium text-brand-text">
                    Landmark / Apartment (optional)
                  </label>
                  <Input id="chk-line2" {...register("line2")} placeholder="Optional" />
                </div>
              </div>

              <div className="space-y-3 border-t border-brand-border pt-4">
                <label className="flex cursor-pointer items-center gap-2.5 text-sm text-brand-text">
                  <Checkbox
                    checked={billingSame}
                    onCheckedChange={(v) => setValue("billingSame", v === true)}
                  />
                  <span>Billing address same as shipping</span>
                </label>

                <div className="space-y-1">
                  <label htmlFor="chk-gstin" className="text-xs font-medium text-brand-muted">
                    GSTIN (optional, for business invoices)
                  </label>
                  <Input
                    id="chk-gstin"
                    {...register("gstin")}
                    aria-invalid={Boolean(errors.gstin)}
                    placeholder="15-character GSTIN"
                  />
                  {errors.gstin && (
                    <p role="alert" className="text-xs text-red-700">
                      {errors.gstin.message}
                    </p>
                  )}
                </div>
              </div>

              {/* Delivery Speed */}
              <div className="space-y-2.5 border-t border-brand-border pt-4">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-gold-dark">
                  Delivery Speed
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <RadioCard
                    selected={deliverySpeed === "STANDARD"}
                    onClick={() => setValue("deliverySpeed", "STANDARD")}
                    title="Standard Delivery"
                    description="3–5 business days"
                  />
                  <RadioCard
                    selected={deliverySpeed === "EXPRESS"}
                    onClick={() => setValue("deliverySpeed", "EXPRESS")}
                    title={`Express (+${formatMoney(EXPRESS_SURCHARGE_PAISE, currency)})`}
                    description="1–2 business days priority"
                  />
                </div>
              </div>
            </section>
          ) : (
            <section className="rounded-card border border-brand-border bg-brand-ivory/50 p-5 text-sm text-brand-text">
              Digital-only order — shipping address skipped. Instant download links will appear
              immediately after confirmation.
            </section>
          )}

          {/* 3. Payment */}
          <section className="space-y-4 rounded-card border border-brand-border bg-brand-surface p-6 shadow-soft">
            <h2 className="font-serif text-2xl font-semibold text-brand-text">
              {baseTotals.hasPhysicalItems ? "3. Payment Method" : "2. Payment Method"}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Payment Method">
              {availablePayments.map((pm) => (
                <RadioCard
                  key={pm.id}
                  selected={paymentMethod === pm.id}
                  onClick={() => setValue("paymentMethod", pm.id)}
                  title={pm.label}
                  description={pm.desc}
                />
              ))}
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={processing}
              className="mt-4 hidden w-full lg:inline-flex"
            >
              <Lock className="h-4 w-4" />
              {processing
                ? "Processing Demo Payment…"
                : `Pay ${formatMoney(finalTotalPaise, currency)}`}
            </Button>
          </section>
        </div>

        {/* Sticky Mobile Pay Bar */}
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-brand-border bg-brand-bg/95 px-4 py-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] lg:hidden">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={processing}
            className="w-full"
          >
            <Lock className="h-4 w-4" />
            {processing
              ? "Processing Demo Payment…"
              : `Pay ${formatMoney(finalTotalPaise, currency)}`}
          </Button>
        </div>

        {/* Right Sticky Summary (Desktop) */}
        <aside className="hidden lg:col-span-5 lg:block">
          <div className="sticky top-32 rounded-card border border-brand-border bg-brand-surface p-6 shadow-soft">
            <h2 className="mb-4 font-serif text-2xl font-semibold text-brand-text">
              Order Summary
            </h2>
            {orderSummaryContent}
          </div>
        </aside>
      </form>
    </div>
  );
}
