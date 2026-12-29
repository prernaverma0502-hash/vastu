import { Suspense } from "react";
import type { Metadata } from "next";
import { getProducts } from "@/lib/data/products";
import { ProductListing } from "@/components/product/product-listing";
import { BreadcrumbJsonLd } from "@/components/vastu/sections";

export const metadata: Metadata = {
  title: "Search",
  alternates: {
    canonical: "/search",
  },
};

export default async function SearchPage() {
  const result = await getProducts({ pageSize: 9 });

  const title = "Search All Products";

  return (
    <main>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", path: "/" },
          { name: "Search", path: "/search" },
        ]}
      />
      <Suspense fallback={null}>
        <ProductListing
          products={result.data}
          meta={result.meta}
          facets={result.facets}
          basePath="/search"
          eyebrow="Search"
          title={title}
          description="Filter results by tradition, life goal, space, material, or price."
          breadcrumbs={[{ label: "Home", href: "/" }, { label: "Search" }]}
        />
      </Suspense>
    </main>
  );
}
