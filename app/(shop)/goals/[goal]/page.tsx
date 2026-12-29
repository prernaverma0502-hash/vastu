import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getGoalBySlug, getGoals, getProducts } from "@/lib/data/products";
import { ProductListing } from "@/components/product/product-listing";
import { BreadcrumbJsonLd } from "@/components/vastu/sections";

export async function generateStaticParams() {
  const goals = await getGoals();
  return goals.map((g) => ({ goal: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ goal: string }>;
}): Promise<Metadata> {
  const { goal } = await params;
  const info = await getGoalBySlug(goal);
  if (!info) return { title: "Goal Not Found" };
  return {
    title: info.name,
    description: info.description,
    alternates: {
      canonical: `/goals/${goal}`,
    },
  };
}

export default async function GoalPage({
  params,
}: {
  params: Promise<{ goal: string }>;
}) {
  const { goal } = await params;
  const info = await getGoalBySlug(goal);
  if (!info) notFound();

  const result = await getProducts({ goal, pageSize: 9 });

  return (
    <main>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", path: "/" },
          { name: "Shop", path: "/shop" },
          { name: info.name, path: `/goals/${goal}` },
        ]}
      />
      <Suspense fallback={null}>
        <ProductListing
          products={result.data}
          meta={result.meta}
          facets={result.facets}
          basePath={`/goals/${goal}`}
          lockedFilters={{ goal }}
          eyebrow="Shop by Life Goal"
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
