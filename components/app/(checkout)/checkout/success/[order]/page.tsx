import type { Metadata } from "next";
import { Container } from "@/components/common/container";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { OrderSuccessClient } from "@/components/checkout/order-success-client";
import { STATIC_ID_PLACEHOLDER } from "@/lib/hooks/static-id";

// Pre-render one placeholder page for the static export; the real id is read from the URL.
export function generateStaticParams() {
  return [{ order: STATIC_ID_PLACEHOLDER }];
}

export const metadata: Metadata = {
  title: "Order Confirmed",
};

export default async function OrderSuccessPage({
  params,
}: {
  params: Promise<{ order: string }>;
}) {
  const { order } = await params;

  return (
    <main className="py-10 sm:py-14">
      <Container className="space-y-8">
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: "Checkout", href: "/checkout" },
            { label: "Order Confirmed" },
          ]}
        />
        <OrderSuccessClient orderNumber={order} />
      </Container>
    </main>
  );
}
