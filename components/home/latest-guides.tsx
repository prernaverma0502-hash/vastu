import Link from "next/link";
import Image from "next/image";
import type { ArticleSummary } from "@/lib/types/catalog";
import { Container } from "@/components/common/container";
import { SectionHeading } from "@/components/common/section-heading";
import { Button } from "@/components/ui/button";

interface LatestGuidesProps {
  articles: ArticleSummary[];
}

export function LatestGuides({ articles }: LatestGuidesProps) {
  return (
    <section className="py-14 sm:py-16">
      <Container>
        <SectionHeading
          eyebrow="Learn"
          title="Latest Guides & Reflections"
          subtitle="Practical, respectful introductions to Vastu, crystal care, and mindful routines."
          action={
            <Button asChild variant="link">
              <Link href="/learn">Read all guides →</Link>
            </Button>
          }
        />

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {articles.map((article) => (
            <Link
              key={article.id}
              href={`/learn/${article.slug}`}
              className="group flex flex-col overflow-hidden rounded-card border border-brand-border bg-brand-surface shadow-soft transition-all hover:border-brand-gold hover:shadow-soft-lg"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-brand-ivory">
                <Image
                  src={article.image.url}
                  alt={article.image.alt}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between p-5">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-wider text-brand-gold-dark">
                    <span>{article.category}</span>
                    <span aria-hidden>·</span>
                    <span className="text-brand-muted">{article.readTime}</span>
                  </div>
                  <h3 className="font-serif text-xl font-semibold leading-snug text-brand-text group-hover:text-brand-green">
                    {article.title}
                  </h3>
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
    </section>
  );
}
