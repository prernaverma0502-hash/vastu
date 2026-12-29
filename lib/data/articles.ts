import articlesData from "@/data/articles.json";
import type { ArticleSummary } from "@/lib/types/catalog";

export interface ArticleSection {
  id: string;
  heading: string;
  paragraphs: string[];
}

export interface ArticleDetail extends ArticleSummary {
  publishedAt: string;
  author: string;
  sections: ArticleSection[];
  relatedProductSlugs: string[];
}

export async function getArticles(): Promise<ArticleDetail[]> {
  return articlesData as ArticleDetail[];
}

export async function getArticleBySlug(slug: string): Promise<ArticleDetail | null> {
  const all = await getArticles();
  return all.find((a) => a.slug === slug) ?? null;
}
