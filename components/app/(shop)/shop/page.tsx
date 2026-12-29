import { Suspense } from "react";
import type { Metadata } from "next";
import { getProducts } from "@/lib/data/products";
import { ProductListing } from "@/components/product/product-listing";
import { BreadcrumbJsonLd } from "@/components/vastu/sections";

export const metadata: Metadata = {
  title: "Shop All Products",
  description:
    "Browse Vastu, Feng Shui, crystals, and sacred spiritual products across 9 traditions.",
  alternates: {
    canonical: "/shop",
  },
};

export default async function ShopPage() {
  const result = await getProducts({ pageSize: 9 });

  return (
    <main>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", path: "/" },
          { name: "Shop", path: "/shop" },
        ]}
      />
      <Suspense fallback={null}>
        <ProductListing
          products={result.data}
          meta={result.meta}
          facets={result.facets}
          basePath="/shop"
          eyebrow="Catalogue"
          title="All Curated Products"
          description="Artisan-sourced Vastu, crystal, and spiritual essentials. Filter by tradition, life goal, or space."
          breadcrumbs={[{ label: "Home", href: "/" }, { label: "Shop" }]}
        />
      </Suspense>
    </main>
  );
}
