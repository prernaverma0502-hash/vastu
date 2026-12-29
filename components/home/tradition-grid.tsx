import Link from "next/link";
import type { TraditionTileData } from "@/lib/types/catalog";
import { Container } from "@/components/common/container";
import { SectionHeading } from "@/components/common/section-heading";
import { Reveal } from "@/components/common/reveal";

interface TraditionGridProps {
  traditions: TraditionTileData[];
}

export function TraditionGrid({ traditions }: TraditionGridProps) {
  return (
    <section className="py-7 sm:py-9">
      <Container>
        <SectionHeading
          eyebrow="Respectful Curation"
          title="Shop by Tradition"
          subtitle="Dedicated spaces for every faith and cultural heritage — never mixed."
          action={
            <Link
              href="/spiritual"
              className="text-sm font-medium text-brand-green underline-offset-4 hover:underline"
            >
              Explore all traditions →
            </Link>
          }
        />

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-3.5 lg:grid-cols-3">
          {traditions.map((item, idx) => (
            <Reveal key={item.tradition} delay={idx * 0.03} className="h-full min-w-0">
              <Link
                href={`/spiritual/${item.slug}`}
                className="group flex h-full min-w-0 items-center gap-3 rounded-2xl border border-brand-border bg-brand-surface p-3 shadow-soft transition-[transform,border-color,box-shadow] duration-300 ease-luxury hover:-translate-y-0.5 hover:border-brand-green/40 hover:shadow-soft-lg sm:gap-3.5 sm:p-3.5"
              >
                <span
                  aria-hidden
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-brand-border bg-brand-ivory text-xl text-brand-green shadow-soft transition-transform group-hover:scale-105 sm:h-12 sm:w-12 sm:text-2xl"
                >
                  {item.symbol}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-serif text-lg font-semibold text-brand-text transition-colors group-hover:text-brand-green sm:text-xl">
                    {item.name}
                  </h3>
                  <p className="truncate text-xs text-brand-muted">{item.tagline}</p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
