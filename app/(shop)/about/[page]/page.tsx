import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/common/container";
import { SectionHeading } from "@/components/common/section-heading";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";

const ABOUT_SUBPAGES: Record<string, { title: string; body: string }> = {
  "our-story": {
    title: "Our Story",
    body: "Soul & Harmony began with a simple observation: spiritual and Vastu spaces online were either overwhelmingly cluttered or lacked respectful guidance. We set out to curate authentic pieces with clear placement notes, honest materials, and calm design.",
  },
  philosophy: {
    title: "Our Philosophy",
    body: "We believe mindful spaces support clearer, kinder daily living. Every item is presented as a symbolic & cultural companion — never with exaggerated promises or guaranteed outcomes.",
  },
  traditions: {
    title: "Respecting Sacred Boundaries",
    body: "Sacred items from different faiths are never mixed in our packages, kits, or tradition pages. Universal items such as natural crystals, incense, and gratitude journals pair thoughtfully alongside your chosen tradition.",
  },
  artisans: {
    title: "Our Artisan Network",
    body: "From Moradabad brass foundries and Jaipur stone carvers to olive-wood workshops and Tibetan singing-bowl smiths, we work directly with skilled makers who preserve multi-generational craft.",
  },
};

export async function generateStaticParams() {
  return Object.keys(ABOUT_SUBPAGES).map((page) => ({ page }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ page: string }>;
}): Promise<Metadata> {
  const { page } = await params;
  const info = ABOUT_SUBPAGES[page];
  if (!info) return { title: "About" };
  return {
    title: info.title,
    alternates: { canonical: `/about/${page}` },
  };
}

export default async function AboutSubpage({
  params,
}: {
  params: Promise<{ page: string }>;
}) {
  const { page } = await params;
  const info = ABOUT_SUBPAGES[page];
  if (!info) notFound();

  return (
    <main className="py-10 sm:py-14">
      <Container size="narrow" className="space-y-8">
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: "About", href: "/about" },
            { label: info.title },
          ]}
        />
        <div className="space-y-5 rounded-card border border-brand-border bg-brand-surface p-8 shadow-soft">
          <SectionHeading eyebrow="About Soul & Harmony" title={info.title} />
          <p className="text-base leading-relaxed text-brand-muted">{info.body}</p>
          <Button asChild variant="secondary">
            <Link href="/about">← Back to About</Link>
          </Button>
        </div>
      </Container>
    </main>
  );
}
