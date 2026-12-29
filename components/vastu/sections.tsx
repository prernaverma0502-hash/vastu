import Link from "next/link";
import Image from "next/image";
import { consultationImage } from "@/lib/images";
import { Check, Clock, X } from "lucide-react";
import { Container } from "@/components/common/container";
import { SectionHeading } from "@/components/common/section-heading";
import { Price } from "@/components/common/price";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { PackagesGridCard } from "@/components/package/packages-grid-card";
import { ProductCard } from "@/components/product/product-card";
import { cn } from "@/lib/utils/cn";
import type { ArticleSummary, PackageSummary, ProductSummary } from "@/lib/types/catalog";
import type { ConsultationService } from "@/lib/data/services";
import type { BaguaArea, FaqItem, FengShuiElement } from "@/lib/data/vastu";

/** Standard section wrapper: responsive vertical rhythm from RESPONSIVE-RULES.md. */
export function Section({
  children,
  className,
  muted,
  id,
}: {
  children: React.ReactNode;
  className?: string;
  muted?: boolean;
  id?: string;
}) {
  return (
    <section id={id} className={cn("py-12 sm:py-16 lg:py-20", muted && "bg-brand-ivory/40", className)}>
      <Container className="space-y-8">{children}</Container>
    </section>
  );
}

/** Mobile: swipeable row with the next card peeking. Desktop: grid. */
export function PackageRow({ packages }: { packages: PackageSummary[] }) {
  if (!packages.length) return null;
  return (
    <ul className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:snap-none sm:grid-cols-2 sm:overflow-visible sm:px-0 md:grid-cols-3 xl:grid-cols-4">
      {packages.map((pkg) => (
        <li key={pkg.id} className="w-[80%] shrink-0 snap-start sm:w-auto">
          <PackagesGridCard pkg={pkg} className="h-full" />
        </li>
      ))}
    </ul>
  );
}

export function ProductGrid({ products }: { products: ProductSummary[] }) {
  if (!products.length) return null;
  return (
    <ul className="grid grid-cols-1 gap-4 min-[360px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
      {products.map((p) => (
        <li key={p.id} className="min-w-0">
          <ProductCard product={p} />
        </li>
      ))}
    </ul>
  );
}

export function DoDontLists({ dos, donts, spaceName }: { dos: string[]; donts: string[]; spaceName: string }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 md:gap-6">
      <div className="rounded-card border border-brand-border bg-brand-surface p-5 sm:p-6">
        <h3 className="mb-4 font-serif text-xl font-semibold text-brand-green">
          Do: {spaceName}
        </h3>
        <ul className="space-y-3">
          {dos.map((d) => (
            <li key={d} className="flex gap-3 text-sm leading-relaxed text-brand-text sm:text-base">
              <Check className="mt-0.5 h-5 w-5 shrink-0 text-brand-green" aria-hidden />
              <span className="min-w-0">{d}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="rounded-card border border-brand-border bg-brand-surface p-5 sm:p-6">
        <h3 className="mb-4 font-serif text-xl font-semibold text-brand-text">
          Don&apos;t: {spaceName}
        </h3>
        <ul className="space-y-3">
          {donts.map((d) => (
            <li key={d} className="flex gap-3 text-sm leading-relaxed text-brand-text sm:text-base">
              <X className="mt-0.5 h-5 w-5 shrink-0 text-brand-gold-dark" aria-hidden />
              <span className="min-w-0">{d.replace(/^Don't /, "")}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function FaqSection({ faqs, title = "Frequently Asked Questions" }: { faqs: FaqItem[]; title?: string }) {
  if (!faqs.length) return null;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <SectionHeading title={title} align="center" />
      <Accordion type="single" collapsible className="rounded-card border border-brand-border bg-brand-surface px-4 sm:px-6">
        {faqs.map((f, i) => (
          <AccordionItem key={f.q} value={`faq-${i}`}>
            <AccordionTrigger className="min-h-[44px] text-left">{f.q}</AccordionTrigger>
            <AccordionContent className="text-sm leading-relaxed text-brand-muted sm:text-base">
              {f.a}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  );
}

export function ConsultationCards({ services }: { services: ConsultationService[] }) {
  return (
    <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {services.map((svc) => {
        const img = consultationImage(svc.slug, svc.name);
        return (
        <li key={svc.slug} className="group flex flex-col justify-between gap-5 rounded-card border border-brand-border bg-brand-surface p-5 shadow-soft sm:p-6">
          <div className="space-y-3">
            <Link href={`/consultation/${svc.slug}`} className="relative block aspect-[4/3] w-full overflow-hidden rounded-2xl bg-brand-ivory">
              <Image
                src={img.src}
                alt={img.alt}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </Link>
            <h3 className="font-serif text-xl font-semibold text-brand-text">{svc.name}</h3>
            <p className="inline-flex items-center gap-1.5 text-xs text-brand-muted">
              <Clock className="h-3.5 w-3.5 text-brand-green" aria-hidden />
              {svc.durationMin} mins · {svc.mode}
            </p>
            <p className="text-sm leading-relaxed text-brand-muted">{svc.shortDesc}</p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-brand-border pt-4">
            <Price paise={svc.pricePaise} size="lg" />
            <Button asChild size="sm">
              <Link href={`/consultation/book/${svc.slug}`}>Book now</Link>
            </Button>
          </div>
        </li>
        );
      })}
    </ul>
  );
}

export function ConsultationBanner({ title, text, href }: { title: string; text: string; href: string }) {
  return (
    <div className="flex flex-col gap-5 rounded-card bg-brand-green p-6 text-brand-bg sm:flex-row sm:items-center sm:justify-between sm:p-8">
      <div className="min-w-0 space-y-2">
        <h2 className="font-serif text-[clamp(1.5rem,1.2rem+1.2vw,2.25rem)] font-semibold text-brand-bg">{title}</h2>
        <p className="max-w-[60ch] text-sm text-brand-bg/80 sm:text-base">{text}</p>
      </div>
      <Button asChild variant="gold" size="lg" className="shrink-0">
        <Link href={href}>Book a consultation</Link>
      </Button>
    </div>
  );
}

export function GuideCards({ articles }: { articles: ArticleSummary[] }) {
  if (!articles.length) return null;
  return (
    <ul className="grid gap-4 md:grid-cols-3">
      {articles.map((a) => (
        <li key={a.slug}>
          <Link
            href={`/learn/${a.slug}`}
            className="group flex h-full flex-col overflow-hidden rounded-card border border-brand-border bg-brand-surface transition-colors hover:border-brand-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green"
          >
            <div className="relative aspect-[4/3] w-full bg-brand-ivory">
              <Image src={a.image.url} alt={a.image.alt} fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover" />
            </div>
            <div className="flex flex-1 flex-col gap-2 p-5">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-brand-gold-dark">
                {a.category} · {a.readTime}
              </p>
              <h3 className="break-words font-serif text-lg font-semibold text-brand-text group-hover:text-brand-green">
                {a.title}
              </h3>
              <p className="text-sm leading-relaxed text-brand-muted">{a.excerpt}</p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Accessible Bagua: a real 3x3 HTML grid (readable by screen readers in order). */
export function BaguaGrid({ areas }: { areas: BaguaArea[] }) {
  return (
    <figure className="mx-auto w-full max-w-2xl">
      <ol className="grid grid-cols-3 gap-1.5 overflow-hidden rounded-card border border-brand-border bg-brand-border p-1.5 sm:gap-2 sm:p-2">
        {areas.map((a) => (
          <li
            key={a.area}
            className="flex min-h-[96px] min-w-0 flex-col items-center justify-center gap-1 rounded-md p-2 text-center sm:min-h-[128px] sm:p-3"
            style={{ backgroundColor: a.tone }}
          >
            <span className="break-words text-[11px] font-semibold leading-tight text-brand-text sm:text-sm">
              {a.area}
            </span>
            <span className="text-[11px] text-brand-text/80 sm:text-xs">{a.element}</span>
            <span className="sr-only">
              Position: {a.position}. Colours: {a.color}.
            </span>
          </li>
        ))}
      </ol>
      <figcaption className="mt-3 text-center text-xs text-brand-muted">
        The bottom row is the wall with your main door. Stand at the door, facing into the room.
      </figcaption>
    </figure>
  );
}

export function ElementCards({ elements }: { elements: FengShuiElement[] }) {
  return (
    <ul className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
      {elements.map((el) => (
        <li key={el.name} className="rounded-card border border-brand-border bg-brand-surface p-4">
          <h3 className="font-serif text-lg font-semibold text-brand-green">{el.name}</h3>
          <p className="text-sm font-medium text-brand-text">{el.meaning}</p>
          <p className="mt-1 text-xs leading-relaxed text-brand-muted">{el.examples}</p>
        </li>
      ))}
    </ul>
  );
}

export function Disclaimer({ text }: { text: string }) {
  return <p className="mx-auto max-w-[80ch] text-center text-xs leading-relaxed text-brand-muted">{text}</p>;
}

export function BreadcrumbJsonLd({ items }: { items: Array<{ name: string; path: string }> }) {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://soulandharmony.com";
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: `${base}${it.path}`,
    })),
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />;
}
