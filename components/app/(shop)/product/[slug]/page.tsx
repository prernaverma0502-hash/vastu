import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getAllProductSlugs,
  getPackagesForProduct,
  getProductBySlug,
  getRelatedProducts,
} from "@/lib/data/products";
import { Container } from "@/components/common/container";
import { SectionHeading } from "@/components/common/section-heading";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { ProductDetailClient } from "@/components/product/product-detail-client";
import { ProductCard } from "@/components/product/product-card";
import { PackageCard } from "@/components/package/package-card";
import { RecentlyViewedStrip } from "@/components/product/recently-viewed-strip";

export async function generateStaticParams() {
  const slugs = await getAllProductSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product Not Found" };

  return {
    title: product.name,
    description: product.shortDesc,
    alternates: {
      canonical: `/product/${product.slug}`,
    },
    openGraph: {
      title: product.name,
      description: product.shortDesc,
      images: product.images[0] ? [{ url: product.images[0].url, alt: product.images[0].alt }] : [],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const [relatedProducts, includedPackages] = await Promise.all([
    getRelatedProducts(product, 4),
    getPackagesForProduct(product, 3),
  ]);

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.images.map((img) => img.url),
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: (product.pricePaise / 100).toFixed(2),
      availability: product.inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: product.rating,
      reviewCount: product.reviewCount,
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "/" },
      {
        "@type": "ListItem",
        position: 2,
        name: product.category,
        item: `/shop/${product.categorySlug}`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: product.name,
        item: `/product/${product.slug}`,
      },
    ],
  };

  return (
    <main className="py-10 pb-24 sm:py-12 lg:pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <Container className="space-y-14">
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: product.category, href: `/shop/${product.categorySlug}` },
            { label: product.name },
          ]}
        />

        <ProductDetailClient product={product} />

        {/* Included in Packages */}
        {includedPackages.length > 0 && (
          <section className="space-y-6 border-t border-brand-border pt-12">
            <SectionHeading
              eyebrow="Bundle & Save"
              title="Included in These Packages"
              subtitle="Curated tradition-safe sets featuring complementary pieces."
            />
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {includedPackages.map((pkg) => (
                <PackageCard key={pkg.id} pkg={pkg} />
              ))}
            </div>
          </section>
        )}

        {/* Complete the Harmony (Tradition-Safe Related) */}
        {relatedProducts.length > 0 && (
          <section className="space-y-6 border-t border-brand-border pt-12">
            <SectionHeading
              eyebrow="Tradition-Safe Pairing"
              title="Complete the Harmony"
              subtitle="Compatible items from the same tradition and universal wellness pieces."
            />
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {relatedProducts.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}

        {/* Recently Viewed */}
        <RecentlyViewedStrip currentSlug={product.slug} />
      </Container>
    </main>
  );
}
