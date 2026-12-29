"use client";

import * as React from "react";
import Image from "next/image";
import useEmblaCarousel from "embla-carousel-react";
import { Expand, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import type { ProductImage } from "@/lib/types/catalog";
import { pageHero } from "@/lib/images";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

interface ProductGalleryProps {
  images: ProductImage[];
  productName: string;
}

export function ProductGallery({ images, productName }: ProductGalleryProps) {
  const safeImages =
    images.length > 0
      ? images
      : [{ url: pageHero("vastu").src, alt: productName }];

  const [activeIndex, setActiveIndex] = React.useState(0);
  const [lightboxOpen, setLightboxOpen] = React.useState(false);
  const [zoomOrigin, setZoomOrigin] = React.useState({ x: 50, y: 50 });
  const [isZoomed, setIsZoomed] = React.useState(false);

  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: safeImages.length > 1 });

  React.useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => setActiveIndex(emblaApi.selectedScrollSnap());
    emblaApi.on("select", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi]);

  const selectIndex = (idx: number) => {
    setActiveIndex(idx);
    emblaApi?.scrollTo(idx);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin({ x, y });
  };

  const activeImage = safeImages[activeIndex] ?? safeImages[0]!;

  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-start">
      {/* Desktop Main Image with Hover Zoom */}
      <div
        onMouseEnter={() => setIsZoomed(true)}
        onMouseLeave={() => setIsZoomed(false)}
        onMouseMove={handleMouseMove}
        onClick={() => setLightboxOpen(true)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setLightboxOpen(true);
          }
        }}
        aria-label={`Zoom or open fullscreen view of ${activeImage.alt}`}
        className="group relative hidden aspect-square w-full cursor-zoom-in overflow-hidden rounded-card border border-brand-border bg-brand-ivory shadow-soft md:block md:flex-1"
      >
        <Image
          src={activeImage.url}
          alt={activeImage.alt}
          fill
          priority
          style={{
            transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
          }}
          className={cn(
            "object-cover transition-transform duration-200",
            isZoomed ? "scale-150" : "scale-100"
          )}
        />
        <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-pill bg-brand-surface/90 px-3 py-1 text-xs font-medium text-brand-text shadow-soft">
          <Expand className="h-3.5 w-3.5" aria-hidden />
          Fullscreen
        </span>
      </div>

      {/* Mobile Swipe Carousel */}
      <div className="relative overflow-hidden rounded-card border border-brand-border bg-brand-ivory md:hidden">
        <div ref={emblaRef} className="overflow-hidden">
          <div className="flex">
            {safeImages.map((img, idx) => (
              <div
                key={`${img.url}-${idx}`}
                onClick={() => setLightboxOpen(true)}
                className="relative aspect-square min-w-0 flex-[0_0_100%]"
              >
                <Image src={img.url} alt={img.alt} fill className="object-cover" />
              </div>
            ))}
          </div>
        </div>
        {safeImages.length > 1 && (
          <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5 rounded-pill bg-brand-surface/85 px-2.5 py-1">
            {safeImages.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => selectIndex(idx)}
                aria-label={`View image ${idx + 1}`}
                aria-current={idx === activeIndex ? "true" : undefined}
                className="flex h-6 w-6 items-center justify-center"
              >
                <span
                  aria-hidden
                  className={cn(
                    "h-2 w-2 rounded-full transition-colors",
                    idx === activeIndex ? "bg-brand-green" : "bg-brand-border"
                  )}
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Thumbnails (bottom on mobile, right vertical strip on desktop) */}
      {safeImages.length > 1 && (
        <div className="flex gap-2.5 overflow-x-auto pb-1 md:max-h-[480px] md:w-20 md:shrink-0 md:flex-col md:overflow-x-visible md:overflow-y-auto md:pb-0">
          {safeImages.map((img, idx) => (
            <button
              key={`${img.url}-thumb-${idx}`}
              type="button"
              onClick={() => selectIndex(idx)}
              aria-label={`Select image ${idx + 1}`}
              className={cn(
                "relative h-16 w-20 shrink-0 overflow-hidden rounded-lg border bg-brand-ivory transition-all md:h-20 md:w-20",
                idx === activeIndex
                  ? "border-brand-green ring-2 ring-brand-green/30"
                  : "border-brand-border opacity-75 hover:opacity-100"
              )}
            >
              <Image src={img.url} alt={img.alt} fill className="object-cover" />
            </button>
          ))}
        </div>
      )}

      {/* Fullscreen Lightbox */}
      <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
        <DialogContent className="max-w-3xl bg-brand-bg p-4 sm:p-6">
          <DialogTitle className="font-serif text-xl">{productName}</DialogTitle>
          <div className="relative aspect-square w-full overflow-hidden rounded-card border border-brand-border bg-brand-ivory">
            <Image
              src={activeImage.url}
              alt={activeImage.alt}
              fill
              className="object-contain"
            />
            {safeImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    selectIndex((activeIndex - 1 + safeImages.length) % safeImages.length)
                  }
                  aria-label="Previous image"
                  className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-brand-surface/90 text-brand-text shadow-soft hover:bg-brand-surface"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => selectIndex((activeIndex + 1) % safeImages.length)}
                  aria-label="Next image"
                  className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-brand-surface/90 text-brand-text shadow-soft hover:bg-brand-surface"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
