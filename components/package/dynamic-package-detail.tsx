"use client";

import * as React from "react";
import Link from "next/link";
import productsData from "@/data/products.json";
import type {
  PackageDetail,
  PackageLineProduct,
  ProductSummary,
} from "@/lib/types/catalog";
import { usePackagesStore } from "@/lib/stores/packages-store";
import { useInventoryStore } from "@/lib/stores/inventory-store";
import { useLastPathSegment } from "@/lib/hooks/use-last-path-segment";
import { Container } from "@/components/common/container";
import { SectionHeading } from "@/components/common/section-heading";
import { EmptyState } from "@/components/common/empty-state";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { PackageDetailClient } from "@/components/package/package-detail-client";
import { PackagesGridCard } from "@/components/package/packages-grid-card";

interface DynamicPackageDetailProps {
  slug: string;
}

export function DynamicPackageDetail({ slug: initialSlug }: DynamicPackageDetailProps) {
  const pathSlug = useLastPathSegment(initialSlug);
  const slug = pathSlug || initialSlug;

  const packages = usePackagesStore((s) => s.packages);
  const getMaxPackageStock = useInventoryStore((s) => s.getMaxPackageStock);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const managed = React.useMemo(
    () => packages.find((p) => p.slug === slug),
    [packages, slug]
  );

  const detail = React.useMemo<PackageDetail | null>(() => {
    if (!managed) return null;
    const allProducts = productsData as ProductSummary[];
    const byId = new Map(allProducts.map((p) => [p.id, p]));

    const items: PackageLineProduct[] = managed.items
      .map((ref) => {
        const p = byId.get(ref.productId);
        if (!p) return null;
        return {
          productId: p.id,
          slug: p.slug,
          name: p.name,
          tradition: p.tradition,
          qty: ref.qty,
          pricePaise: p.pricePaise,
          meaning: p.shortDesc,
          image: p.images[0]?.url ?? "/placeholders/featured-vastu.svg",
        };
      })
      .filter((x): x is PackageLineProduct => Boolean(x));

    const worthPaise = items.reduce((sum, i) => sum + i.pricePaise * i.qty, 0);
    const effectiveWorth = Math.max(worthPaise, managed.compareAtPaise);
    const savingsPaise = Math.max(0, effectiveWorth - managed.pricePaise);

    return {
      ...managed,
      gallery: managed.images?.length ? managed.images : [managed.image],
      worthPaise: effectiveWorth,
      savingsPaise,
      items,
      alternativeGroups: [],
      placementSummary:
        "Arrange included pieces in a clean, well-lit corner of your home or workspace facing North-East or East.",
      placementDirection: "NE",
      howToUse:
        "Unbox all included pieces gently, wipe with a soft dry cloth, and place the focal item in the North-East or East zone of your home or workspace.",
      boxDescription:
        "Packed in Soul & Harmony's signature protective gift box with placement notes.",
      faqs: [
        {
          q: "Are all included items authentic?",
          a: "Yes, every item is sourced directly from our main Soul & Harmony product catalog.",
        },
        {
          q: "Can I return a package?",
          a: "Yes, unused packages in original packaging are eligible for our 7-day easy return policy.",
        },
      ],
    };
  }, [managed]);

  const relatedPackages = React.useMemo(() => {
    if (!managed) return [];
    return packages
      .filter((p) => p.slug !== managed.slug && p.status === "PUBLISHED" && p.isActive)
      .slice(0, 4);
  }, [managed, packages]);

  if (!mounted) {
    return (
      <main className="py-12">
        <Container>
          <div className="rounded-2xl border border-brand-border bg-brand-surface p-10 text-center text-sm text-brand-muted">
            Loading package details…
          </div>
        </Container>
      </main>
    );
  }

  if (!detail || !managed) {
    return (
      <main className="py-14">
        <Container>
          <EmptyState
            title="Package not found"
            description="This package may have been unpublished or removed."
            action={
              <Button asChild variant="primary">
                <Link href="/packages">Browse All Packages</Link>
              </Button>
            }
          />
        </Container>
      </main>
    );
  }

  const compStock = getMaxPackageStock(managed.items);
  const sellableStock =
    managed.stockLimit !== null ? Math.min(compStock, managed.stockLimit) : compStock;

  return (
    <main className="py-8 sm:py-12">
      <Container className="space-y-12">
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: "Packages", href: "/packages" },
            { label: detail.collection, href: `/packages?collection=${detail.collectionSlug}` },
            { label: detail.name },
          ]}
        />

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-brand-border bg-brand-ivory/50 px-4 py-2.5 text-xs">
          <span className="font-medium text-brand-muted">
            SKU: <strong className="text-brand-text">{managed.sku}</strong>
          </span>
          <span
            className={
              sellableStock > 0
                ? "font-semibold text-[#1E6B3A]"
                : "font-semibold text-destructive"
            }
          >
            {sellableStock > 0
              ? `In Stock (${sellableStock} sets ready to ship · Demo Inventory)`
              : "Currently Out of Stock"}
          </span>
        </div>

        <PackageDetailClient pkg={detail} />

        {relatedPackages.length > 0 && (
          <section className="space-y-6 border-t border-brand-border pt-10">
            <SectionHeading
              eyebrow="You May Also Like"
              title="Related Harmony Packages"
              subtitle="Curated gift sets from our collection."
            />
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {relatedPackages.map((item) => (
                <PackagesGridCard key={item.id} pkg={item} />
              ))}
            </div>
          </section>
        )}
      </Container>
    </main>
  );
}
