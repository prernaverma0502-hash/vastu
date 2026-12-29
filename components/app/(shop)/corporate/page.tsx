import type { Metadata } from "next";
import Link from "next/link";
import { CORPORATE_TYPES } from "@/lib/data/content";
import { getPackages } from "@/lib/data/packages";
import { Container } from "@/components/common/container";
import { SectionHeading } from "@/components/common/section-heading";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { PackagesGridCard } from "@/components/package/packages-grid-card";
import { CorporateQuoteForm } from "@/components/corporate/corporate-quote-form";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export const metadata: Metadata = {
  title: "Corporate & Bulk Gifting",
  description:
    "Curated spiritual, Vastu, and universal wellness gift boxes for teams, hospitality, weddings, and real estate.",
  alternates: { canonical: "/corporate" },
};

const CLIENT_LOGOS = ["Aura Realty", "Serene Hospitality", "Lotus Tech", "Prana Retreats", "Veda Homes"];

export default async function CorporatePage() {
  const samplePackages = (await getPackages()).slice(0, 4);

  return (
    <main className="py-10 sm:py-14">
      <Container className="space-y-14">
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Corporate" }]} />
        <SectionHeading
          eyebrow="B2B & Wholesale"
          title="Corporate & Bulk Gifting"
          subtitle="Thoughtful, culturally respectful hampers tailored for teams, clients, hospitality, and celebrations."
        />

        {/* Use-case tiles */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CORPORATE_TYPES.map((t) => (
            <Link
              key={t.slug}
              href={`/corporate/${t.slug}`}
              className="rounded-card border border-brand-border bg-brand-surface p-5 shadow-soft transition-all hover:border-brand-gold"
            >
              <h2 className="font-serif text-xl font-semibold text-brand-text">{t.name}</h2>
              <p className="mt-1 text-xs text-brand-muted">{t.desc}</p>
            </Link>
          ))}
        </div>

        {/* Client logos */}
        <div className="rounded-card border border-brand-border bg-brand-ivory/40 px-6 py-5">
          <p className="mb-3 text-center text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold-dark">
            Trusted By Teams &amp; Hospitality Partners
          </p>
          <div className="flex flex-wrap items-center justify-center gap-6">
            {CLIENT_LOGOS.map((name) => (
              <span key={name} className="font-serif text-lg font-semibold text-brand-muted">
                {name}
              </span>
            ))}
          </div>
        </div>

        {/* Sample Boxes */}
        <section className="space-y-6">
          <SectionHeading eyebrow="Sample Boxes" title="Popular Corporate Gift Sets" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {samplePackages.map((pkg) => (
              <PackagesGridCard key={pkg.id} pkg={pkg} />
            ))}
          </div>
        </section>

        {/* Quote Form */}
        <CorporateQuoteForm />

        {/* FAQ */}
        <div className="rounded-card border border-brand-border bg-brand-surface p-6 shadow-soft">
          <h2 className="mb-3 font-serif text-2xl font-semibold text-brand-text">
            Corporate Gifting FAQs
          </h2>
          <Accordion type="single" collapsible>
            <AccordionItem value="c1">
              <AccordionTrigger>What is the minimum order quantity?</AccordionTrigger>
              <AccordionContent>
                Bulk pricing starts at 20 gift boxes. Custom sleeve branding is available from 50+
                units.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="c2">
              <AccordionTrigger>Can we choose universal / secular gifts for diverse teams?</AccordionTrigger>
              <AccordionContent>
                Yes — our Universal Wellness &amp; Calm boxes feature natural crystals, incense,
                and linen journals suitable for everyone.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </Container>
    </main>
  );
}
