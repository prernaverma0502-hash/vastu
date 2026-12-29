import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Download, FileText } from "lucide-react";
import { getDigitalProductBySlug, getDigitalProducts } from "@/lib/data/services";
import { TRADITION_META } from "@/lib/types/tradition";
import { Container } from "@/components/common/container";
import { SectionHeading } from "@/components/common/section-heading";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Badge } from "@/components/ui/badge";
import { Price } from "@/components/common/price";
import { DigitalAddButton } from "@/components/digital/digital-add-button";

export async function generateStaticParams() {
  const items = await getDigitalProducts();
  return items.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = await getDigitalProductBySlug(slug);
  if (!item) return { title: "Digital Item Not Found" };
  return {
    title: item.name,
    description: item.shortDesc,
    alternates: { canonical: `/digital/${item.slug}` },
  };
}

export default async function DigitalDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = await getDigitalProductBySlug(slug);
  if (!item) notFound();

  return (
    <main className="py-10 sm:py-14">
      <Container className="space-y-10">
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: "Digital", href: "/digital" },
            { label: item.name },
          ]}
        />

        <div className="grid gap-8 rounded-card border border-brand-border bg-brand-surface p-6 shadow-soft sm:p-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="gold">
                <Download className="h-3 w-3" />
                Instant Download
              </Badge>
              <Badge variant={item.tradition}>{TRADITION_META[item.tradition].label}</Badge>
            </div>

            <SectionHeading title={item.name} subtitle={item.shortDesc} />

            <div className="flex flex-wrap gap-4 text-xs text-brand-muted">
              <span className="inline-flex items-center gap-1.5">
                <FileText className="h-4 w-4 text-brand-green" />
                Format: <strong className="text-brand-text">{item.format}</strong>
              </span>
              <span>
                Size: <strong className="text-brand-text">{item.sizeLabel}</strong>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4 border-t border-brand-border pt-5">
              <Price paise={item.pricePaise} compareAtPaise={item.compareAtPaise} size="lg" />
              <DigitalAddButton item={item} />
            </div>
          </div>

          <div className="space-y-3 rounded-card border border-brand-border bg-brand-ivory/50 p-6 lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-gold-dark">
              Sample Preview
            </p>
            <ul className="space-y-2.5 text-sm text-brand-text">
              {item.samplePreview.map((line, idx) => (
                <li
                  key={idx}
                  className="rounded-lg border border-brand-border bg-brand-surface px-3.5 py-2.5 text-xs leading-relaxed"
                >
                  {line}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </main>
  );
}
