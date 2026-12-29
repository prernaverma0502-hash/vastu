import productsData from "@/data/products.json";
import packagesData from "@/data/packages.json";
import traditionsData from "@/data/traditions.json";
import reviewsData from "@/data/reviews.json";
import articlesData from "@/data/articles.json";
import type {
  ArticleSummary,
  PackageSummary,
  ProductSummary,
  ReviewItem,
  TraditionTileData,
} from "@/lib/types/catalog";

const HOME_PRODUCTS_PER_TAB = 8;
const HOME_PACKAGES = 8;
const HOME_REVIEWS = 12;
const HOME_GUIDES = 3;

/** A small, curated slice per home tab, so the page does not ship the whole catalogue. */
export async function getHomeProducts(): Promise<ProductSummary[]> {
  const all = productsData as ProductSummary[];
  const ranked = all
    .filter((p) => p.inStock)
    .sort(
      (a, b) =>
        Number(Boolean(b.isBestseller)) - Number(Boolean(a.isBestseller)) ||
        b.rating * b.reviewCount - a.rating * a.reviewCount
    );
  const perTab = new Map<ProductSummary["tabGroup"], number>();
  return ranked.filter((p) => {
    const n = perTab.get(p.tabGroup) ?? 0;
    if (n >= HOME_PRODUCTS_PER_TAB) return false;
    perTab.set(p.tabGroup, n + 1);
    return true;
  });
}

export async function getBestsellingPackages(): Promise<PackageSummary[]> {
  const all = packagesData as Array<PackageSummary & { isBestseller?: boolean }>;
  return all
    .slice()
    .sort((a, b) => Number(Boolean(b.isBestseller)) - Number(Boolean(a.isBestseller)) || a.number - b.number)
    .slice(0, HOME_PACKAGES);
}

export async function getTraditionTiles(): Promise<TraditionTileData[]> {
  return traditionsData as TraditionTileData[];
}

export async function getHomeReviews(): Promise<ReviewItem[]> {
  return (reviewsData as ReviewItem[]).slice(0, HOME_REVIEWS);
}

export async function getLatestGuides(): Promise<ArticleSummary[]> {
  return (articlesData as Array<ArticleSummary & { publishedAt?: string }>)
    .slice()
    .sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""))
    .slice(0, HOME_GUIDES);
}
