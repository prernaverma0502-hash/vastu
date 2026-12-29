"use client";

import * as React from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ArrowLeft, ArrowRight, Quote } from "lucide-react";
import type { ReviewItem } from "@/lib/types/catalog";
import { Container } from "@/components/common/container";
import { SectionHeading } from "@/components/common/section-heading";
import { RatingStars } from "@/components/common/rating-stars";
import { Button } from "@/components/ui/button";

interface ReviewsCarouselProps {
  reviews: ReviewItem[];
}

export function ReviewsCarousel({ reviews }: ReviewsCarouselProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "start",
    containScroll: "trimSnaps",
  });

  const [canPrev, setCanPrev] = React.useState(false);
  const [canNext, setCanNext] = React.useState(true);

  const onSelect = React.useCallback(() => {
    if (!emblaApi) return;
    setCanPrev(emblaApi.canScrollPrev());
    setCanNext(emblaApi.canScrollNext());
  }, [emblaApi]);

  React.useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);
  }, [emblaApi, onSelect]);

  return (
    <section className="border-t border-brand-border py-7 sm:py-9">
      <Container>
        <SectionHeading
          eyebrow="Community Voices"
          title="Trusted Around the World"
          action={
            <div className="hidden items-center gap-2 sm:flex">
              <Button
                variant="secondary"
                size="icon"
                onClick={() => emblaApi?.scrollPrev()}
                disabled={!canPrev}
                aria-label="Previous reviews"
                className="rounded-full border border-brand-green bg-brand-surface text-brand-green hover:bg-brand-ivory"
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="secondary"
                size="icon"
                onClick={() => emblaApi?.scrollNext()}
                disabled={!canNext}
                aria-label="Next reviews"
                className="rounded-full border border-brand-green bg-brand-surface text-brand-green hover:bg-brand-ivory"
              >
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          }
        />

        <div ref={emblaRef} className="mt-5 overflow-hidden">
          <div className="-ml-4 flex items-stretch">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="min-w-0 flex-[0_0_88%] pl-4 sm:flex-[0_0_50%] lg:flex-[0_0_33.333%]"
              >
                <article className="flex h-full min-w-0 flex-col justify-between gap-2.5 rounded-2xl border border-brand-border bg-brand-surface p-4 shadow-soft">
                  <div className="min-w-0 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <RatingStars rating={rev.rating} />
                      <Quote className="h-4 w-4 shrink-0 text-brand-gold" aria-hidden />
                    </div>
                    <h3 className="line-clamp-1 font-serif text-base font-semibold leading-snug text-brand-text sm:text-lg">
                      {rev.title}
                    </h3>
                    <p className="line-clamp-3 text-xs leading-relaxed text-brand-muted sm:text-sm">
                      {rev.body}
                    </p>
                  </div>

                  <div className="mt-auto border-t border-brand-border/70 pt-2.5 text-xs">
                    <p className="truncate font-medium text-brand-text">
                      {rev.author} · <span className="text-brand-muted">{rev.location}</span>
                    </p>
                    <p className="mt-0.5 truncate text-brand-gold-dark">{rev.itemName}</p>
                  </div>
                </article>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
