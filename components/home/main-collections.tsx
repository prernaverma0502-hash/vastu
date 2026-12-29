import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/common/container";
import { SectionHeading } from "@/components/common/section-heading";
import { Reveal } from "@/components/common/reveal";
import { categoryImage, pageHero, traditionImage } from "@/lib/images";

const COLLECTIONS = [
  {
    title: "Vastu & Feng Shui",
    subtitle: "Pyramids, tortoises, Bagua & space harmony",
    href: "/vastu",
    image: pageHero("vastu").src,
    imageAlt: pageHero("vastu").alt,
  },
  {
    title: "Spiritual Products",
    subtitle: "Curated across 9 sacred world traditions",
    href: "/spiritual",
    image: traditionImage("buddhist").src,
    imageAlt: traditionImage("buddhist").alt,
  },
  {
    title: "Crystals & Gems",
    subtitle: "Amethyst, pyrite, rose quartz & selenite",
    href: "/shop/crystals",
    image: categoryImage("crystals").src,
    imageAlt: categoryImage("crystals").alt,
  },
  {
    title: "Wellness & Life",
    subtitle: "Incense, journals, meditation & daily calm",
    href: "/wellness",
    image: categoryImage("incense").src,
    imageAlt: categoryImage("incense").alt,
  },
];

export function MainCollections() {
  return (
    <section className="py-14 sm:py-16">
      <Container>
        <SectionHeading
          eyebrow="Explore"
          title="Our Main Collections"
          subtitle="Thoughtfully organized by practice, tradition, and space."
        />

        <div className="mt-8 grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4">
          {COLLECTIONS.map((col, idx) => (
            <Reveal key={col.title} delay={idx * 0.05}>
              <Link
                href={col.href}
                className="group flex h-full flex-col overflow-hidden rounded-card border border-brand-border bg-brand-surface shadow-soft transition-all hover:border-brand-gold hover:shadow-soft-lg"
              >
                <div className="relative aspect-square w-full overflow-hidden bg-brand-ivory">
                  <Image
                    src={col.image}
                    alt={col.imageAlt}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 items-center justify-between gap-2 p-4">
                  <div>
                    <h3 className="font-serif text-xl font-semibold text-brand-text group-hover:text-brand-green">
                      {col.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-brand-muted">{col.subtitle}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-brand-gold-dark transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
