import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/common/container";
import { SectionHeading } from "@/components/common/section-heading";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About Soul & Harmony",
  description:
    "Our story, philosophy, respectful multi-tradition curation, and artisan sourcing network.",
  alternates: { canonical: "/about" },
};

const ABOUT_PILLARS = [
  {
    slug: "our-story",
    title: "Our Story",
    desc: "Why we built a calm, modern home for Vastu, Feng Shui, and global spiritual living.",
  },
  {
    slug: "philosophy",
    title: "Our Philosophy",
    desc: "One World. Many Beliefs. Positive Living — without clutter or exaggerated claims.",
  },
  {
    slug: "traditions",
    title: "Respecting Sacred Boundaries",
    desc: "How we keep every sacred tradition distinct while pairing universal wellness pieces.",
  },
  {
    slug: "artisans",
    title: "Artisan Network",
    desc: "Partnering with brass casters, stone carvers, and woodworkers across India and Asia.",
  },
];

export default function AboutPage() {
  return (
    <main className="py-10 sm:py-14">
      <Container className="space-y-12">
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "About" }]} />

        <div className="rounded-card border border-brand-border bg-brand-ivory/50 p-8 shadow-soft sm:p-12">
          <SectionHeading
            eyebrow="Our Purpose"
            title="One World. Many Beliefs. Positive Living."
            subtitle="Soul & Harmony brings together authentic craftsmanship, Vastu & Feng Shui principles, and respectful spiritual collections in a calm, contemporary experience."
          />
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild variant="primary">
              <Link href="/kit-builder">Build Your Personal Kit</Link>
            </Button>
            <Button asChild variant="secondary">
              <Link href="/contact">Contact Us</Link>
            </Button>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          {ABOUT_PILLARS.map((p) => (
            <Link
              key={p.slug}
              href={`/about/${p.slug}`}
              className="rounded-card border border-brand-border bg-brand-surface p-6 shadow-soft transition-all hover:border-brand-gold"
            >
              <h2 className="font-serif text-2xl font-semibold text-brand-text">{p.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-brand-muted">{p.desc}</p>
            </Link>
          ))}
        </div>
      </Container>
    </main>
  );
}
