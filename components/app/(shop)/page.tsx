import type { Metadata } from "next";
import dynamic from "next/dynamic";
import {
  getBestsellingPackages,
  getHomeProducts,
  getHomeReviews,
  getLatestGuides,
  getTraditionTiles,
} from "@/lib/data/home";
import { HeroSection } from "@/components/home/hero-section";
import { TrustBar } from "@/components/home/trust-bar";
import { MainCollections } from "@/components/home/main-collections";
import { LifeGoalsStrip } from "@/components/home/life-goals-strip";
import { KitBuilderPromo } from "@/components/home/kit-builder-promo";
import { TraditionGrid } from "@/components/home/tradition-grid";
import { ConsultationBlock } from "@/components/home/consultation-block";
import { SubscriptionsStrip } from "@/components/home/subscriptions-strip";
import { DigitalExperiences } from "@/components/home/digital-experiences";
import { CorporateBanner } from "@/components/home/corporate-banner";
import { LatestGuides } from "@/components/home/latest-guides";
import { SectionDivider } from "@/components/common/section-divider";

const BestsellingPackagesCarousel = dynamic(() =>
  import("@/components/home/bestselling-packages-carousel").then(
    (m) => m.BestsellingPackagesCarousel
  )
);
const PopularProductsTabs = dynamic(() =>
  import("@/components/home/popular-products-tabs").then((m) => m.PopularProductsTabs)
);
const ReviewsCarousel = dynamic(() =>
  import("@/components/home/reviews-carousel").then((m) => m.ReviewsCarousel)
);

export const metadata: Metadata = {
  title: "Soul & Harmony — One World. Many Beliefs. Positive Living.",
  description:
    "Explore Vastu & Feng Shui decor, respectful collections across 9 spiritual traditions, curated packages, and personalized kits.",
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const [products, packages, traditions, reviews, articles] = await Promise.all([
    getHomeProducts(),
    getBestsellingPackages(),
    getTraditionTiles(),
    getHomeReviews(),
    getLatestGuides(),
  ]);

  return (
    <main>
      <HeroSection />
      <TrustBar />
      <div className="bg-brand-bg">
        <LifeGoalsStrip />
      </div>
      <div className="bg-brand-ivory/50">
        <BestsellingPackagesCarousel packages={packages} />
      </div>
      <SectionDivider />
      <div className="below-fold-section">
        <div className="bg-brand-bg">
          <MainCollections />
        </div>
        <div className="bg-brand-ivory">
          <PopularProductsTabs products={products} />
        </div>
        <div className="bg-brand-bg">
          <TraditionGrid traditions={traditions} />
        </div>
        <SectionDivider />
        <div className="bg-brand-ivory">
          <KitBuilderPromo />
        </div>
        <div className="bg-brand-bg">
          <ConsultationBlock />
        </div>
        <div className="bg-brand-ivory">
          <SubscriptionsStrip />
        </div>
        <div className="bg-brand-surface">
          <DigitalExperiences />
        </div>
        <SectionDivider />
        <div className="bg-brand-ivory/60">
          <CorporateBanner />
        </div>
        <div className="bg-brand-surface">
          <ReviewsCarousel reviews={reviews} />
        </div>
        <div className="bg-brand-ivory/60">
          <LatestGuides articles={articles} />
        </div>
      </div>
    </main>
  );
}
