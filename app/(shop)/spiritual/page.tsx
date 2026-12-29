import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { getTraditions, getUniversalWellnessProducts } from "@/lib/data/traditions";
import { cn } from "@/lib/utils/cn";
import { Container } from "@/components/common/container";
import { SectionHeading } from "@/components/common/section-heading";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/product/product-card";
import { BreadcrumbJsonLd } from "@/components/vastu/sections";

export const metadata: Metadata = {
  title: "Sacred Traditions — One World. Many Beliefs.",
  description:
    "Explore 9 respectful spiritual and cultural collections — Hindu, Islamic, Jain, Sikh, Buddhist, Christian, Jewish, Chinese, and Global Cultural.",
  alternates: { canonical: "/spiritual" },
};

export default async function SpiritualLandingPage() {
  const [traditions, universalProducts] = await Promise.all([
    getTraditions(),
    getUniversalWellnessProducts(4),
  ]);

  return (
    <main className="py-10 sm:py-14">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", path: "/" },
          { name: "Spiritual", path: "/spiritual" },
        ]}
      />
      <Container className="space-y-14">
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Spiritual" }]} />

        {/* Hero */}
        <section className="rounded-card border border-brand-border bg-brand-ivory/60 p-7 shadow-soft sm:p-12">
          <SectionHeading
            eyebrow="9 Sacred & Cultural Collections"
            title="One World. Many Beliefs."
            subtitle="Every spiritual tradition deserves its own dedicated, respectful space. Explore authentic pieces curated per faith—never mixed across sacred boundaries."
          />
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild variant="primary">
              <Link href="/kit-builder">Build a Tradition-Safe Kit</Link>
            </Button>
            <Button asChild variant="secondary">
              <Link href="/packages">Explore Gift Packages</Link>
            </Button>
          </div>
        </section>

        {/* 9 Tradition Grid */}
        <section className="space-y-6">
          <SectionHeading
            eyebrow="Explore by Heritage"
            title="Choose Your Tradition"
            subtitle="Each collection has its own dedicated page, meaning guide, and compatible gift sets."
          />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {traditions.map((item) => (
              <Link
                key={item.tradition}
                href={`/spiritual/${item.slug}`}
                className={cn(
                  "group flex min-w-0 flex-col justify-between gap-2.5 rounded-xl border p-4 shadow-soft transition-all hover:shadow-soft-lg",
                  item.accentBg,
                  item.accentBorder
                )}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    aria-hidden
                    className={cn(
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border bg-brand-surface text-xl shadow-soft transition-transform group-hover:scale-105",
                      item.accentBorder,
                      item.accentText
                    )}
                  >
                    {item.symbol}
                  </span>
                  <div className="min-w-0">
                    <h2 className={cn("font-serif text-base font-semibold sm:text-lg", item.accentText)}>
                      {item.name}
                    </h2>
                    <p className="line-clamp-1 text-[11px] text-brand-text/80">{item.tagline}</p>
                  </div>
                </div>
                <span className="text-xs font-medium text-brand-green group-hover:underline">
                  Explore {item.name} →
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* How We Respect Each Tradition */}
        <section className="rounded-card border border-brand-border bg-brand-surface p-6 shadow-soft sm:p-10">
          <div className="flex items-start gap-4">
            <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-ivory text-brand-green sm:flex">
              <ShieldCheck className="h-6 w-6" aria-hidden />
            </div>
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-gold-dark">
                Our Commitment
              </p>
              <h2 className="font-serif text-2xl font-semibold text-brand-text sm:text-3xl">
                How We Respect Each Tradition
              </h2>
              <p className="max-w-[70ch] text-sm leading-relaxed text-brand-muted sm:text-base">
                Sacred items from different religions are never combined in the same package, kit,
                or recommendation list. Secular universal items—such as natural crystals, linen
                journals, and sandalwood incense—are clearly labelled and may accompany any single
                tradition.
              </p>
            </div>
          </div>
        </section>

        {/* Universal Wellness Strip */}
        {universalProducts.length > 0 && (
          <section className="space-y-6 border-t border-brand-border pt-10">
            <SectionHeading
              eyebrow="Secular & Inclusive"
              title="Universal Wellness"
              subtitle="Thoughtful, non-denominational pieces suitable for any home or workspace."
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
