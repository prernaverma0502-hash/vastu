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
    <section className="py-14 sm:py-16">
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

        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
          {traditions.map((item, idx) => (
            <Reveal key={item.tradition} delay={idx * 0.03}>
              <Link
                href={`/spiritual/${item.slug}`}
                className="group flex items-center gap-4 rounded-card border border-brand-border bg-brand-surface p-5 shadow-soft transition-all hover:-translate-y-0.5 hover:border-brand-green/40 hover:shadow-soft-lg"
              >
                <span
                  aria-hidden
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-brand-border bg-brand-ivory text-2xl text-brand-green shadow-soft transition-transform group-hover:scale-105"
                >
                  {item.symbol}
                </span>
                <div className="min-w-0">
                  <h3 className="font-serif text-xl font-semibold text-brand-text transition-colors group-hover:text-brand-green">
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
