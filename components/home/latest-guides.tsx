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
    <section className="py-7 sm:py-9">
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

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          {articles.map((article) => (
            <Link
              key={article.id}
              href={`/learn/${article.slug}`}
              className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-brand-border bg-brand-surface shadow-soft transition-[transform,border-color,box-shadow] duration-300 ease-luxury hover:border-brand-gold hover:shadow-soft-lg"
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
              <div className="flex min-w-0 flex-1 flex-col justify-between p-3.5">
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium uppercase tracking-wider text-brand-gold-dark">
                    <span>{article.category}</span>
                    <span aria-hidden>·</span>
                    <span className="text-brand-muted">{article.readTime}</span>
                  </div>
                  <h3 className="line-clamp-2 font-serif text-lg font-semibold leading-snug text-brand-text group-hover:text-brand-green">
                    {article.title}
                  </h3>
                  <p className="line-clamp-2 text-xs leading-snug text-brand-muted">
                    {article.excerpt}
                  </p>
                </div>
                <span className="mt-auto pt-2.5 text-xs font-medium text-brand-green group-hover:underline">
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
