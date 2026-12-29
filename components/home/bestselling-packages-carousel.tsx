"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import type { PackageSummary } from "@/lib/types/catalog";
import { Container } from "@/components/common/container";
import { PackagesSlipCard } from "@/components/package/packages-slip-card";
import { usePackagesStore } from "@/lib/stores/packages-store";

interface BestsellingPackagesCarouselProps {
  packages: PackageSummary[];
}

export function BestsellingPackagesCarousel({ packages }: BestsellingPackagesCarouselProps) {
  const [mounted, setMounted] = React.useState(false);
  const storePackages = usePackagesStore((s) => s.packages);
  const scrollRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const allPublished = React.useMemo(() => {
    if (!mounted) {
      return packages;
    }
    const published = storePackages.filter((p) => p.isActive && p.status === "PUBLISHED");
    const sorted = published.slice().sort((a, b) => {
      const aScore = (a.isFeatured ? 2 : 0) + (a.isBestseller ? 1 : 0);
      const bScore = (b.isFeatured ? 2 : 0) + (b.isBestseller ? 1 : 0);
      return bScore - aScore || a.number - b.number;
    });
    return sorted.length > 0 ? sorted : packages;
  }, [mounted, storePackages, packages]);

  const scrollByAmount = (dir: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    const step = Math.max(300, Math.round(el.clientWidth * 0.75));
    el.scrollBy({ left: dir === "left" ? -step : step, behavior: "smooth" });
  };

  return (
    <section className="py-10 sm:py-12">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-serif text-2xl font-semibold text-brand-text sm:text-3xl">
              Curated Harmony Packages
            </h2>
            <p className="text-xs text-brand-muted sm:text-sm">
              Ready-to-gift, tradition-safe kits for every goal — save 15–25% on curated sets.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-1.5 sm:flex">
              <button
                type="button"
                onClick={() => scrollByAmount("left")}
                aria-label="Scroll packages left"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-brand-border bg-brand-surface text-brand-text shadow-sm transition-colors hover:border-brand-gold hover:bg-brand-ivory"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollByAmount("right")}
                aria-label="Scroll packages right"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-brand-border bg-brand-surface text-brand-text shadow-sm transition-colors hover:border-brand-gold hover:bg-brand-ivory"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            <Link
              href="/packages"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-green hover:underline sm:text-sm"
            >
              View All Packages ({allPublished.length})
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div
          ref={scrollRef}
          className="mt-6 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-3 scroll-smooth [scrollbar-width:thin]"
        >
          {allPublished.map((pkg) => (
            <div
              key={pkg.id}
              className="w-[290px] shrink-0 snap-start sm:w-[300px] lg:w-[calc((100%-60px)/4)]"
            >
              <PackagesSlipCard pkg={pkg} />
            </div>
          ))}

          {/* Build Your Own Harmony Kit Promo */}
          <div className="flex w-[290px] shrink-0 snap-start flex-col items-center justify-between rounded-2xl border border-brand-gold/50 bg-gradient-to-b from-brand-green to-brand-green-dark p-6 text-center text-white shadow-soft-lg min-h-[590px] sm:w-[300px] lg:w-[calc((100%-60px)/4)]">
            <div className="flex flex-1 flex-col items-center justify-center space-y-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-brand-gold/50 bg-white/10 text-brand-gold-light">
                <Sparkles className="h-6 w-6" aria-hidden />
              </div>
              <h3 className="font-serif text-2xl font-semibold leading-tight text-white">
                Build Your Own Harmony Kit
              </h3>
              <p className="text-xs leading-relaxed text-brand-cream/85">
                Create a personalized Vastu &amp; Spiritual package tailored to your space and goal.
              </p>
            </div>

            <Link
              href="/kit-builder"
              className="mt-5 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-pill bg-brand-gold px-4 text-xs font-semibold text-brand-text shadow-sm transition-colors hover:bg-brand-gold-light"
            >
              Build a Kit
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
