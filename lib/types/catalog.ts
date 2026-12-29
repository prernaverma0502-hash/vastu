import type { Tradition } from "@/lib/types/tradition";

export interface ProductImage {
  url: string;
  alt: string;
}

export interface ProductVariant {
  id: string;
  name: string;
  pricePaise: number;
  compareAtPaise?: number;
  inStock: boolean;
}

export type CompassDirection =
  | "N"
  | "NE"
  | "E"
  | "SE"
  | "S"
  | "SW"
  | "W"
  | "NW"
  | "CENTER"
  | "ANY";

export interface ProductSummary {
  id: string;
  slug: string;
  name: string;
  tradition: Tradition;
  category: string;
  categorySlug: string;
  goals: string[];
  spaces: string[];
  material: string;
  tabGroup: "vastu" | "crystals" | "spiritual" | "new";
  pricePaise: number;
  compareAtPaise?: number;
  rating: number;
  reviewCount: number;
  images: ProductImage[];
  badges?: string[];
  shortDesc: string;
  inStock: boolean;
  isBestseller?: boolean;
  createdAt: string;
}

export interface ProductBenefit {
  title: string;
  description: string;
}

export interface ProductHowToStep {
  step: number;
  title: string;
  description: string;
}

export interface ProductFaq {
  question: string;
  answer: string;
}

export interface ProductTrustBadge {
  label: string;
  sublabel?: string;
}

export interface ProductDetail extends ProductSummary {
  description: string;
  meaning: string;
  placementDirection: CompassDirection;
  placementGuide: string;
  careGuide: string;
  careInstructions: string[];
  dimensions: string;
  weight: string;
  variants: ProductVariant[];
  benefits: ProductBenefit[];
  whoShouldUse: string[];
  howToUseSteps: ProductHowToStep[];
  specifications: Record<string, string>;
  authenticityNote: string;
  faqs: ProductFaq[];
  trustBadges: ProductTrustBadge[];
}

export interface CategoryInfo {
  slug: string;
  name: string;
  description: string;
}

export interface GoalInfo {
  slug: string;
  name: string;
  description: string;
}

export interface PackageCollectionInfo {
  slug: string;
  name: string;
  tabLabel: string;
  description: string;
}

export interface PackageSummary {
  id: string;
  number: number;
  slug: string;
  name: string;
  collection: string;
  collectionSlug: string;
  tradition: Tradition;
  goals: string[];
  boxTypes: Array<"STANDARD" | "PREMIUM" | "LUXURY">;
  itemCount: number;
  pricePaise: number;
  compareAtPaise: number;
  image: ProductImage;
  shortDesc: string;
  isBestseller?: boolean;
}

export interface PackageLineProduct {
  productId: string;
  slug: string;
  name: string;
  tradition: Tradition;
  qty: number;
  pricePaise: number;
  meaning: string;
  image: string;
  alternativeGroup?: string;
}

export interface PackageAlternativeGroup {
  groupId: string;
  label: string;
  options: PackageLineProduct[];
}

export interface PackageDetail extends PackageSummary {
  gallery: ProductImage[];
  worthPaise: number;
  savingsPaise: number;
  items: PackageLineProduct[];
  alternativeGroups: PackageAlternativeGroup[];
  howToUse: string;
  placementDirection: CompassDirection;
  placementSummary: string;
}

export interface TraditionTileData {
  tradition: Tradition;
  slug: string;
  name: string;
  symbol: string;
  accentBg: string;
  accentBorder: string;
  accentText: string;
  tagline: string;
}

export interface ReviewItem {
  id: string;
  author: string;
  location: string;
  rating: number;
  title: string;
  body: string;
  itemName: string;
}

export interface ArticleSummary {
  id: string;
  slug: string;
  title: string;
  category: string;
  readTime: string;
  excerpt: string;
  image: ProductImage;
}
