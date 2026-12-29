import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { WELLNESS_TOPICS } from "@/lib/data/content";
import { getProducts } from "@/lib/data/products";
import { Container } from "@/components/common/container";
import { SectionHeading } from "@/components/common/section-heading";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { ProductCard } from "@/components/product/product-card";

export const metadata: Metadata = {
  title: "Wellness & Mindful Living",
  description:
    "Explore meditation, yoga, affirmations, sleep calm, and space cleansing rituals.",
  alternates: { canonical: "/wellness" },
};

export default async function WellnessPage() {
  const { data: products } = await getProducts({ tradition: "UNIVERSAL", pageSize: 4 });

  return (
    <main className="py-10 sm:py-14">
      <Container className="space-y-12">
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Wellness" }]} />
        <SectionHeading
          eyebrow="Daily Practice"
          title="Wellness & Mindful Living"
          subtitle="Universal tools for stillness, breathwork, restful evenings, and intentional spaces."
        />

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {WELLNESS_TOPICS.map((topic) => (
            <Link
              key={topic.slug}
              href={`/wellness/${topic.slug}`}
              className="group flex flex-col justify-between rounded-xl border border-brand-border bg-brand-surface p-4 shadow-soft transition-all hover:border-brand-gold"
            >
              <div>
                <h2 className="font-serif text-lg font-semibold text-brand-text group-hover:text-brand-green">
                  {topic.name}
                </h2>
                <p className="mt-1 line-clamp-2 text-xs text-brand-muted">{topic.desc}</p>
              </div>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-brand-green">
                Explore <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          ))}
        </div>

        <section className="space-y-6 border-t border-brand-border pt-10">
          <SectionHeading eyebrow="Universal Essentials" title="Featured Wellness Pieces" />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      </Container>
    </main>
  );
}
