import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CORPORATE_TYPES } from "@/lib/data/content";
import { Container } from "@/components/common/container";
import { SectionHeading } from "@/components/common/section-heading";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { CorporateQuoteForm } from "@/components/corporate/corporate-quote-form";

export async function generateStaticParams() {
  return CORPORATE_TYPES.map((t) => ({ type: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ type: string }>;
}): Promise<Metadata> {
  const { type } = await params;
  const info = CORPORATE_TYPES.find((t) => t.slug === type);
  if (!info) return { title: "Corporate Gifting" };
  return {
    title: info.name,
    description: info.desc,
    alternates: { canonical: `/corporate/${info.slug}` },
  };
}

export default async function CorporateTypePage({
  params,
}: {
  params: Promise<{ type: string }>;
}) {
  const { type } = await params;
  const info = CORPORATE_TYPES.find((t) => t.slug === type);
  if (!info) notFound();

  return (
    <main className="py-10 sm:py-14">
      <Container className="space-y-10">
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: "Corporate", href: "/corporate" },
            { label: info.name },
          ]}
        />
        <SectionHeading eyebrow="B2B Solutions" title={info.name} subtitle={info.desc} />
        <CorporateQuoteForm defaultType={info.slug} />
      </Container>
    </main>
  );
}
