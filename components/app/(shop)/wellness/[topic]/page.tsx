import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WELLNESS_TOPICS } from "@/lib/data/content";
import { getProducts } from "@/lib/data/products";
import { Container } from "@/components/common/container";
import { SectionHeading } from "@/components/common/section-heading";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { ProductCard } from "@/components/product/product-card";

export async function generateStaticParams() {
  return WELLNESS_TOPICS.map((t) => ({ topic: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ topic: string }>;
}): Promise<Metadata> {
  const { topic } = await params;
  const info = WELLNESS_TOPICS.find((t) => t.slug === topic);
  if (!info) return { title: "Wellness Topic Not Found" };
  return {
    title: `${info.name} — Wellness`,
    description: info.desc,
    alternates: { canonical: `/wellness/${info.slug}` },
  };
}

export default async function WellnessTopicPage({
  params,
}: {
  params: Promise<{ topic: string }>;
}) {
  const { topic } = await params;
  const info = WELLNESS_TOPICS.find((t) => t.slug === topic);
  if (!info) notFound();

  const { data: products } = await getProducts({ tradition: "UNIVERSAL", pageSize: 4 });

  return (
    <main className="py-10 sm:py-14">
      <Container className="space-y-10">
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: "Wellness", href: "/wellness" },
            { label: info.name },
          ]}
        />
        <SectionHeading eyebrow="Wellness" title={info.name} subtitle={info.desc} />

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </Container>
    </main>
  );
}
