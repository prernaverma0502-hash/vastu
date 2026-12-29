import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getArticles } from "@/lib/data/articles";
import { Container } from "@/components/common/container";
import { SectionHeading } from "@/components/common/section-heading";
import { Breadcrumb } from "@/components/ui/breadcrumb";

export const metadata: Metadata = {
  title: "Guides & Journal",
  description:
    "Respectful, practical guides on Vastu basics, crystal care, and mindful daily rituals.",
  alternates: { canonical: "/learn" },
};

export default async function LearnPage() {
  const articles = await getArticles();

  return (
    <main className="py-10 sm:py-14">
      <Container className="space-y-10">
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Learn" }]} />
        <SectionHeading
          eyebrow="Journal"
          title="Guides & Reflections"
          subtitle="Clear, grounded introductions to Vastu, crystals, and calm living."
        />

        <div className="grid gap-6 md:grid-cols-3">
          {articles.map((article) => (
            <Link
              key={article.id}
              href={`/learn/${article.slug}`}
              className="group flex flex-col overflow-hidden rounded-card border border-brand-border bg-brand-surface shadow-soft transition-all hover:border-brand-gold"
            >
              <div className="relative aspect-[4/3] w-full bg-brand-ivory">
                <Image
                  src={article.image.url}
                  alt={article.image.alt}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between p-5">
                <div className="space-y-2">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-brand-gold-dark">
                    {article.category} · {article.readTime}
                  </p>
                  <h2 className="font-serif text-xl font-semibold text-brand-text group-hover:text-brand-green">
                    {article.title}
                  </h2>
                  <p className="text-xs leading-relaxed text-brand-muted">{article.excerpt}</p>
                </div>
                <span className="mt-4 text-xs font-medium text-brand-green group-hover:underline">
                  Read guide →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </Container>
    </main>
  );
}
