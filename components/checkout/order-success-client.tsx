"use client";

import * as React from "react";
import Link from "next/link";
import { CheckCircle2, Download, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { useOrdersStore } from "@/lib/stores/orders-store";
import { formatMoney } from "@/lib/utils/money";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/common/empty-state";
import { useLastPathSegment } from "@/lib/hooks/use-last-path-segment";

interface OrderSuccessClientProps {
  orderNumber: string;
}

export function OrderSuccessClient({ orderNumber: orderNumberProp }: OrderSuccessClientProps) {
  const orderNumber = useLastPathSegment(orderNumberProp);
  const order = useOrdersStore((s) => s.ordersByNumber[orderNumber]);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="rounded-card border border-brand-border bg-brand-surface p-10 text-center text-sm text-brand-muted">
        Loading order confirmation…
      </div>
    );
  }

  if (!order) {
    return (
      <EmptyState
        title="Order not found on this device"
        description="Demo orders are stored locally in your browser. Place a new order or return to the shop."
        action={
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button asChild variant="primary">
              <Link href="/shop">Continue shopping</Link>
            </Button>
            <Button asChild variant="secondary">
              <Link href="/">Back to Home</Link>
            </Button>
          </div>
        }
      />
    );
  }

  const digitalOrKitItems = order.items.filter(
    (i) => i.type === "DIGITAL" || i.type === "KIT"
  );

  const handleDemoDownload = (name: string) => {
    const content = `Soul & Harmony — Digital Guide\nOrder: ${order.orderNumber}\nItem: ${name}\n\nThank you for choosing positive, mindful living.\n`;
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${order.orderNumber}-guide.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Download started", { description: name });
  };

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div className="rounded-card border border-brand-border bg-brand-ivory/50 p-8 text-center shadow-soft">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-brand-green text-brand-bg">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <Badge variant="gold">Order Confirmed · {order.status}</Badge>
        <h1 className="mt-3 font-serif text-3xl font-semibold text-brand-text sm:text-4xl">
          Thank you, {order.fullName}
        </h1>
        <p className="mt-2 text-sm text-brand-muted">
          Order <strong className="font-mono text-brand-text">{order.orderNumber}</strong> has
          been recorded (Demo mode). A confirmation summary has been prepared for{" "}
          <strong>{order.email}</strong>.
        </p>
      </div>

      {/* Digital / Booklet Downloads */}
      {digitalOrKitItems.length > 0 && (
        <div className="space-y-3 rounded-card border border-brand-gold/40 bg-brand-surface p-6 shadow-soft">
          <h2 className="font-serif text-2xl font-semibold text-brand-text">
            Your Instant Downloads
          </h2>
          <div className="space-y-2">
            {digitalOrKitItems.map((item) => (
              <div
                key={item.lineKey}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-brand-border bg-brand-ivory/40 px-4 py-3"
              >
                <span className="text-sm font-medium text-brand-text">{item.name}</span>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => handleDemoDownload(item.name)}
                >
                  <Download className="h-3.5 w-3.5" />
                  Download Guide
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Summary */}
      <div className="space-y-4 rounded-card border border-brand-border bg-brand-surface p-6 shadow-soft">
        <h2 className="font-serif text-2xl font-semibold text-brand-text">Order Summary</h2>
        <ul className="divide-y divide-brand-border">
          {order.items.map((item) => (
            <li key={item.lineKey} className="flex justify-between py-3 text-sm">
              <span>
                {item.qty}× {item.name}
              </span>
              <span className="font-semibold tabular-nums">
                {formatMoney(item.pricePaise * item.qty, order.currency)}
              </span>
            </li>
          ))}
        </ul>

        <div className="space-y-1.5 border-t border-brand-border pt-3 text-sm">
          <div className="flex justify-between text-brand-muted">
            <span>Subtotal</span>
            <span>{formatMoney(order.subtotalPaise, order.currency)}</span>
          </div>
          {order.discountPaise > 0 && (
            <div className="flex justify-between text-brand-green">
              <span>Discount</span>
              <span>-{formatMoney(order.discountPaise, order.currency)}</span>
            </div>
          )}
          <div className="flex justify-between text-brand-muted">
            <span>Shipping</span>
            <span>
              {order.shippingPaise === 0
                ? "Free"
                : formatMoney(order.shippingPaise, order.currency)}
            </span>
          </div>
          <div className="flex justify-between border-t border-brand-border pt-2 text-base font-semibold text-brand-text">
            <span>Total Paid ({order.paymentMethod})</span>
            <span>{formatMoney(order.totalPaise, order.currency)}</span>
          </div>
        </div>

        {order.shippingAddress && (
          <div className="border-t border-brand-border pt-4 text-xs text-brand-muted">
            <p className="font-semibold uppercase tracking-wider text-brand-text">
              Shipping To ({order.deliverySpeed})
            </p>
            <p className="mt-1">
              {order.shippingAddress.line1}, {order.shippingAddress.city},{" "}
              {order.shippingAddress.state} {order.shippingAddress.pincode} (
              {order.shippingAddress.country})
            </p>
          </div>
        )}
      </div>

      {/* Create Account Prompt */}
      <div className="flex flex-col items-start justify-between gap-4 rounded-card border border-brand-border bg-brand-ivory/40 p-6 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h3 className="font-serif text-xl font-semibold text-brand-text">
            Save your orders &amp; personalized plans
          </h3>
          <p className="text-xs text-brand-muted">
            Sign in with demo OTP to manage orders, saved kits, and consultations.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="secondary">
            <Link href="/login">
              <UserPlus className="h-4 w-4" />
              Create Account
            </Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href="/">Back to Home</Link>
          </Button>
          <Button asChild variant="primary">
            <Link href="/shop">Continue shopping</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
