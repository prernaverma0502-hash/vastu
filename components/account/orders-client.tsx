"use client";

import Link from "next/link";
import { Package } from "lucide-react";
import { useOrdersStore } from "@/lib/stores/orders-store";
import { formatMoney } from "@/lib/utils/money";
import { SectionHeading } from "@/components/common/section-heading";
import { EmptyState } from "@/components/common/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function AccountOrdersClient() {
  const orderNumbers = useOrdersStore((s) => s.orderNumbers);
  const ordersByNumber = useOrdersStore((s) => s.ordersByNumber);
  const orders = orderNumbers
    .map((no) => ordersByNumber[no])
    .filter((o): o is NonNullable<typeof o> => Boolean(o));

  return (
    <div className="space-y-6">
      <SectionHeading eyebrow="Order History" title="My Orders" />

      {orders.length === 0 ? (
        <EmptyState
          icon={<Package className="h-5 w-5" />}
          title="No orders yet"
          description="Your completed demo orders will appear here with tracking and printable invoices."
          action={
            <Button asChild variant="primary">
              <Link href="/shop">Explore Shop</Link>
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Link
              key={order.orderNumber}
              href={`/account/orders/${order.orderNumber}`}
              className="flex flex-col justify-between gap-4 rounded-card border border-brand-border bg-brand-surface p-5 shadow-soft transition-all hover:border-brand-gold sm:flex-row sm:items-center"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-semibold text-brand-text">
                    {order.orderNumber}
                  </span>
                  <Badge variant="gold">{order.status}</Badge>
                </div>
                <p className="text-xs text-brand-muted">
                  {new Date(order.createdAt).toLocaleDateString()} · {order.items.length} items
                </p>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-base font-semibold tabular-nums text-brand-text">
                  {formatMoney(order.totalPaise, order.currency)}
                </span>
                <span className="text-xs font-medium text-brand-green">View Details →</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
