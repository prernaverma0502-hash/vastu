import Link from "next/link";
import { Headphones, BookOpen, Sparkles, ArrowRight } from "lucide-react";
import { Container } from "@/components/common/container";
import { SectionHeading } from "@/components/common/section-heading";
import { Button } from "@/components/ui/button";

const DIGITAL_ITEMS = [
  {
    icon: Sparkles,
    title: "Daily Affirmations",
    desc: "Printable & mobile affirmation decks for calm mornings.",
    href: "/digital/daily-affirmations",
  },
  {
    icon: Headphones,
    title: "Meditation Audio",
    desc: "Guided breathwork, bell resonance, and evening wind-down tracks.",
    href: "/digital/meditation-audio",
  },
  {
    icon: BookOpen,
    title: "Vastu & Living eBooks",
    desc: "Clear, illustrated handbooks ready to download immediately.",
    href: "/digital/vastu-ebook",
  },
];

export function DigitalExperiences() {
  return (
    <section className="py-7 sm:py-9">
      <Container>
        <SectionHeading
          eyebrow="Instant Download"
          title="Digital Experiences"
          subtitle="Mindful audio, eBooks, and printable journals delivered immediately after checkout."
          action={
            <Button asChild variant="link">
              <Link href="/digital">Explore Digital Library →</Link>
            </Button>
          }
        />

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          {DIGITAL_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.title}
                href={item.href}
                className="group flex h-full min-w-0 flex-col justify-between rounded-2xl border border-brand-border bg-brand-surface p-4 shadow-soft transition-[transform,border-color,box-shadow] duration-300 ease-luxury hover:border-brand-gold hover:shadow-soft-lg"
              >
                <div className="min-w-0">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-ivory text-brand-green">
                    <Icon className="h-4 w-4" aria-hidden />
                  </div>
                  <h3 className="mt-2.5 line-clamp-1 font-serif text-lg font-semibold leading-snug text-brand-text group-hover:text-brand-green sm:text-xl">
                    {item.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-brand-muted sm:text-sm">
                    {item.desc}
                  </p>
                </div>
                <span className="mt-auto inline-flex items-center gap-1 pt-3 text-xs font-medium text-brand-green">
                  Explore <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
