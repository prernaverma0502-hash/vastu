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
    <section className="py-14 sm:py-16">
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

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
          {DIGITAL_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.title}
                href={item.href}
                className="group flex flex-col justify-between rounded-card border border-brand-border bg-brand-surface p-6 shadow-soft transition-all hover:border-brand-gold hover:shadow-soft-lg"
              >
                <div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-ivory text-brand-green">
                    <Icon className="h-5 w-5" aria-hidden />
                  </div>
                  <h3 className="mt-4 font-serif text-xl font-semibold text-brand-text group-hover:text-brand-green">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-brand-muted">{item.desc}</p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1 text-xs font-medium text-brand-green">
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
