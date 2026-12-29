import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getArticleBySlug, getArticles } from "@/lib/data/articles";
import { getProductsBySlugs } from "@/lib/data/products";
import { Container } from "@/components/common/container";
import { SectionHeading } from "@/components/common/section-heading";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { ProductCard } from "@/components/product/product-card";

export async function generateStaticParams() {
  const articles = await getArticles();
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) return { title: "Guide Not Found" };
  return {
    title: article.title,
    description: article.excerpt,
    alternates: { canonical: `/learn/${article.slug}` },
  };
}

export default async function LearnArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) notFound();

  const relatedProducts = await getProductsBySlugs(article.relatedProductSlugs);

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.excerpt,
    datePublished: article.publishedAt,
    author: { "@type": "Organization", name: article.author },
    image: article.image.url,
  };

  return (
    <main className="py-10 sm:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />

      <Container className="space-y-12">
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: "Learn", href: "/learn" },
            { label: article.title },
          ]}
        />

        <div className="grid gap-10 lg:grid-cols-12">
          {/* TOC */}
          <aside className="lg:col-span-3">
            <div className="sticky top-32 rounded-card border border-brand-border bg-brand-surface p-5 shadow-soft">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-gold-dark">
                Table of Contents
              </p>
              <ul className="mt-3 space-y-2 text-xs">
                {article.sections.map((sec) => (
                  <li key={sec.id}>
                    <a
                      href={`#${sec.id}`}
                      className="text-brand-muted transition-colors hover:text-brand-green"
                    >
                      {sec.heading}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </aside>

          {/* Article Body */}
          <article className="space-y-6 lg:col-span-9">
            <div className="space-y-3">
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-brand-gold-dark">
                {article.category} · {article.readTime}
              </p>
              <h1 className="font-serif text-3xl font-semibold leading-tight text-brand-text sm:text-4xl">
                {article.title}
              </h1>
              <p className="text-xs text-brand-muted">
                By {article.author} · {article.publishedAt}
              </p>
            </div>

            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-card border border-brand-border bg-brand-ivory">
              <Image
                src={article.image.url}
                alt={article.image.alt}
                fill
                className="object-cover"
              />
            </div>

            <div className="space-y-8 rounded-card border border-brand-border bg-brand-surface p-6 shadow-soft sm:p-8">
              {article.sections.map((sec) => (
                <section key={sec.id} id={sec.id} className="scroll-mt-32 space-y-3">
                  <h2 className="font-serif text-2xl font-semibold text-brand-text">
                    {sec.heading}
                  </h2>
                  {sec.paragraphs.map((p, idx) => (
                    <p key={idx} className="text-sm leading-relaxed text-brand-muted sm:text-base">
                      {p}
                    </p>
                  ))}
                </section>
              ))}
            </div>
          </article>
        </div>

        {relatedProducts.length > 0 && (
          <section className="space-y-6 border-t border-brand-border pt-10">
            <SectionHeading eyebrow="Mentioned Pieces" title="Related Essentials" />
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {relatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </Container>
    </main>
  );
}
