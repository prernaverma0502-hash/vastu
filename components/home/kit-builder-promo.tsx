import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/common/container";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/common/reveal";
import { pageHero } from "@/lib/images";

export function KitBuilderPromo() {
  const hero = pageHero("kit-builder");
  return (
    <section className="py-14 sm:py-16">
      <Container>
        <Reveal>
          <div className="overflow-hidden rounded-[20px] border border-brand-border bg-brand-cream p-2.5 shadow-soft-lg sm:p-3">
            <div className="grid items-center gap-2.5 lg:grid-cols-12">
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl bg-brand-ivory lg:col-span-6">
                <Image
                  src={hero.src}
                  alt={hero.alt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>

              <div className="space-y-5 rounded-2xl bg-brand-green p-7 text-brand-cream sm:p-10 lg:col-span-6 lg:p-11">
                <p className="inline-block rounded-pill bg-brand-green-dark px-3 py-1 text-[11px] font-medium uppercase tracking-[0.2em] text-brand-gold-light">
                  5-Step Guided Builder
                </p>
                <h2 className="font-serif text-3xl font-semibold leading-tight text-brand-cream sm:text-4xl">
                  Your Beliefs. Your Goals. Your Personal Collection.
                </h2>
                <p className="max-w-xl text-sm leading-relaxed text-brand-cream/85 sm:text-base">
                  Answer five quick questions and receive a tradition-safe kit of 3–7 compatible
                  items with a personalized daily practice booklet.
                </p>

                <div className="flex flex-wrap gap-2 text-xs text-brand-cream">
                  <span className="rounded-pill border border-brand-cream/35 bg-brand-green-dark/40 px-3 py-1">
                    1 · Choose Goal
                  </span>
                  <span className="rounded-pill border border-brand-cream/35 bg-brand-green-dark/40 px-3 py-1">
                    2 · Select Tradition
                  </span>
                  <span className="rounded-pill border border-brand-cream/35 bg-brand-green-dark/40 px-3 py-1">
                    3 · Set Budget &amp; Duration
                  </span>
                </div>

                <div className="pt-1">
                  <Button asChild variant="primary" size="lg">
                    <Link href="/kit-builder">
                      Start Kit Builder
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
