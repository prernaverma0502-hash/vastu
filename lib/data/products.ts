import productsData from "@/data/products.json";
import packagesData from "@/data/packages.json";
import categoriesData from "@/data/categories.json";
import goalsData from "@/data/goals.json";
import { isTraditionCompatible } from "@/lib/rules/tradition";
import type {
  CategoryInfo,
  CompassDirection,
  GoalInfo,
  PackageSummary,
  ProductDetail,
  ProductSummary,
} from "@/lib/types/catalog";
import type { Tradition } from "@/lib/types/tradition";

export type ProductSortOption =
  | "popular"
  | "newest"
  | "price-asc"
  | "price-desc"
  | "rating";

export interface ProductFilterParams {
  q?: string;
  category?: string;
  tradition?: Tradition;
  goal?: string;
  space?: string;
  minPrice?: number;
  maxPrice?: number;
  material?: string;
  inStock?: boolean;
  minRating?: number;
  sort?: ProductSortOption;
  page?: number;
  pageSize?: number;
}

export interface ProductFacets {
  traditions: Tradition[];
  goals: string[];
  spaces: string[];
  materials: string[];
  maxPricePaise: number;
}

export interface ProductListResponse {
  data: ProductSummary[];
  meta: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
  facets: ProductFacets;
}

export async function getCategories(): Promise<CategoryInfo[]> {
  return categoriesData as CategoryInfo[];
}

export async function getCategoryBySlug(slug: string): Promise<CategoryInfo | null> {
  const all = await getCategories();
  return all.find((c) => c.slug === slug) ?? null;
}

export async function getGoals(): Promise<GoalInfo[]> {
  return goalsData as GoalInfo[];
}

export async function getGoalBySlug(slug: string): Promise<GoalInfo | null> {
  const all = await getGoals();
  return all.find((g) => g.slug === slug) ?? null;
}

export async function getProducts(
  filters: ProductFilterParams = {}
): Promise<ProductListResponse> {
  const allProducts = productsData as ProductSummary[];
  const facetPool = filters.category
    ? allProducts.filter((p) => p.categorySlug === filters.category)
    : allProducts;

  const traditionSet = new Set<Tradition>(facetPool.map((p) => p.tradition));
  if (facetPool.some((p) => p.slug === "chinese-lucky-coins")) {
    traditionSet.add("CHINESE");
  }

  const facets: ProductFacets = {
    traditions: Array.from(traditionSet),
    goals: Array.from(new Set(facetPool.flatMap((p) => p.goals))).sort(),
    spaces: Array.from(new Set(facetPool.flatMap((p) => p.spaces))).sort(),
    materials: Array.from(new Set(facetPool.map((p) => p.material))).sort(),
    maxPricePaise: Math.max(...facetPool.map((p) => p.pricePaise), 500000),
  };

  let list = allProducts.slice();

  if (filters.q?.trim()) {
    const q = filters.q.trim().toLowerCase();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.shortDesc.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.material.toLowerCase().includes(q) ||
        p.tradition.toLowerCase().includes(q)
    );
  }

  if (filters.category) {
    list = list.filter((p) => p.categorySlug === filters.category);
  }

  if (filters.tradition) {
    if (filters.tradition === "CHINESE") {
      list = list.filter(
        (p) => p.tradition === "CHINESE" || p.slug === "chinese-lucky-coins"
      );
    } else {
      list = list.filter((p) => p.tradition === filters.tradition);
    }
  }

  if (filters.goal) {
    list = list.filter((p) => p.goals.includes(filters.goal!));
  }

  if (filters.space) {
    list = list.filter((p) => p.spaces.includes(filters.space!));
  }

  if (filters.material) {
    list = list.filter(
      (p) => p.material.toLowerCase() === filters.material!.toLowerCase()
    );
  }

  if (filters.inStock) {
    list = list.filter((p) => p.inStock);
  }

  if (filters.minPrice !== undefined) {
    list = list.filter((p) => p.pricePaise >= filters.minPrice!);
  }

  if (filters.maxPrice !== undefined) {
    list = list.filter((p) => p.pricePaise <= filters.maxPrice!);
  }

  if (filters.minRating !== undefined) {
    list = list.filter((p) => p.rating >= filters.minRating!);
  }

  const sort: ProductSortOption = filters.sort ?? "popular";
  list.sort((a, b) => {
    switch (sort) {
      case "newest":
        return b.createdAt.localeCompare(a.createdAt);
      case "price-asc":
        return a.pricePaise - b.pricePaise;
      case "price-desc":
        return b.pricePaise - a.pricePaise;
      case "rating":
        return b.rating - a.rating || b.reviewCount - a.reviewCount;
      case "popular":
      default:
        return (
          Number(Boolean(b.isBestseller)) - Number(Boolean(a.isBestseller)) ||
          b.reviewCount - a.reviewCount
        );
    }
  });

  const pageSize = Math.max(1, filters.pageSize ?? 8);
  const total = list.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(1, filters.page ?? 1), totalPages);
  const start = (page - 1) * pageSize;

  return {
    data: list.slice(start, start + pageSize),
    meta: { page, pageSize, total, totalPages },
    facets,
  };
}

function inferDirection(product: ProductSummary): CompassDirection {
  if (product.tradition === "VASTU") return "NE";
  if (product.tradition === "FENG_SHUI") return "E";
  if (product.spaces.includes("entrance")) return "N";
  if (product.spaces.includes("study")) return "NE";
  return "ANY";
}

export async function getAllProductSlugs(): Promise<string[]> {
  const all = productsData as ProductSummary[];
  return all.map((p) => p.slug);
}

export async function getProductsBySlugs(slugs: string[]): Promise<ProductSummary[]> {
  const all = productsData as ProductSummary[];
  const bySlug = new Map(all.map((p) => [p.slug, p]));
  return slugs.map((s) => bySlug.get(s)).filter((p): p is ProductSummary => Boolean(p));
}

export async function getProductsByIds(ids: string[]): Promise<ProductSummary[]> {
  const all = productsData as ProductSummary[];
  const idSet = new Set(ids);
  return all.filter((p) => idSet.has(p.id));
}

export async function getProductBySlug(slug: string): Promise<ProductDetail | null> {
  const all = productsData as ProductSummary[];
  const base = all.find((p) => p.slug === slug);
  if (!base) return null;

  const authored = base as ProductSummary & Partial<
    Pick<ProductDetail, "description" | "meaning" | "placementDirection" | "placementGuide" | "careGuide">
  >;
  const direction = authored.placementDirection ?? inferDirection(base);
  const largePrice = Math.round(base.pricePaise * 1.35);

  const generated = {
    ...base,
    description: `${base.shortDesc} Thoughtfully crafted from ${base.material.toLowerCase()} with an emphasis on calm proportions and everyday durability. Suitable for ${base.spaces.join(", ").replace(/-/g, " ")}.`,
    meaning:
      base.tradition === "UNIVERSAL"
        ? "A secular, universally welcomed piece designed to anchor daily mindfulness, gratitude, and serene living spaces."
        : `Honouring the ${base.tradition.toLowerCase().replace(/_/g, " ")} heritage, this piece serves as a respectful focal point for reflection, intention, and cultural continuity.`,
    placementDirection: direction,
    placementGuide:
      direction === "ANY"
        ? "Place in a clean, well-lit corner of your living room, study desk, or personal quiet space."
        : `Traditionally placed in the ${direction} zone of your ${base.spaces[0] ?? "home"} on a clean, elevated surface.`,
    careGuide:
      "Dust gently with a soft dry cotton cloth. Avoid harsh chemical cleaners, abrasive sponges, or prolonged moisture.",
    dimensions: "Approx. 10 cm × 10 cm × 12 cm",
    weight: "Approx. 420 g",
    variants: [
      {
        id: `${base.id}-std`,
        name: "Standard",
        pricePaise: base.pricePaise,
        compareAtPaise: base.compareAtPaise,
        inStock: base.inStock,
      },
      {
        id: `${base.id}-lg`,
        name: "Large",
        pricePaise: largePrice,
        compareAtPaise: base.compareAtPaise
          ? Math.round(base.compareAtPaise * 1.35)
          : undefined,
        inStock: base.inStock,
      },
    ],
  };

  // Prefer texts written in data/products.json (generated or edited by the business team).
  return {
    ...generated,
    description: authored.description || generated.description,
    meaning: authored.meaning || generated.meaning,
    placementGuide: authored.placementGuide || generated.placementGuide,
    careGuide: authored.careGuide || generated.careGuide,
  };
}

/**
 * Returns related products strictly respecting the non-negotiable tradition rule.
 */
export async function getRelatedProducts(
  product: ProductSummary,
  limit = 4
): Promise<ProductSummary[]> {
  const all = productsData as ProductSummary[];
  return all
    .filter(
      (candidate) =>
        candidate.id !== product.id &&
        isTraditionCompatible(product.tradition, candidate.tradition)
    )
    .slice(0, limit);
}

/**
 * Returns compatible packages that feature or pair naturally with this product.
 */
export async function getPackagesForProduct(
  product: ProductSummary,
  limit = 3
): Promise<PackageSummary[]> {
  const allPackages = packagesData as PackageSummary[];
  return allPackages
    .filter((pkg) => isTraditionCompatible(product.tradition, pkg.tradition))
    .slice(0, limit);
}
