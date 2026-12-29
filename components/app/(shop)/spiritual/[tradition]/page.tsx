import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getTraditionBySlug,
  getTraditionPackages,
  getTraditionProducts,
  getTraditions,
  getUniversalWellnessProducts,
} from "@/lib/data/traditions";
import { getArticles } from "@/lib/data/articles";
import { cn } from "@/lib/utils/cn";
import { Container } from "@/components/common/container";
import { SectionHeading } from "@/components/common/section-heading";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { PackageCard } from "@/components/package/package-card";
import { ProductCard } from "@/components/product/product-card";
import { TraditionProductsFilter } from "@/components/spiritual/tradition-products-filter";
import { MeaningUsageBlock } from "@/components/spiritual/meaning-usage-block";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export async function generateStaticParams() {
  const all = await getTraditions();
  return all.map((t) => ({ tradition: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ tradition: string }>;
}): Promise<Metadata> {
  const { tradition: slug } = await params;
  const info = await getTraditionBySlug(slug);
  if (!info) return { title: "Tradition Not Found" };
  return {
    title: `${info.name} Spiritual Collection`,
    description: info.intro,
    alternates: { canonical: `/spiritual/${info.slug}` },
  };
}

export default async function TraditionDetailPage({
  params,
}: {
  params: Promise<{ tradition: string }>;
}) {
  const { tradition: slug } = await params;
  const info = await getTraditionBySlug(slug);
  if (!info) notFound();

  const [products, packages, universalProducts, articles] = await Promise.all([
    getTraditionProducts(info.tradition),
    getTraditionPackages(info.tradition),
    getUniversalWellnessProducts(4),
    getArticles(),
  ]);

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "/" },
      { "@type": "ListItem", position: 2, name: "Spiritual", item: "/spiritual" },
      {
        "@type": "ListItem",
        position: 3,
        name: `${info.name} Collection`,
        item: `/spiritual/${info.slug}`,
      },
    ],
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: info.faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };

  return (
    <main className="py-10 sm:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <Container className="space-y-14">
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: "Spiritual", href: "/spiritual" },
            { label: `${info.name} Collection` },
          ]}
        />

        {/* Themed Hero */}
        <section
          className={cn(
            "grid items-center gap-8 rounded-card border p-6 shadow-soft sm:p-10 lg:grid-cols-12",
            info.accentBg,
            info.accentBorder
          )}
        >
          <div className="space-y-4 lg:col-span-8">
            <div className="inline-flex items-center gap-2.5 rounded-pill border border-brand-border bg-brand-surface/90 px-3.5 py-1 text-xs font-semibold">
              <span aria-hidden className={cn("text-base", info.accentText)}>
                {info.symbol}
              </span>
              <span className={info.accentText}>{info.name} Heritage</span>
            </div>
            <h1 className="font-serif font-semibold text-brand-text">
              {info.name} Spiritual Collection
            </h1>
            <p className="max-w-[70ch] text-sm leading-relaxed text-brand-text/85 sm:text-base">
              {info.intro}
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Button asChild variant="primary">
                <Link href={`/kit-builder?tradition=${info.slug}`}>
                  Build a {info.name} Kit
                </Link>
              </Button>
            </div>
          </div>

          <div className="relative aspect-square w-full overflow-hidden rounded-card border border-brand-border bg-brand-surface lg:col-span-4">
            <Image
              src={info.heroImage.url}
              alt={info.heroImage.alt}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 33vw"
              className="object-cover"
            />
          </div>
        </section>

        {/* Products & Category Chips */}
        <section className="space-y-6" data-testid="tradition-products-section">
          <SectionHeading
            eyebrow={`${info.name} Essentials`}
            title={`Curated ${info.name} Pieces`}
            subtitle={`Only ${info.name}-compatible items appear in this collection.`}
          />
          <TraditionProductsFilter
            products={products}
            traditionName={info.name}
            traditionSlug={info.slug}
          />
        </section>

        {/* Meaning & Usage */}
        <MeaningUsageBlock traditionName={info.name} paragraphs={info.meaningAndUsage} />

        {/* Festivals & Occasions */}
        <section className="space-y-5">
          <SectionHeading eyebrow="Celebrations" title="Festivals & Occasions" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {info.festivals.map((fest) => (
              <div
                key={fest.name}
                className="rounded-card border border-brand-border bg-brand-surface p-5 shadow-soft"
              >
                <h3 className="font-serif text-xl font-semibold text-brand-text">
                  {fest.name}
                </h3>
                <p className="mt-1.5 text-sm text-brand-muted">{fest.note}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Tradition-Only Gift Packages */}
        {packages.length > 0 && (
          <section className="space-y-6" data-testid="tradition-packages-section">
            <SectionHeading
              eyebrow="Gift Sets"
              title={`${info.name} Packages`}
              subtitle={`Packages exclusively aligned with ${info.name} tradition rules.`}
            />
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {packages.map((pkg) => (
                <PackageCard key={pkg.id} pkg={pkg} />
              ))}
            </div>
          </section>
        )}

        {/* Related Guides */}
        <section className="space-y-5">
          <SectionHeading eyebrow="Learn" title="Related Guides" />
          <div className="grid gap-4 sm:grid-cols-3">
            {articles.slice(0, 3).map((art) => (
              <Link
                key={art.id}
                href={`/learn/${art.slug}`}
                className="rounded-card border border-brand-border bg-brand-surface p-5 shadow-soft transition-all hover:border-brand-gold"
              >
                <p className="text-[11px] font-medium uppercase tracking-wider text-brand-gold-dark">
                  {art.category} · {art.readTime}
                </p>
                <h3 className="mt-1.5 font-serif text-lg font-semibold text-brand-text">
                  {art.title}
                </h3>
              </Link>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section className="rounded-card border border-brand-border bg-brand-surface p-6 shadow-soft sm:p-8">
          <h2 className="mb-3 font-serif text-2xl font-semibold text-brand-text">
            {info.name} Collection FAQs
          </h2>
          <Accordion type="single" collapsible>
            {info.faqs.map((faq, idx) => (
              <AccordionItem key={idx} value={`faq-${idx}`}>
                <AccordionTrigger>{faq.question}</AccordionTrigger>
                <AccordionContent>{faq.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>

        {/* Universal Wellness Strip (clearly labelled at the very end) */}
        {universalProducts.length > 0 && (
          <section
            className="space-y-6 border-t border-brand-border pt-10"
            data-testid="universal-wellness-strip"
          >
            <SectionHeading
              eyebrow="Secular & Non-Denominational"
              title="Universal Wellness"
              subtitle="Crystals, natural incense, and gratitude journals suitable alongside any tradition."
            />
            <div className="grid grid-cols-1 gap-4 min-[360px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
              {universalProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        )}
      </Container>
    </main>
  );
}
