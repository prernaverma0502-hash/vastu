import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/common/container";
import { SectionHeading } from "@/components/common/section-heading";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { CheckoutClient } from "@/components/checkout/checkout-client";

export const metadata: Metadata = {
  title: "Checkout",
};

export default function CheckoutPage() {
  return (
    <main className="py-10 sm:py-14">
      <Container className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Breadcrumb
            items={[
              { label: "Home", href: "/" },
              { label: "Bag", href: "/cart" },
              { label: "Checkout" },
            ]}
          />
          <Link href="/shop" className="inline-flex min-h-6 items-center text-sm font-medium text-brand-green hover:underline">
            ← Continue shopping
          </Link>
        </div>
        <SectionHeading eyebrow="Demo Checkout" title="Complete Your Order" />
        <CheckoutClient />
      </Container>
    </main>
  );
}
