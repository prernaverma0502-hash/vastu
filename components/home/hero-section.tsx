"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { Container } from "@/components/common/container";
import { Button } from "@/components/ui/button";

interface HeroSlide {
  isBannerImage?: boolean;
  eyebrow: string;
  title: string;
  subtitle: string;
  primaryCta: { label: string; href: string };
  badgeTop: string;
  badgeMain: string;
  badgeBottom: string;
  image: string;
  imageAlt: string;
}

export function HeroSection() {
  const slides: HeroSlide[] = React.useMemo(
    () => [
      {
        isBannerImage: true,
        eyebrow: "CURATED COLLECTION",
        title: "Vastu & Spiritual Harmony Packages",
        subtitle:
          "Bring Balance, Prosperity and Positive Energy to Your Home, Office and Life.",
        primaryCta: { label: "Explore Packages", href: "/packages" },
        badgeTop: "Up to",
        badgeMain: "25%",
        badgeBottom: "OFF",
        image: "/images/hero-harmony-packages.jpg?v=3",
        imageAlt:
          "Curated Collection: Vastu & Spiritual Harmony Packages — Up to 25% OFF",
      },
      {
        eyebrow: "SACRED VASTU REMEDIES",
        title: "Authentic Brass, Copper & Crystal Sets",
        subtitle:
          "Hand-finished pyramids, yantras, and healing crystals curated by Vastu specialists.",
        primaryCta: { label: "Shop Vastu Remedies", href: "/vastu" },
        badgeTop: "Save",
        badgeMain: "20%",
        badgeBottom: "TODAY",
        image: "/images/hero/vastu.webp",
        imageAlt:
          "Sunlit Vastu living room console with copper pyramid, brass tortoise, and natural greenery",
      },
      {
        eyebrow: "CUSTOMIZED FOR YOUR SPACE",
        title: "Build Your Personalized Harmony Kit",
        subtitle:
          "Select your tradition, life goal, and space to create a tradition-safe gift or home kit.",
        primaryCta: { label: "Build Your Kit", href: "/kit-builder" },
        badgeTop: "100%",
        badgeMain: "SAFE",
        badgeBottom: "CURATED",
        image: "/images/hero/kit-builder.webp",
        imageAlt:
          "Handcrafted walnut Vastu harmony gift box with golden brass pyramid, crystal ball, and journal",
      },
    ],
    []
  );

  const [activeSlide, setActiveSlide] = React.useState(0);

  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [activeSlide, slides.length]);

  const current = slides[activeSlide] ?? slides[0]!;

  return (
    <section className="relative -mt-px overflow-hidden border-b border-brand-border bg-[#4B101D] text-white">
      {current.isBannerImage ? (
        <Link
          href={current.primaryCta.href}
          aria-label={current.imageAlt}
          className="block w-full bg-[#4B101D]"
        >
          <img
            src={current.image}
            alt={current.imageAlt}
            loading="eager"
            fetchPriority="high"
            decoding="sync"
            className="block h-[210px] w-full object-cover object-[left_35%] sm:h-[235px] lg:h-[275px]"
          />
        </Link>
      ) : (
        <div className="relative flex h-[210px] items-center sm:h-[235px] lg:h-[275px]">
          <div className="absolute inset-0">
            <Image
              src={current.image}
              alt={current.imageAlt}
              fill
              priority
              sizes="100vw"
              className="object-cover object-right transition-opacity duration-500 sm:object-center"
            />
            <div
              aria-hidden
              className="absolute inset-0 bg-gradient-to-r from-[#440515] via-[#4B081B]/72 via-45% to-transparent"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_78%_50%,rgba(248,214,102,0.18),transparent_58%)]"
            />
          </div>

          <Container className="relative z-10">
            <div className="flex items-center justify-between gap-6 px-9 pb-5 sm:px-10 sm:pb-0">
              <div className="max-w-xl space-y-2">
                <p className="inline-block border-b border-brand-gold pb-0.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-brand-gold-light sm:text-[11px]">
                  {current.eyebrow}
                </p>

                <h1 className="font-serif text-2xl font-semibold leading-[1.08] tracking-tight text-[#F6DFB0] sm:text-3xl lg:text-[38px]">
                  {current.title}
                </h1>

                <p className="max-w-md text-xs leading-relaxed text-[#FFF8F0]/90 sm:text-sm">
                  {current.subtitle}
                </p>

                <div className="pt-1">
                  <Button
                    asChild
                    size="sm"
                    className="h-9 rounded-pill bg-[#F2C45A] px-5 text-xs font-semibold text-[#302326] shadow-md hover:bg-[#F7D174] sm:h-10 sm:px-6 sm:text-sm"
                  >
                    <Link href={current.primaryCta.href}>
                      {current.primaryCta.label}
                      <ArrowRight className="ml-1.5 h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </div>

              <div className="hidden shrink-0 sm:flex">
                <div className="flex h-20 w-20 flex-col items-center justify-center rounded-full border-2 border-[#F2C45A] bg-[#520C1E]/95 text-center text-white shadow-soft-lg backdrop-blur-sm lg:h-24 lg:w-24">
                  <span className="text-[10px] font-medium uppercase tracking-wider text-[#F2C45A]">
                    {current.badgeTop}
                  </span>
                  <span className="font-serif text-2xl font-bold leading-none text-[#FFF8F0] lg:text-3xl">
                    {current.badgeMain}
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-widest text-[#F2C45A]">
                    {current.badgeBottom}
                  </span>
                </div>
              </div>
            </div>
          </Container>
        </div>
      )}

      {/* Bottom-Center Slide Dots */}
      <div
        className="absolute bottom-1.5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5 sm:bottom-3 sm:gap-2"
        role="tablist"
        aria-label="Hero slides"
      >
        {slides.map((s, idx) => (
          <button
            key={s.title}
            type="button"
            role="tab"
            aria-selected={activeSlide === idx}
            aria-label={`Slide ${idx + 1}: ${s.title}`}
            onClick={() => setActiveSlide(idx)}
            className={cn(
              "h-1.5 rounded-full transition-all sm:h-2",
              activeSlide === idx ? "w-4 bg-white shadow sm:w-5" : "w-1.5 bg-white/50 hover:bg-white/80 sm:w-2"
            )}
          />
        ))}
      </div>

      {/* Left & Right Edge Arrow Controls */}
      <button
        type="button"
        onClick={() => setActiveSlide((prev) => (prev - 1 + slides.length) % slides.length)}
        aria-label="Previous slide"
        className="absolute left-1.5 top-1/2 z-20 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-brand-text shadow-md transition-all hover:scale-105 hover:bg-white sm:left-4 sm:h-9 sm:w-9"
      >
        <ChevronLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
      </button>

      <button
        type="button"
        onClick={() => setActiveSlide((prev) => (prev + 1) % slides.length)}
        aria-label="Next slide"
        className="absolute right-1.5 top-1/2 z-20 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-brand-text shadow-md transition-all hover:scale-105 hover:bg-white sm:right-4 sm:h-9 sm:w-9"
      >
        <ChevronRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
      </button>
    </section>
  );
}
