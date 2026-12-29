import type { Metadata } from "next";
import { OrderDetailClient } from "@/components/account/order-detail-client";
import { STATIC_ID_PLACEHOLDER } from "@/lib/hooks/static-id";

// Pre-render one placeholder page for the static export; the real id is read from the URL.
export function generateStaticParams() {
  return [{ no: STATIC_ID_PLACEHOLDER }];
}

export const metadata: Metadata = { title: "Order Details" };

export default function OrderDetailPage() {
  return <OrderDetailClient />;
}
