import type { Metadata } from "next";
import Link from "next/link";
import { getProducts } from "@/lib/data/products";
import { Container } from "@/components/common/container";
import { SectionHeading } from "@/components/common/section-heading";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { CartPageClient } from "@/components/checkout/cart-page-client";

export const metadata: Metadata = {
  title: "Shopping Bag",
};

export default async function CartPage() {
  const { data: recommended } = await getProducts({ sort: "popular", pageSize: 4 });

  return (
    <main className="py-10 sm:py-14">
      <Container className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Shopping Bag" }]} />
          <Link href="/shop" className="inline-flex min-h-6 items-center text-sm font-medium text-brand-green hover:underline">
            ← Continue shopping
          </Link>
        </div>
        <SectionHeading eyebrow="Your Bag" title="Shopping Bag" />
        <CartPageClient recommendedProducts={recommended} />
      </Container>
    </main>
  );
}
