import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getPackageCollectionBySlug,
  getPackageCollections,
  getPackages,
} from "@/lib/data/packages";
import { getGoals } from "@/lib/data/products";
import { PackagesListing } from "@/components/package/packages-listing";
import { BreadcrumbJsonLd } from "@/components/vastu/sections";

export async function generateStaticParams() {
  const collections = await getPackageCollections();
  return collections.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const col = await getPackageCollectionBySlug(slug);
  if (!col) return { title: "Collection Not Found" };
  return {
    title: col.name,
    description: col.description,
    alternates: {
      canonical: `/packages/collection/${slug}`,
    },
  };
}


export default async function PackageCollectionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const col = await getPackageCollectionBySlug(slug);
  if (!col) notFound();


  const [packages, collections, goals] = await Promise.all([
    getPackages({ collection: slug }),
    getPackageCollections(),
    getGoals(),
  ]);

  return (
    <main>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", path: "/" },
          { name: "Packages", path: "/packages" },
          { name: col.name, path: `/packages/collection/${slug}` },
        ]}
      />
      <Suspense fallback={null}>
        <PackagesListing
          packages={packages}
          collections={collections}
          goals={goals}
          basePath={`/packages/collection/${slug}`}
          lockedCollection={slug}
          eyebrow="Package Collection"
          title={col.name}
          subtitle={col.description}
          breadcrumbs={[
            { label: "Home", href: "/" },
            { label: "Packages", href: "/packages" },
            { label: col.name },
          ]}
        />
      </Suspense>
    </main>
  );
}
