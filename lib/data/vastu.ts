import vastuData from "@/data/vastu.json";
import { getPackages } from "@/lib/data/packages";
import { getProducts, getProductsBySlugs } from "@/lib/data/products";
import type { CompassDirection, PackageSummary, ProductSummary } from "@/lib/types/catalog";

export interface FaqItem {
  q: string;
  a: string;
}

export interface LandingHeroContent {
  eyebrow: string;
  title: string;
  subtitle: string;
  image: string;
  imageAlt: string;
}

export interface ProductTile {
  label: string;
  icon: string;
  href: string;
}

export interface DirectionInfo {
  id: Exclude<CompassDirection, "CENTER" | "ANY">;
  name: string;
  sanskrit: string;
  element: string;
  theme: string;
  tip: string;
  productSlugs: string[];
}

export interface DirectionWithProducts extends DirectionInfo {
  products: ProductSummary[];
}

export interface SpaceInfo {
  slug: string;
  name: string;
  title: string;
  intro: string;
  image: string;
  dos: string[];
  donts: string[];
  packageNumbers: number[];
  faqs: FaqItem[];
}

export interface BaguaArea {
  area: string;
  position: string;
  element: string;
  color: string;
  tone: string;
}

export interface FengShuiElement {
  name: string;
  meaning: string;
  examples: string;
}

interface VastuContent {
  disclaimer: string;
  vastuHero: LandingHeroContent;
  productTiles: ProductTile[];
  directions: DirectionInfo[];
  vastuFeaturedPackageNumbers: number[];
  spaces: SpaceInfo[];
  vastuFaqs: FaqItem[];
  fengShui: {
    hero: LandingHeroContent;
    basicsIntro: string;
    bagua: BaguaArea[];
    elements: FengShuiElement[];
    packageNumbers: number[];
    faqs: FaqItem[];
  };
}

const content = vastuData as VastuContent;

async function packagesByNumbers(numbers: number[]): Promise<PackageSummary[]> {
  const all = await getPackages();
  const byNumber = new Map(all.map((p) => [p.number, p]));
  return numbers
    .map((n) => byNumber.get(n))
    .filter((p): p is PackageSummary => Boolean(p));
}

export async function getVastuLanding() {
  const [directions, packages, fengShuiProducts] = await Promise.all([
    getDirectionsWithProducts(),
    packagesByNumbers(content.vastuFeaturedPackageNumbers),
    getProducts({ category: "feng-shui-decor", sort: "popular", pageSize: 4 }),
  ]);
  return {
    hero: content.vastuHero,
    disclaimer: content.disclaimer,
    productTiles: content.productTiles,
    spaces: content.spaces,
    directions,
    packages,
    fengShuiProducts: fengShuiProducts.data,
    faqs: content.vastuFaqs,
  };
}

export async function getDirectionsWithProducts(): Promise<DirectionWithProducts[]> {
  return Promise.all(
    content.directions.map(async (d) => ({
      ...d,
      products: (await getProductsBySlugs(d.productSlugs)).slice(0, 4),
    }))
  );
}

export async function getAllSpaceSlugs(): Promise<string[]> {
  return content.spaces.map((s) => s.slug);
}

export async function getSpaceBySlug(slug: string): Promise<SpaceInfo | null> {
  return content.spaces.find((s) => s.slug === slug) ?? null;
}

export async function getSpacePackages(space: SpaceInfo): Promise<PackageSummary[]> {
  return packagesByNumbers(space.packageNumbers);
}

export async function getFengShuiLanding() {
  const fs = content.fengShui;
  const [fsProducts, decorProducts, packages] = await Promise.all([
    getProducts({ tradition: "FENG_SHUI", sort: "popular", pageSize: 8 }),
    getProducts({ category: "feng-shui-decor", sort: "popular", pageSize: 8 }),
    packagesByNumbers(fs.packageNumbers),
  ]);
  const seen = new Set<string>();
  const products = [...fsProducts.data, ...decorProducts.data]
    .filter((p) => (seen.has(p.id) ? false : (seen.add(p.id), true)))
    .slice(0, 8);
  return { ...fs, products, packages, disclaimer: content.disclaimer };
}

export function getVastuDisclaimer(): string {
  return content.disclaimer;
}
