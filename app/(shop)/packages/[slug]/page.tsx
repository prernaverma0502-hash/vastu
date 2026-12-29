import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getAllPackageSlugs,
  getPackageBySlug,
  getSimilarPackages,
} from "@/lib/data/packages";
import { Container } from "@/components/common/container";
import { SectionHeading } from "@/components/common/section-heading";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { PackageDetailClient } from "@/components/package/package-detail-client";
import { getPackageRating, PackagesGridCard } from "@/components/package/packages-grid-card";
import { DynamicPackageDetail } from "@/components/package/dynamic-package-detail";
import { ProductReviewsSection } from "@/components/product/product-reviews-section";

export async function generateStaticParams() {
  const slugs = await getAllPackageSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const pkg = await getPackageBySlug(slug);
  if (!pkg) return { title: "Package Not Found" };

  return {
    title: pkg.name,
    description: pkg.shortDesc,
    alternates: {
      canonical: `/packages/${pkg.slug}`,
    },
  };
}

export default async function PackageDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const pkg = await getPackageBySlug(slug);
  if (!pkg) {
    return <DynamicPackageDetail slug={slug} />;
  }

  const similarPackages = await getSimilarPackages(pkg, 3);
  const pkgRating = getPackageRating(pkg);

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: pkg.name,
    description: pkg.shortDesc,
    image: pkg.gallery.map((g) => g.url),
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: (pkg.pricePaise / 100).toFixed(2),
      availability: "https://schema.org/InStock",
    },
  };

  return (
    <main className="py-10 sm:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />

      <Container className="space-y-14">
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: "Packages", href: "/packages" },
            { label: pkg.collection, href: `/packages/collection/${pkg.collectionSlug}` },
            { label: pkg.name },
          ]}
        />

        <PackageDetailClient pkg={pkg} />

        <ProductReviewsSection
          productSlug={`package-${pkg.slug}`}
          productName={pkg.name}
          rating={pkgRating.rating}
          reviewCount={pkgRating.reviewCount}
        />

        {similarPackages.length > 0 && (
          <section className="space-y-6 border-t border-brand-border pt-12">
            <SectionHeading
              eyebrow="You May Also Like"
              title="Similar Harmony Packages"
              subtitle="Tradition-compatible gift sets curated for balanced living."
            />
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {similarPackages.map((item) => (
                <PackagesGridCard key={item.id} pkg={item} />
              ))}
            </div>
          </section>
        )}
      </Container>
    </main>
  );
}
