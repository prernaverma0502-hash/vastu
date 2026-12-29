import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/common/container";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/common/reveal";
import { pageHero } from "@/lib/images";

export function ConsultationBlock() {
  const hero = pageHero("consultation");
  return (
    <section className="py-16 md:py-24">
      <Container>
        <Reveal>
          <div className="overflow-hidden rounded-[20px] border border-brand-border bg-brand-cream p-2.5 shadow-soft-lg sm:p-3">
            <div className="grid items-stretch gap-2.5 lg:grid-cols-12">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-brand-ivory lg:col-span-5 lg:aspect-auto lg:min-h-[320px]">
                <Image
                  src={hero.src}
                  alt={hero.alt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover"
                />
              </div>
              <div className="space-y-4 rounded-2xl bg-brand-green p-7 text-brand-cream sm:p-10 lg:col-span-7 lg:p-12">
                <p className="inline-block rounded-pill bg-brand-green-dark px-3 py-1 text-[11px] font-medium uppercase tracking-[0.2em] text-brand-gold-light">
                  Expert Consultation
                </p>
                <h2 className="font-serif text-3xl font-semibold text-brand-cream sm:text-4xl">
                  Personal <span className="italic text-brand-gold-light">Guidance</span> for Your Space
                </h2>
                <div className="h-0.5 w-12 bg-brand-gold" aria-hidden />
                <p className="text-sm leading-relaxed text-brand-cream/85 sm:text-base">
                  Book a 1-on-1 online or on-site consultation for your Home, Office, Retail Shop, or
                  Factory. Upload your floor plan and receive practical, non-structural recommendations.
                </p>
                <div className="flex flex-wrap gap-2 text-xs text-brand-cream">
                  <span className="rounded-pill border border-brand-cream/35 bg-brand-green-dark/40 px-3 py-1 font-medium">Home</span>
                  <span className="rounded-pill border border-brand-cream/35 bg-brand-green-dark/40 px-3 py-1 font-medium">Office</span>
                  <span className="rounded-pill border border-brand-cream/35 bg-brand-green-dark/40 px-3 py-1 font-medium">Shop</span>
                  <span className="rounded-pill border border-brand-cream/35 bg-brand-green-dark/40 px-3 py-1 font-medium">Factory</span>
                </div>
                <div className="pt-2">
                  <Button asChild variant="primary" size="lg">
                    <Link href="/consultation">
                      Book Consultation
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
