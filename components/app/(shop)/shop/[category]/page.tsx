import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCategories, getCategoryBySlug, getProducts } from "@/lib/data/products";
import { ProductListing } from "@/components/product/product-listing";
import { BreadcrumbJsonLd } from "@/components/vastu/sections";

export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  const info = await getCategoryBySlug(category);
  if (!info) return { title: "Category Not Found" };
  return {
    title: info.name,
    description: info.description,
    alternates: {
      canonical: `/shop/${category}`,
    },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const info = await getCategoryBySlug(category);
  if (!info) notFound();

  const result = await getProducts({ category, pageSize: 9 });

  return (
    <main>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", path: "/" },
          { name: "Shop", path: "/shop" },
          { name: info.name, path: `/shop/${category}` },
        ]}
      />
      <Suspense fallback={null}>
        <ProductListing
          products={result.data}
          meta={result.meta}
          facets={result.facets}
          basePath={`/shop/${category}`}
          lockedFilters={{ category }}
          eyebrow="Category"
          title={info.name}
          description={info.description}
          breadcrumbs={[
            { label: "Home", href: "/" },
            { label: "Shop", href: "/shop" },
            { label: info.name },
          ]}
        />
      </Suspense>
    </main>
  );
}
