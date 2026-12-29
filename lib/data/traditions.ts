import traditionsData from "@/data/traditions.json";
import productsData from "@/data/products.json";
import packagesData from "@/data/packages.json";
import { isTraditionCompatible, validateItemSet } from "@/lib/rules/tradition";
import type {
  PackageSummary,
  ProductSummary,
  TraditionTileData,
} from "@/lib/types/catalog";
import type { Tradition } from "@/lib/types/tradition";

export interface TraditionFestival {
  name: string;
  note: string;
}

export interface TraditionFaq {
  question: string;
  answer: string;
}

export interface TraditionDetail extends TraditionTileData {
  heroImage: { url: string; alt: string };
  intro: string;
  meaningAndUsage: string[];
  festivals: TraditionFestival[];
  faqs: TraditionFaq[];
}

export async function getTraditions(): Promise<TraditionDetail[]> {
  return traditionsData as TraditionDetail[];
}

export async function getTraditionBySlug(slug: string): Promise<TraditionDetail | null> {
  const all = await getTraditions();
  return all.find((t) => t.slug === slug) ?? null;
}

/**
 * Returns products strictly belonging to this tradition (plus VASTU for HINDU,
 * FENG_SHUI for CHINESE), excluding UNIVERSAL items (which appear in the
 * dedicated Universal Wellness strip at the bottom).
 */
export async function getTraditionProducts(
  tradition: Tradition
): Promise<ProductSummary[]> {
  const all = productsData as ProductSummary[];
  const filtered = all.filter(
    (p) => p.tradition !== "UNIVERSAL" && isTraditionCompatible(tradition, p.tradition)
  );
  const check = validateItemSet([tradition, ...filtered]);
  if (!check.valid) {
    throw new Error(check.error ?? "Tradition product set violated validateItemSet");
  }
  return filtered;
}

/**
 * Returns gift packages strictly from this tradition (or allowed pair),
 * validated with validateItemSet.
 */
export async function getTraditionPackages(
  tradition: Tradition
): Promise<PackageSummary[]> {
  const all = packagesData as PackageSummary[];
  const filtered = all.filter(
    (pkg) =>
      pkg.tradition !== "UNIVERSAL" && isTraditionCompatible(tradition, pkg.tradition)
  );
  const check = validateItemSet([tradition, ...filtered]);
  if (!check.valid) {
    throw new Error(check.error ?? "Tradition package set violated validateItemSet");
  }
  return filtered;
}

/**
 * Returns secular UNIVERSAL products for the bottom "Universal Wellness" strip.
 */
export async function getUniversalWellnessProducts(
  limit = 4
): Promise<ProductSummary[]> {
  const all = productsData as ProductSummary[];
  return all.filter((p) => p.tradition === "UNIVERSAL").slice(0, limit);
}
