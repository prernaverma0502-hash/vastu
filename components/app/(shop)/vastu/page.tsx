import type { Metadata } from "next";
import { getVastuLanding } from "@/lib/data/vastu";
import { getArticles } from "@/lib/data/articles";
import { getConsultationServices } from "@/lib/data/services";
import { SectionHeading } from "@/components/common/section-heading";
import { LandingHero } from "@/components/vastu/landing-hero";
import { ProductIconTiles, SpaceTiles } from "@/components/vastu/tiles";
import { DirectionCompass } from "@/components/vastu/direction-compass";
import {
  BreadcrumbJsonLd,
  ConsultationCards,
  Disclaimer,
  FaqSection,
  GuideCards,
  PackageRow,
  ProductGrid,
  Section,
} from "@/components/vastu/sections";

export const metadata: Metadata = {
  title: "Vastu Shastra for Home, Office & Shop",
  description:
    "Simple, non-structural Vastu guidance and handcrafted Vastu products for homes, offices, shops and factories. Explore by space, by direction or book a consultation.",
  alternates: { canonical: "/vastu" },
};

const VASTU_GUIDES = ["vastu-basics", "five-elements-at-home", "vastu-for-entrance"];
const VASTU_SERVICES = ["home-vastu", "office-vastu", "feng-shui"];

export default async function VastuPage() {
  const [landing, articles, services] = await Promise.all([
    getVastuLanding(),
    getArticles(),
    getConsultationServices(),
  ]);
  const guides = VASTU_GUIDES.map((s) => articles.find((a) => a.slug === s)).filter(
    (a): a is NonNullable<typeof a> => Boolean(a)
  );
  const consultations = VASTU_SERVICES.map((s) => services.find((x) => x.slug === s)).filter(
    (x): x is NonNullable<typeof x> => Boolean(x)
  );

  return (
    <main>
      <BreadcrumbJsonLd items={[{ name: "Home", path: "/" }, { name: "Vastu", path: "/vastu" }]} />
      <LandingHero
        {...landing.hero}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Vastu & Feng Shui" }]}
        primary={{ label: "Shop Vastu", href: "/shop/vastu-products" }}
        secondary={{ label: "Book Consultation", href: "/consultation/home-vastu" }}
      />

      <Section>
        <SectionHeading
          eyebrow="Shop by space"
          title="Where Do You Want More Harmony?"
          subtitle="Tips, products and ready-made packages for each part of your home or business."
        />
        <SpaceTiles spaces={landing.spaces} />
      </Section>

      <Section muted>
        <SectionHeading eyebrow="Shop by product" title="Classic Vastu Pieces" />
        <ProductIconTiles tiles={landing.productTiles} />
      </Section>

      <Section id="direction-compass">
        <SectionHeading
          eyebrow="Interactive guide"
          title="Explore the Eight Directions"
          subtitle="Choose a direction to see its element, a simple tip and pieces traditionally placed there."
        />
        <DirectionCompass directions={landing.directions} />
      </Section>

      <Section muted>
        <SectionHeading
          eyebrow="Ready-made packages"
          title="Vastu Packages for Home & Business"
          subtitle="Curated sets of complementary pieces with a placement guide, in a premium gift box."
        />
        <PackageRow packages={landing.packages} />
      </Section>

      <Section>
        <SectionHeading
          eyebrow="Feng Shui"
          title="From the Feng Shui Collection"
          subtitle="Traditional Chinese placement symbols and universal décor for flow and balance."
        />
        <ProductGrid products={landing.fengShuiProducts} />
      </Section>

      <Section muted>
        <SectionHeading
          eyebrow="Expert guidance"
          title="Personal Vastu Consultation"
          subtitle="Share your floor plan and get practical, non-structural recommendations from an experienced consultant."
        />
        <ConsultationCards services={consultations} />
      </Section>

      <Section>
        <SectionHeading eyebrow="Learn" title="Vastu Guides" />
        <GuideCards articles={guides} />
      </Section>

      <Section muted>
        <FaqSection faqs={landing.faqs} />
        <Disclaimer text={landing.disclaimer} />
      </Section>
    </main>
  );
}
