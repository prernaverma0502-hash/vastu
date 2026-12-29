"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useLastPathSegment } from "@/lib/hooks/use-last-path-segment";
import { CheckCircle2, Printer, Truck } from "lucide-react";
import { toast } from "sonner";
import { useOrdersStore } from "@/lib/stores/orders-store";
import { formatMoney } from "@/lib/utils/money";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { EmptyState } from "@/components/common/empty-state";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const TIMELINE_STEPS = ["PAID", "PROCESSING", "PACKED", "SHIPPED", "DELIVERED"];

export function OrderDetailClient() {
  const params = useParams<{ no: string }>();
  const orderNo = useLastPathSegment(params.no);

  const order = useOrdersStore((s) => s.ordersByNumber[orderNo]);
  const cancelOrder = useOrdersStore((s) => s.cancelOrder);
  const requestReturn = useOrdersStore((s) => s.requestReturn);

  const [reason, setReason] = React.useState("");
  const [cancelOpen, setCancelOpen] = React.useState(false);
  const [returnOpen, setReturnOpen] = React.useState(false);

  if (!order) {
    return (
      <EmptyState
        title="Order not found"
        description="This order could not be found in your local order history."
        action={
          <Button asChild variant="primary">
            <Link href="/account/orders">Back to Orders</Link>
          </Button>
        }
      />
    );
  }

  const handleCancel = () => {
    cancelOrder(order.orderNumber, reason.trim() || "Cancelled by customer");
    toast.success("Order cancelled");
    setReason("");
    setCancelOpen(false);
  };

  const handleReturn = () => {
    requestReturn(order.orderNumber, reason.trim() || "Return requested by customer");
    toast.success("Return request submitted");
    setReason("");
    setReturnOpen(false);
  };

  const isTerminal =
    order.status === "CANCELLED" || order.status === "RETURN_REQUESTED";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/account/orders"
            className="text-xs font-medium text-brand-green hover:underline print:hidden"
          >
            ← Back to Orders
          </Link>
          <div className="mt-1 flex items-center gap-3">
            <h1 className="font-serif text-3xl font-semibold text-brand-text">
              Order {order.orderNumber}
            </h1>
            <Badge variant="gold">{order.status}</Badge>
          </div>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => window.print()}
          className="print:hidden"
        >
          <Printer className="h-4 w-4" />
          Print Invoice
        </Button>
      </div>

      {/* Status Timeline */}
      {!isTerminal && (
        <div className="rounded-card border border-brand-border bg-brand-surface p-5 shadow-soft">
          <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-brand-gold-dark">
            Order Timeline
          </p>
          <div className="grid grid-cols-5 gap-2 text-center text-xs">
            {TIMELINE_STEPS.map((st, idx) => {
              const activeIdx = Math.max(0, TIMELINE_STEPS.indexOf(order.status));
              const done = idx <= activeIdx;
              return (
                <div key={st} className="flex flex-col items-center gap-1.5">
                  <CheckCircle2
                    className={`h-5 w-5 ${
                      done ? "text-brand-green" : "text-brand-border"
                    }`}
                  />
                  <span className={done ? "font-semibold text-brand-text" : "text-brand-muted"}>
                    {st}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="mt-4 flex items-center gap-2 rounded-lg bg-brand-ivory/60 px-3 py-2 text-xs text-brand-muted">
            <Truck className="h-4 w-4 text-brand-green" />
            <span>Demo tracking ID: SH-TRK-{order.orderNumber.slice(-5)} · Dispatches within 24–48h</span>
          </div>
        </div>
      )}

      {/* Invoice / Summary */}
      <div className="space-y-4 rounded-card border border-brand-border bg-brand-surface p-6 shadow-soft">
        <div className="flex flex-wrap justify-between gap-4 border-b border-brand-border pb-4 text-xs text-brand-muted">
          <div>
            <p className="font-semibold text-brand-text">Billed To</p>
            <p>{order.fullName}</p>
            <p>{order.email}</p>
            <p>{order.phone}</p>
          </div>
          {order.shippingAddress && (
            <div>
              <p className="font-semibold text-brand-text">Shipped To</p>
              <p>{order.shippingAddress.line1}</p>
              <p>
                {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
                {order.shippingAddress.pincode}
              </p>
            </div>
          )}
        </div>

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
            <span>Total ({order.paymentMethod})</span>
            <span>{formatMoney(order.totalPaise, order.currency)}</span>
          </div>
        </div>
      </div>

      {/* Cancel / Return Actions */}
      {!isTerminal && (
        <div className="flex flex-wrap gap-3 print:hidden">
          <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
            <DialogTrigger asChild>
              <Button variant="secondary">Cancel Order</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Cancel Order {order.orderNumber}</DialogTitle>
                <DialogDescription>
                  Tell us why you would like to cancel this demo order.
                </DialogDescription>
              </DialogHeader>
              <Textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Reason for cancellation (optional)"
              />
              <DialogFooter>
                <Button variant="primary" onClick={handleCancel}>
                  Confirm Cancellation
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Dialog open={returnOpen} onOpenChange={setReturnOpen}>
            <DialogTrigger asChild>
              <Button variant="ghost">Request Return</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Request Return</DialogTitle>
                <DialogDescription>
                  Eligible within 7 days of delivery for unused items.
                </DialogDescription>
              </DialogHeader>
              <Textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Reason for return"
              />
              <DialogFooter>
                <Button variant="primary" onClick={handleReturn}>
                  Submit Return Request
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      )}
    </div>
  );
}
