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
  ProductBenefit,
  ProductDetail,
  ProductFaq,
  ProductHowToStep,
  ProductSummary,
  ProductTrustBadge,
  ProductVariant,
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

const GOAL_BENEFIT_MAP: Record<string, ProductBenefit> = {
  "home-harmony": {
    title: "Promotes Calm Home Harmony",
    description:
      "Traditionally chosen to bring a sense of visual order, warmth, and serene energy to shared living spaces.",
  },
  wealth: {
    title: "Supports Abundance & Prosperity Mindset",
    description:
      "Serves as an intentional daily reminder of steady financial discipline, gratitude, and growth.",
  },
  business: {
    title: "Ideal for Shops, Desks & Workspaces",
    description:
      "Compact, dignified proportions suited for office desks, reception consoles, and commercial counters.",
  },
  career: {
    title: "Encourages Career Stability & Momentum",
    description:
      "Helps anchor a tidy, focused work zone that supports clarity and consistent progress.",
  },
  peace: {
    title: "Creates a Grounded, Peaceful Corner",
    description:
      "Pairs effortlessly with daily mindfulness, breathing breaks, and uncluttered interior styling.",
  },
  "student-focus": {
    title: "Supports Study & Concentration",
    description:
      "Designed to sit neatly on study tables without visual clutter, encouraging calm concentration.",
  },
  love: {
    title: "Nurtures Warmth & Family Togetherness",
    description:
      "A thoughtful centerpiece or gift that celebrates harmony, affection, and mindful living.",
  },
  "spiritual-growth": {
    title: "Respectful Daily Reflection Anchor",
    description:
      "Crafted to honour its cultural tradition cleanly and respectfully in your personal prayer or quiet space.",
  },
};

const SPACE_AUDIENCE_MAP: Record<string, string> = {
  home: "Homeowners & families looking to uplift everyday living spaces",
  "living-room": "Families wanting a serene, welcoming living room accent",
  entrance: "Households seeking a mindful main-entrance or foyer focal point",
  office: "Professionals & business owners organizing an office cabin or desk",
  study: "Students & remote workers building a focused study corner",
  bedroom: "Individuals creating a restful, clutter-free personal sanctuary",
  "prayer-room": "Devotees curating a clean, respectful personal altar",
  shop: "Retailers & entrepreneurs enhancing shop counters and workspaces",
};

function buildDefaultTrustBadges(base: ProductSummary): ProductTrustBadge[] {
  const firstBadge: ProductTrustBadge =
    base.tradition === "VASTU"
      ? { label: "Vastu-Aligned", sublabel: "Traditional guidance" }
      : base.tradition === "UNIVERSAL"
        ? { label: "Tradition-Safe", sublabel: "Universally welcomed" }
        : { label: "Culturally Authentic", sublabel: "Respectful craft" };

  return [
    firstBadge,
    { label: `Authentic ${base.material}`, sublabel: "Quality inspected" },
    { label: "7-Day Returns", sublabel: "Hassle-free exchange" },
    { label: "COD & Secure Pay", sublabel: "Fast 24–48h dispatch" },
  ];
}

function buildDefaultBenefits(base: ProductSummary): ProductBenefit[] {
  const fromGoals = base.goals
    .map((g) => GOAL_BENEFIT_MAP[g])
    .filter((b): b is ProductBenefit => Boolean(b));

  const defaults: ProductBenefit[] = [
    ...fromGoals,
    {
      title: `Hand-Selected ${base.material} Craftsmanship`,
      description: `Finished in durable ${base.material.toLowerCase()} for clean detailing and lasting presence across ${base.spaces
        .map((s) => s.replace(/-/g, " "))
        .join(", ")} settings.`,
    },
    {
      title: "Ready to Place or Gift",
      description:
        "Arrives in protective, plastic-free packaging with a clear placement and care note for effortless setup.",
    },
  ];

  return defaults.slice(0, 4);
}

function buildDefaultWhoShouldUse(base: ProductSummary): string[] {
  const mapped = base.spaces
    .map((s) => SPACE_AUDIENCE_MAP[s])
    .filter((v): v is string => Boolean(v));

  if (mapped.length < 3) {
    mapped.push(
      "Anyone looking for a thoughtful housewarming, festive, or milestone gift",
      "People who prefer clean, non-structural harmony accents for modern interiors"
    );
  }
  return Array.from(new Set(mapped)).slice(0, 4);
}

function buildDefaultHowToUseSteps(
  base: ProductSummary,
  direction: CompassDirection
): ProductHowToStep[] {
  const primarySpace = (base.spaces[0] ?? "home").replace(/-/g, " ");
  const zoneLabel =
    direction === "ANY"
      ? `a clean, well-lit corner of your ${primarySpace}`
      : `the ${direction} zone of your ${primarySpace} on a clean, elevated surface`;

  return [
    {
      step: 1,
      title: "Unbox & Wipe Gently",
      description: `Remove your ${base.name} from its protective packaging and wipe lightly with a clean, soft dry cloth.`,
    },
    {
      step: 2,
      title: "Place in the Recommended Zone",
      description: `Position it neatly in ${zoneLabel}, keeping the surrounding surface tidy and uncluttered.`,
    },
    {
      step: 3,
      title: "Set a Calm Intention",
      description:
        "Morning hours after a fresh start are traditionally preferred — take a quiet minute to set a positive intention for your space.",
    },
    {
      step: 4,
      title: "Keep Clean & Dust-Free",
      description:
        "Dust gently once a week and avoid harsh chemical cleaners so the natural finish stays bright.",
    },
  ];
}

function buildDefaultFaqs(
  base: ProductSummary,
  direction: CompassDirection
): ProductFaq[] {
  const directionText =
    direction === "ANY"
      ? "any clean, well-lit corner of your living room, study desk, or quiet space"
      : `the ${direction} zone on a clean, elevated surface`;

  return [
    {
      question: `Where is the best place to keep the ${base.name}?`,
      answer: `It is traditionally placed in ${directionText}. Always keep the surrounding area clean and uncluttered.`,
    },
    {
      question: "How should I clean and maintain this item?",
      answer: `Wipe gently with a soft dry cotton cloth. Avoid abrasive scrubbers, harsh chemical sprays, or prolonged moisture to protect the ${base.material.toLowerCase()} finish.`,
    },
    {
      question: "Is it suitable for gifting?",
      answer:
        "Yes — every item is quality-checked and packed in protective, presentation-ready packaging along with a placement & care guide.",
    },
    {
      question: "What are the delivery timelines and return policy?",
      answer:
        "Orders dispatch within 24–48 business hours with free India shipping above ₹1,499 and COD support. Unused items can be returned or exchanged within 7 days of delivery.",
    },
  ];
}

export async function getProductBySlug(slug: string): Promise<ProductDetail | null> {
  const all = productsData as ProductSummary[];
  const base = all.find((p) => p.slug === slug);
  if (!base) return null;

  const authored = base as ProductSummary &
    Partial<
      Pick<
        ProductDetail,
        | "description"
        | "meaning"
        | "placementDirection"
        | "placementGuide"
        | "careGuide"
        | "careInstructions"
        | "dimensions"
        | "weight"
        | "variants"
        | "benefits"
        | "whoShouldUse"
        | "howToUseSteps"
        | "specifications"
        | "authenticityNote"
        | "faqs"
        | "trustBadges"
      >
    >;
  const direction = authored.placementDirection ?? inferDirection(base);
  const largePrice = Math.round(base.pricePaise * 1.35);
  const defaultDimensions = authored.dimensions || "Approx. 10 cm × 10 cm × 12 cm";
  const defaultWeight = authored.weight || "Approx. 420 g";
  const defaultCareGuide =
    authored.careGuide ||
    "Dust gently with a soft dry cotton cloth. Avoid harsh chemical cleaners, abrasive sponges, or prolonged moisture.";

  const defaultVariants: ProductVariant[] = [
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
  ];

  const defaultSpecs: Record<string, string> = {
    Material: base.material,
    Dimensions: defaultDimensions,
    Weight: defaultWeight,
    "Recommended Zone":
      direction === "ANY" ? "Flexible / Any Clean Space" : `${direction} Zone`,
    Category: base.category,
    Origin: "Handcrafted & Quality-Checked in India",
  };

  const generated: ProductDetail = {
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
        : `Traditionally placed in the ${direction} zone of your ${(base.spaces[0] ?? "home").replace(/-/g, " ")} on a clean, elevated surface.`,
    careGuide: defaultCareGuide,
    careInstructions: [
      "Dust gently once a week with a soft, dry cotton or microfiber cloth.",
      "Avoid harsh chemical cleaners, abrasive sponges, or prolonged moisture.",
      "Keep on a clean, stable, and uncluttered surface away from direct dampness.",
    ],
    dimensions: defaultDimensions,
    weight: defaultWeight,
    variants: defaultVariants,
    benefits: buildDefaultBenefits(base),
    whoShouldUse: buildDefaultWhoShouldUse(base),
    howToUseSteps: buildDefaultHowToUseSteps(base, direction),
    specifications: defaultSpecs,
    authenticityNote: `Every ${base.name} is individually inspected for ${base.material.toLowerCase()} quality, clean artisan finishing, and secure plastic-free packaging before dispatch.`,
    faqs: buildDefaultFaqs(base, direction),
    trustBadges: buildDefaultTrustBadges(base),
  };

  // Prefer texts and structured arrays written in data/products.json.
  return {
    ...generated,
    description: authored.description || generated.description,
    meaning: authored.meaning || generated.meaning,
    placementGuide: authored.placementGuide || generated.placementGuide,
    careGuide: authored.careGuide || generated.careGuide,
    careInstructions:
      authored.careInstructions && authored.careInstructions.length > 0
        ? authored.careInstructions
        : generated.careInstructions,
    variants:
      authored.variants && authored.variants.length > 0
        ? authored.variants
        : generated.variants,
    benefits:
      authored.benefits && authored.benefits.length > 0
        ? authored.benefits
        : generated.benefits,
    whoShouldUse:
      authored.whoShouldUse && authored.whoShouldUse.length > 0
        ? authored.whoShouldUse
        : generated.whoShouldUse,
    howToUseSteps:
      authored.howToUseSteps && authored.howToUseSteps.length > 0
        ? authored.howToUseSteps
        : generated.howToUseSteps,
    specifications:
      authored.specifications && Object.keys(authored.specifications).length > 0
        ? authored.specifications
        : generated.specifications,
    authenticityNote: authored.authenticityNote || generated.authenticityNote,
    faqs:
      authored.faqs && authored.faqs.length > 0 ? authored.faqs : generated.faqs,
    trustBadges:
      authored.trustBadges && authored.trustBadges.length > 0
        ? authored.trustBadges
        : generated.trustBadges,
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
