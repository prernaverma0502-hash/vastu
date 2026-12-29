import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Download, FileText } from "lucide-react";
import { getDigitalProducts } from "@/lib/data/services";
import { digitalImage } from "@/lib/images";
import { TRADITION_META } from "@/lib/types/tradition";
import { Container } from "@/components/common/container";
import { SectionHeading } from "@/components/common/section-heading";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Price } from "@/components/common/price";
import { DigitalAddButton } from "@/components/digital/digital-add-button";

export const metadata: Metadata = {
  title: "Digital Experiences & Guides",
  description:
    "Instant-download meditation audio, daily affirmation decks, and illustrated Vastu eBooks.",
  alternates: { canonical: "/digital" },
};

export default async function DigitalPage() {
  const items = await getDigitalProducts();

  return (
    <main className="py-10 sm:py-14">
      <Container className="space-y-10">
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Digital" }]} />
        <SectionHeading
          eyebrow="Instant Download"
          title="Digital Experiences"
          subtitle="Audio, eBooks, and printable journals delivered to your library immediately after checkout."
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((item) => {
            const img = digitalImage(item.slug, item.name);
            return (
            <article
              key={item.id}
              className="group flex min-w-0 flex-col justify-between rounded-2xl border border-brand-border bg-brand-surface p-3.5 shadow-soft transition-all hover:border-brand-gold hover:shadow-soft-lg"
            >
              <div className="space-y-2.5">
                <Link
                  href={`/digital/${item.slug}`}
                  className="relative block aspect-[16/10] w-full overflow-hidden rounded-xl bg-brand-ivory"
                >
                  <Image
                    src={img.src}
                    alt={img.alt}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </Link>
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <Badge variant="gold" className="text-[10px]">
                    <Download className="h-3 w-3" />
                    Instant Download
                  </Badge>
                  <Badge variant={item.tradition} className="text-[10px]">
                    {TRADITION_META[item.tradition].label}
                  </Badge>
                </div>

                <Link href={`/digital/${item.slug}`} className="block">
                  <h2 className="line-clamp-2 font-serif text-lg font-semibold leading-snug text-brand-text hover:text-brand-green">
                    {item.name}
                  </h2>
                </Link>
                <p className="line-clamp-2 text-xs text-brand-muted">{item.shortDesc}</p>

                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-brand-muted">
                  <span className="inline-flex items-center gap-1">
                    <FileText className="h-3 w-3 text-brand-green" />
                    {item.format}
                  </span>
                  <span>·</span>
                  <span>{item.sizeLabel}</span>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-brand-border pt-3">
                <Price paise={item.pricePaise} compareAtPaise={item.compareAtPaise} size="sm" />
                <div className="flex flex-wrap gap-2">
                  <Button asChild variant="secondary" size="sm">
                    <Link href={`/digital/${item.slug}`}>Preview</Link>
                  </Button>
                  <DigitalAddButton item={item} />
                </div>
              </div>
            </article>
            );
          })}
        </div>
      </Container>
    </main>
  );
}
