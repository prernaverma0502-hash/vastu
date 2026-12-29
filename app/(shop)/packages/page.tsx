import { Suspense } from "react";
import type { Metadata } from "next";
import { getPackageCollections, getPackages } from "@/lib/data/packages";
import { getGoals } from "@/lib/data/products";
import { PackagesPageView } from "@/components/package/packages-page-view";
import { BreadcrumbJsonLd } from "@/components/vastu/sections";

export const metadata: Metadata = {
  title: "Curated Harmony Packages",
  description:
    "Explore ready-to-gift Vastu, Feng Shui, and sacred spiritual packages across 10 collections.",
  alternates: {
    canonical: "/packages",
  },
};


export default async function PackagesPage() {

  const [packages, collections, goals] = await Promise.all([
    getPackages(),
    getPackageCollections(),
    getGoals(),
  ]);

  return (
    <main>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", path: "/" },
          { name: "Packages", path: "/packages" },
        ]}
      />
      <Suspense fallback={null}>
        <PackagesPageView
          packages={packages}
          collections={collections}
          goals={goals}
          basePath="/packages"
          eyebrow="10 Curated Collections"
          title="Ready-to-Gift Harmony Packages"
          subtitle="Thoughtfully paired, tradition-safe gift sets priced 15–25% below individual items."
          breadcrumbs={[{ label: "Home", href: "/" }, { label: "Packages" }]}
        />
      </Suspense>
    </main>
  );
}
