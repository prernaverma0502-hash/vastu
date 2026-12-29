import type { Metadata } from "next";
import { getFengShuiLanding } from "@/lib/data/vastu";
import { SectionHeading } from "@/components/common/section-heading";
import { LandingHero } from "@/components/vastu/landing-hero";
import {
  BaguaGrid,
  BreadcrumbJsonLd,
  ConsultationBanner,
  Disclaimer,
  ElementCards,
  FaqSection,
  PackageRow,
  ProductGrid,
  Section,
} from "@/components/vastu/sections";

export const metadata: Metadata = {
  title: "Feng Shui for Home & Office",
  description:
    "Learn the Bagua and the five elements, and shop Feng Shui décor, lucky bamboo, fountains and curated packages for flow and balance.",
  alternates: { canonical: "/feng-shui" },
};

export default async function FengShuiPage() {
  const fs = await getFengShuiLanding();

  return (
    <main>
      <BreadcrumbJsonLd items={[{ name: "Home", path: "/" }, { name: "Feng Shui", path: "/feng-shui" }]} />
      <LandingHero
        {...fs.hero}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Feng Shui" }]}
        primary={{ label: "Shop Feng Shui", href: "/shop/feng-shui-decor" }}
        secondary={{ label: "Book Consultation", href: "/consultation/feng-shui" }}
      />

      <Section>
        <SectionHeading eyebrow="Feng Shui basics" title="The Bagua Map" subtitle={fs.basicsIntro} />
        <BaguaGrid areas={fs.bagua} />
      </Section>

      <Section muted>
        <SectionHeading
          eyebrow="Wu Xing"
          title="The Five Elements"
          subtitle="Balance these five elements with colours, materials and objects."
        />
        <ElementCards elements={fs.elements} />
      </Section>

      <Section>
        <SectionHeading eyebrow="Shop" title="Feng Shui Products" />
        <ProductGrid products={fs.products} />
      </Section>

      {fs.packages.length > 0 && (
        <Section muted>
          <SectionHeading eyebrow="Ready-made" title="Feng Shui & Flow Packages" />
          <PackageRow packages={fs.packages} />
        </Section>
      )}

      <Section>
        <ConsultationBanner
          title="Get a Personal Feng Shui Reading"
          text="Share your floor plan and main-door direction for a Bagua-based review with simple, practical suggestions."
          href="/consultation/book/feng-shui"
        />
      </Section>

      <Section muted>
        <FaqSection faqs={fs.faqs} />
        <Disclaimer text={fs.disclaimer} />
      </Section>
    </main>
  );
}
