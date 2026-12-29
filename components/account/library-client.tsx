"use client";

import * as React from "react";
import Link from "next/link";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { useOrdersStore } from "@/lib/stores/orders-store";
import { SectionHeading } from "@/components/common/section-heading";
import { EmptyState } from "@/components/common/empty-state";
import { Button } from "@/components/ui/button";

export function AccountLibraryClient() {
  const ordersByNumber = useOrdersStore((s) => s.ordersByNumber);
  const orders = React.useMemo(() => Object.values(ordersByNumber), [ordersByNumber]);

  const entitlements = orders
    .filter((o) => o.status !== "CANCELLED")
    .flatMap((o) =>
      o.items
        .filter((i) => i.type === "DIGITAL" || i.type === "KIT")
        .map((i) => ({ orderNumber: o.orderNumber, item: i }))
    );

  const handleDownload = (orderNumber: string, name: string) => {
    const content = `Soul & Harmony — Digital Entitlement\nOrder: ${orderNumber}\nTitle: ${name}\n\nThank you for practicing mindful living.\n`;
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${orderNumber}-digital.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Download started", { description: name });
  };

  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="Instant Access"
        title="My Digital Library"
        subtitle="Download your purchased eBooks, audio guides, and personalized kit booklets."
      />

      {entitlements.length === 0 ? (
        <EmptyState
          icon={<Download className="h-5 w-5" />}
          title="No digital items yet"
          description="Purchased digital guides and personalized kit booklets will appear here automatically."
          action={
            <Button asChild variant="primary">
              <Link href="/digital">Explore Digital Library</Link>
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {entitlements.map(({ orderNumber, item }) => (
            <div
              key={`${orderNumber}-${item.lineKey}`}
              className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-brand-border bg-brand-surface p-4 shadow-soft"
            >
              <div>
                <p className="font-serif text-lg font-semibold text-brand-text">{item.name}</p>
                <p className="text-xs text-brand-muted">Order {orderNumber}</p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => handleDownload(orderNumber, item.name)}
              >
                <Download className="h-3.5 w-3.5" />
                Download
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
