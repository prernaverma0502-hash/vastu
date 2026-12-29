import packagesData from "@/data/packages.json";
import collectionsData from "@/data/package-collections.json";
import productsData from "@/data/products.json";
import { isTraditionCompatible, validateItemSet } from "@/lib/rules/tradition";
import type {
  PackageAlternativeGroup,
  PackageCollectionInfo,
  PackageDetail,
  PackageLineProduct,
  PackageSummary,
  ProductSummary,
} from "@/lib/types/catalog";
import type { Tradition } from "@/lib/types/tradition";

interface RawPackageRecord extends PackageSummary {
  productIds?: string[];
  alternativeGroup?: {
    groupId: string;
    label: string;
    optionProductIds: string[];
  };
}

export interface PackageFilterParams {
  collection?: string;
  goal?: string;
  tradition?: Tradition;
  maxBudgetPaise?: number;
  boxType?: "STANDARD" | "PREMIUM" | "LUXURY";
}

export async function getPackageCollections(): Promise<PackageCollectionInfo[]> {
  return collectionsData as PackageCollectionInfo[];
}

export async function getPackageCollectionBySlug(
  slug: string
): Promise<PackageCollectionInfo | null> {
  const all = await getPackageCollections();
  return all.find((c) => c.slug === slug) ?? null;
}

export async function getAllPackageSlugs(): Promise<string[]> {
  const all = packagesData as RawPackageRecord[];
  return all.map((p) => p.slug);
}

export async function getPackages(
  filters: PackageFilterParams = {}
): Promise<PackageSummary[]> {
  let list = (packagesData as RawPackageRecord[]).slice();

  if (filters.collection && filters.collection !== "all") {
    list = list.filter((p) => p.collectionSlug === filters.collection);
  }
  if (filters.goal) {
    list = list.filter((p) => p.goals.includes(filters.goal!));
  }
  if (filters.tradition) {
    list = list.filter((p) => p.tradition === filters.tradition);
  }
  if (filters.maxBudgetPaise !== undefined) {
    list = list.filter((p) => p.pricePaise <= filters.maxBudgetPaise!);
  }
  if (filters.boxType) {
    list = list.filter((p) => p.boxTypes.includes(filters.boxType!));
  }

  return list;
}

function toLineProduct(p: ProductSummary): PackageLineProduct {
  return {
    productId: p.id,
    slug: p.slug,
    name: p.name,
    tradition: p.tradition,
    qty: 1,
    pricePaise: p.pricePaise,
    meaning: p.shortDesc,
    image: p.images[0]?.url ?? "/placeholders/featured-vastu.svg",
  };
}

export async function getPackageBySlug(slug: string): Promise<PackageDetail | null> {
  const all = packagesData as RawPackageRecord[];
  const raw = all.find((p) => p.slug === slug);
  if (!raw) return null;

  const products = productsData as ProductSummary[];
  const byId = new Map(products.map((p) => [p.id, p]));

  const items: PackageLineProduct[] = (raw.productIds ?? [])
    .map((id) => byId.get(id))
    .filter((p): p is ProductSummary => Boolean(p))
    .map(toLineProduct);

  const alternativeGroups: PackageAlternativeGroup[] = [];
  if (raw.alternativeGroup) {
    const options = raw.alternativeGroup.optionProductIds
      .map((id) => byId.get(id))
      .filter((p): p is ProductSummary => Boolean(p))
      .map(toLineProduct);

    if (options.length > 0) {
      alternativeGroups.push({
        groupId: raw.alternativeGroup.groupId,
        label: raw.alternativeGroup.label,
        options,
      });
    }
  }

  const worthFromItems = items.reduce((sum, i) => sum + i.pricePaise * i.qty, 0);
  const worthPaise = Math.max(worthFromItems, raw.compareAtPaise);
  const savingsPaise = Math.max(0, worthPaise - raw.pricePaise);

  return {
    ...raw,
    // One photo per package: a shared box photo would repeat on every package page.
    gallery: [raw.image],
    worthPaise,
    savingsPaise,
    items,
    alternativeGroups,
    howToUse:
      "Unbox each piece mindfully, wipe gently with a clean dry cloth, and arrange using the included printed placement card. Spend 5 quiet minutes setting an intention for your space.",
    placementDirection: raw.tradition === "VASTU" ? "NE" : raw.tradition === "FENG_SHUI" ? "E" : "ANY",
    placementSummary:
      raw.tradition === "VASTU"
        ? "Place primary Vastu pieces in the North-East or near the main entrance; universal crystals may sit on living room consoles or study desks."
        : "Arrange items in a clean, uncluttered corner of your home or workspace.",
  };
}

export async function getSimilarPackages(
  pkg: PackageSummary,
  limit = 3
): Promise<PackageSummary[]> {
  const all = packagesData as RawPackageRecord[];
  return all
    .filter(
      (candidate) =>
        candidate.id !== pkg.id &&
        isTraditionCompatible(pkg.tradition, candidate.tradition)
    )
    .slice(0, limit);
}

export async function validateAllPackagesTraditions() {
  const all = packagesData as RawPackageRecord[];
  const products = productsData as ProductSummary[];
  const byId = new Map(products.map((p) => [p.id, p]));

  return all.map((pkg) => {
    const itemTraditions = (pkg.productIds ?? [])
      .map((id) => byId.get(id)?.tradition)
      .filter((t): t is Tradition => Boolean(t));
    return {
      slug: pkg.slug,
      result: validateItemSet([pkg.tradition, ...itemTraditions]),
    };
  });
}
