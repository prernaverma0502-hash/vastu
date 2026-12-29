import productsData from "@/data/products.json";
import collectionsData from "@/data/package-collections.json";
import type { PackageCollectionInfo, ProductSummary } from "@/lib/types/catalog";
import type { Tradition } from "@/lib/types/tradition";
import type { PackageComponentRef } from "@/lib/stores/inventory-store";
import type { ManagedPackage, PackageBadgeType } from "@/lib/stores/packages-store";

interface SamplePackageSpec {
  id: string;
  number: number;
  slug: string;
  name: string;
  description: string;
  collectionSlug: string;
  tradition: Tradition;
  goals: string[];
  items: PackageComponentRef[];
  discountTargetPct: number;
  imageUrl: string;
  badge: PackageBadgeType;
  isFeatured: boolean;
}

const SAMPLE_SPECS: SamplePackageSpec[] = [
  {
    id: "pkg-demo-1",
    number: 101,
    slug: "home-vastu-harmony-kit",
    name: "Home Shanti Package",
    description:
      "Balanced Vastu essentials featuring a Pure Copper Pyramid, Engraved Brass Tortoise with Plate, Crystal Ball, and Home Harmony Guide for peaceful living spaces.",
    collectionSlug: "vastu-home-harmony",
    tradition: "VASTU",
    goals: ["home-harmony", "peace"],
    items: [
      { productId: "prod-1", qty: 1 },
      { productId: "prod-3", qty: 1 },
      { productId: "prod-22", qty: 1 },
      { productId: "prod-24", qty: 1 },
    ],
    discountTargetPct: 20,
    imageUrl: "/images/packages/posters/home-shanti-package.webp",
    badge: "BESTSELLER",
    isFeatured: true,
  },
  {
    id: "pkg-demo-2",
    number: 102,
    slug: "wealth-and-prosperity-kit",
    name: "Wealth & Prosperity Package",
    description:
      "Abundance-focused combination of Brass Wealth Bowl, Citrine Bracelet, Chinese Lucky Coins, and Pure Copper Vastu Pyramid to invite steady financial flow.",
    collectionSlug: "wealth-prosperity",
    tradition: "UNIVERSAL",
    goals: ["wealth", "business"],
    items: [
      { productId: "prod-118", qty: 1 },
      { productId: "prod-160", qty: 1 },
      { productId: "prod-161", qty: 2 },
      { productId: "prod-1", qty: 1 },
    ],
    discountTargetPct: 22,
    imageUrl: "/images/packages/posters/wealth-prosperity-package.webp",
    badge: "POPULAR",
    isFeatured: true,
  },
  {
    id: "pkg-demo-3",
    number: 103,
    slug: "office-energy-kit",
    name: "Business Growth Package",
    description:
      "Grounded workspace bundle with Engraved Brass Tortoise, Cash Counter Organizer, Shop Placement Guide, and Lucky Bamboo for clarity and daily momentum.",
    collectionSlug: "office-business",
    tradition: "VASTU",
    goals: ["business", "career"],
    items: [
      { productId: "prod-3", qty: 1 },
      { productId: "prod-121", qty: 1 },
      { productId: "prod-122", qty: 1 },
      { productId: "prod-98", qty: 1 },
    ],
    discountTargetPct: 18,
    imageUrl: "/images/packages/posters/business-growth-package.webp",
    badge: "POPULAR",
    isFeatured: false,
  },
  {
    id: "pkg-demo-4",
    number: 104,
    slug: "protection-and-positivity-kit",
    name: "Protection Package",
    description:
      "Uplifting protective set pairing Natural Amethyst Cluster, 30-Day Positive Living Affirmation Deck, Brass Tea-Light Diyas, and Fire Element Candle.",
    collectionSlug: "wellness-calm",
    tradition: "UNIVERSAL",
    goals: ["peace", "home-harmony"],
    items: [
      { productId: "prod-5", qty: 1 },
      { productId: "prod-17", qty: 1 },
      { productId: "prod-18", qty: 2 },
      { productId: "prod-76", qty: 1 },
    ],
    discountTargetPct: 20,
    imageUrl: "/images/packages/posters/protection-package.webp",
    badge: "NEW_ARRIVAL",
    isFeatured: false,
  },
  {
    id: "pkg-demo-5",
    number: 105,
    slug: "peace-and-meditation-kit",
    name: "Education Success Package",
    description:
      "Focus and study sanctuary set combining Meditation Mat, Bodhi Seed Mala, Prayer Wheel, and Tibetan Prayer Flags for clarity and calm concentration.",
    collectionSlug: "buddhist-mindfulness",
    tradition: "BUDDHIST",
    goals: ["student-focus", "peace", "spiritual-growth"],
    items: [
      { productId: "prod-240", qty: 1 },
      { productId: "prod-300", qty: 1 },
      { productId: "prod-302", qty: 1 },
      { productId: "prod-303", qty: 1 },
    ],
    discountTargetPct: 20,
    imageUrl: "/images/packages/posters/education-success-package.webp",
    badge: "POPULAR",
    isFeatured: false,
  },
  {
    id: "pkg-demo-6",
    number: 106,
    slug: "spiritual-starter-kit",
    name: "Grah Shanti Package",
    description:
      "Respectful Hindu home altar starter featuring Om Wall Hanging, Shri Yantra, Kumkum Container, Puja Guide, and Brass Tea-Light Diyas.",
    collectionSlug: "hindu-sacred",
    tradition: "HINDU",
    goals: ["spiritual-growth", "home-harmony"],
    items: [
      { productId: "prod-23", qty: 1 },
      { productId: "prod-189", qty: 1 },
      { productId: "prod-191", qty: 1 },
      { productId: "prod-192", qty: 1 },
      { productId: "prod-18", qty: 2 },
    ],
    discountTargetPct: 21,
    imageUrl: "/images/packages/posters/grah-shanti-package.webp",
    badge: "BESTSELLER",
    isFeatured: true,
  },
  {
    id: "pkg-demo-7",
    number: 107,
    slug: "health-and-wellness-kit",
    name: "Health & Wellness Package",
    description:
      "Mindful daily routine kit combining the Linen-Bound Gratitude Journal, Natural Amethyst Cluster, Affirmation Deck, and Meditation Mat.",
    collectionSlug: "wellness-calm",
    tradition: "UNIVERSAL",
    goals: ["peace", "student-focus"],
    items: [
      { productId: "prod-14", qty: 1 },
      { productId: "prod-5", qty: 1 },
      { productId: "prod-17", qty: 1 },
      { productId: "prod-240", qty: 1 },
    ],
    discountTargetPct: 19,
    imageUrl: "/images/packages/posters/health-wellness-package.webp",
    badge: "NEW_ARRIVAL",
    isFeatured: false,
  },
  {
    id: "pkg-demo-8",
    number: 108,
    slug: "relationship-harmony-kit",
    name: "Family Harmony Package",
    description:
      "Warmth and togetherness gift set with Polished Rose Quartz Sphere, Brass Tree of Life Wall Art, Brass Diyas, and Positive Living Affirmation Deck.",
    collectionSlug: "relationships-family",
    tradition: "UNIVERSAL",
    goals: ["love", "home-harmony"],
    items: [
      { productId: "prod-7", qty: 1 },
      { productId: "prod-15", qty: 1 },
      { productId: "prod-18", qty: 2 },
      { productId: "prod-17", qty: 1 },
    ],
    discountTargetPct: 25,
    imageUrl: "/images/packages/posters/family-harmony-package.webp",
    badge: "LIMITED_OFFER",
    isFeatured: false,
  },
  {
    id: "pkg-demo-9",
    number: 109,
    slug: "premium-vastu-combo",
    name: "Construction House Package",
    description:
      "Comprehensive foundation & whole-home Vastu remedy box with Five-Element Decor Set, Two Pure Copper Pyramids, Brass Tortoise, Crystal Ball, and Home Harmony Guide.",
    collectionSlug: "vastu-home-harmony",
    tradition: "VASTU",
    goals: ["home-harmony", "wealth", "business"],
    items: [
      { productId: "prod-28", qty: 1 },
      { productId: "prod-1", qty: 2 },
      { productId: "prod-3", qty: 1 },
      { productId: "prod-22", qty: 1 },
      { productId: "prod-24", qty: 1 },
    ],
    discountTargetPct: 23,
    imageUrl: "/images/packages/posters/construction-house-package.webp",
    badge: "BESTSELLER",
    isFeatured: true,
  },
  {
    id: "pkg-demo-10",
    number: 110,
    slug: "complete-spiritual-gift-box",
    name: "Complete Vastu Package",
    description:
      "Signature luxury presentation chest uniting Brass Tree of Life Wall Art, Gratitude Journal, Rose Quartz Sphere, Brass Diyas, and Affirmation Deck.",
    collectionSlug: "christian-jewish-global",
    tradition: "GLOBAL_CULTURAL",
    goals: ["home-harmony", "love", "spiritual-growth"],
    items: [
      { productId: "prod-15", qty: 1 },
      { productId: "prod-14", qty: 1 },
      { productId: "prod-7", qty: 1 },
      { productId: "prod-18", qty: 2 },
      { productId: "prod-17", qty: 1 },
    ],
    discountTargetPct: 24,
    imageUrl: "/images/packages/posters/complete-vastu-package.webp",
    badge: "LIMITED_OFFER",
    isFeatured: true,
  },
  {
    id: "pkg-demo-11",
    number: 111,
    slug: "rose-quartz-love-harmony-set",
    name: "Rose Quartz Love & Harmony Set",
    description:
      "Heart-centered gift bundle featuring Polished Rose Quartz Sphere, Brass Tree of Life Wall Art, and Brass Tea-Light Diyas for warmth and togetherness.",
    collectionSlug: "relationships-family",
    tradition: "UNIVERSAL",
    goals: ["love", "peace"],
    items: [
      { productId: "prod-7", qty: 1 },
      { productId: "prod-15", qty: 1 },
      { productId: "prod-18", qty: 2 },
    ],
    discountTargetPct: 22,
    imageUrl: "/images/packages/posters/family-harmony-package.webp",
    badge: "POPULAR",
    isFeatured: false,
  },
  {
    id: "pkg-demo-12",
    number: 112,
    slug: "study-focus-desk-package",
    name: "Study & Focus Desk Package",
    description:
      "Clean study-desk combination with Crystal Ball, Linen-Bound Gratitude Journal, Natural Amethyst Cluster, and Positive Living Affirmation Deck.",
    collectionSlug: "wellness-calm",
    tradition: "UNIVERSAL",
    goals: ["student-focus", "career"],
    items: [
      { productId: "prod-22", qty: 1 },
      { productId: "prod-14", qty: 1 },
      { productId: "prod-5", qty: 1 },
      { productId: "prod-17", qty: 1 },
    ],
    discountTargetPct: 20,
    imageUrl: "/images/packages/posters/education-success-package.webp",
    badge: "NEW_ARRIVAL",
    isFeatured: false,
  },
];

/**
 * Builds 10 deterministic demo sample packages using actual products and prices
 * from data/products.json without creating any duplicate products.
 */
export function buildDemoSamplePackages(): ManagedPackage[] {
  const products = productsData as ProductSummary[];
  const collections = collectionsData as PackageCollectionInfo[];
  const productById = new Map(products.map((p) => [p.id, p]));
  const collectionBySlug = new Map(collections.map((c) => [c.slug, c]));
  const now = new Date().toISOString();

  return SAMPLE_SPECS.map((spec) => {
    const validItems = spec.items.filter((i) => productById.has(i.productId));
    const regularPricePaise = validItems.reduce((sum, item) => {
      const p = productById.get(item.productId)!;
      return sum + p.pricePaise * item.qty;
    }, 0);

    // Round selling price to nearest ₹100 minus ₹1 (e.g., ₹2,999) for clean eCommerce pricing
    const rawDiscounted = regularPricePaise * (1 - spec.discountTargetPct / 100);
    const sellingPricePaise = Math.max(
      9900,
      Math.round(rawDiscounted / 10000) * 10000 - 100
    );

    const itemCount = validItems.reduce((sum, i) => sum + i.qty, 0);
    const col = collectionBySlug.get(spec.collectionSlug) ?? collections[0]!;

    const componentImages = validItems
      .map((i) => productById.get(i.productId)?.images[0])
      .filter((img): img is NonNullable<typeof img> => Boolean(img))
      .slice(0, 3);

    return {
      id: spec.id,
      number: spec.number,
      slug: spec.slug,
      name: spec.name,
      description: spec.description,
      shortDesc: spec.description,
      collection: col.name,
      collectionSlug: col.slug,
      tradition: spec.tradition,
      goals: spec.goals,
      boxTypes: ["STANDARD", "PREMIUM", "LUXURY"],
      itemCount,
      pricePaise: sellingPricePaise,
      compareAtPaise: regularPricePaise,
      image: {
        url: spec.imageUrl,
        alt: `${spec.name} curated harmony package`,
      },
      images: [
        { url: spec.imageUrl, alt: `${spec.name} curated harmony package` },
        ...componentImages,
      ],
      items: validItems,
      sku: `SH-DEMO-${String(spec.number).padStart(3, "0")}`,
      stockLimit: null,
      isFeatured: spec.isFeatured,
      badge: spec.badge,
      isBestseller: spec.badge === "BESTSELLER",
      status: "PUBLISHED",
      isActive: true,
      isDemoSample: true,
      createdAt: now,
      updatedAt: now,
    };
  });
}
