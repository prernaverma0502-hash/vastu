import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import productsData from "@/data/products.json";
import packagesData from "@/data/packages.json";
import articlesData from "@/data/articles.json";
import kitRulesData from "@/data/kitRules.json";
import categoriesData from "@/data/categories.json";
import collectionsData from "@/data/package-collections.json";
import { validateItemSet } from "@/lib/rules/tradition";
import { TRADITIONS, type Tradition } from "@/lib/types/tradition";

interface RawProduct {
  id: string;
  slug: string;
  tradition: Tradition;
  categorySlug: string;
  pricePaise: number;
  compareAtPaise?: number;
  goals: string[];
  spaces: string[];
  images: { url: string }[];
}
interface RawPackage {
  id: string;
  number: number;
  slug: string;
  tradition: Tradition;
  collectionSlug: string;
  pricePaise: number;
  compareAtPaise: number;
  productIds: string[];
  image: { url: string };
  alternativeGroup?: { optionProductIds: string[] };
}

const products = productsData as RawProduct[];
const packages = packagesData as RawPackage[];
const byId = new Map(products.map((p) => [p.id, p]));

describe("catalogue data integrity", () => {
  // The storefront is trimmed to one product per photo (scripts/trim-unique-images.mjs).
  it("has a catalogue with every category represented", () => {
    expect(products.length).toBeGreaterThanOrEqual(50);
    expect(packages.length).toBeGreaterThanOrEqual(10);
    expect(new Set(products.map((p) => p.categorySlug)).size).toBe(categoriesData.length);
    expect(articlesData.length).toBeGreaterThanOrEqual(12);
  });

  it("never shows the same photo on two products or two packages, and every file exists in public/", () => {
    const productPhotos = products.map((p) => p.images[0]?.url);
    const packagePhotos = packages.map((p) => p.image.url);
    expect(new Set(productPhotos).size).toBe(products.length);
    expect(new Set(packagePhotos).size).toBe(packages.length);
    for (const p of products) {
      expect(p.images.length, p.slug).toBe(1);
      const rel = p.images[0]!.url.replace(/^\//, "");
      expect(fs.existsSync(path.join(process.cwd(), "public", rel)), rel).toBe(true);
    }
    for (const pkg of packages) {
      const rel = pkg.image.url.replace(/^\//, "");
      expect(fs.existsSync(path.join(process.cwd(), "public", rel)), rel).toBe(true);
    }
  });

  it("has unique ids and slugs", () => {
    for (const list of [products, packages]) {
      expect(new Set(list.map((x) => x.id)).size).toBe(list.length);
      expect(new Set(list.map((x) => x.slug)).size).toBe(list.length);
    }
  });

  it("uses only known traditions, categories and collections", () => {
    const categories = new Set(categoriesData.map((c) => c.slug));
    const collections = new Set(collectionsData.map((c) => c.slug));
    for (const p of products) {
      expect(TRADITIONS).toContain(p.tradition);
      expect(categories.has(p.categorySlug)).toBe(true);
      expect(p.goals.length).toBeGreaterThan(0);
      expect(p.spaces.length).toBeGreaterThan(0);
    }
    for (const pkg of packages) expect(collections.has(pkg.collectionSlug)).toBe(true);
  });

  it("stores money as positive integer paise", () => {
    for (const p of products) {
      expect(Number.isInteger(p.pricePaise)).toBe(true);
      expect(p.pricePaise).toBeGreaterThan(0);
      if (p.compareAtPaise !== undefined) expect(p.compareAtPaise).toBeGreaterThanOrEqual(p.pricePaise);
    }
  });

  it("links every package item to a real product, with at least 3 items", () => {
    for (const pkg of packages) {
      expect(pkg.productIds.length, pkg.slug).toBeGreaterThanOrEqual(3);
      for (const id of [...pkg.productIds, ...(pkg.alternativeGroup?.optionProductIds ?? [])])
        expect(byId.has(id), `${pkg.slug} -> ${id}`).toBe(true);
    }
  });

  it("never mixes sacred traditions in a package (default items + every option)", () => {
    for (const pkg of packages) {
      const base = [pkg.tradition, ...pkg.productIds.map((id) => byId.get(id)!.tradition)];
      expect(validateItemSet(base).valid, pkg.slug).toBe(true);
      for (const optionId of pkg.alternativeGroup?.optionProductIds ?? []) {
        expect(validateItemSet([...base, byId.get(optionId)!.tradition]).valid, `${pkg.slug} + ${optionId}`).toBe(true);
      }
    }
  });

  it("prices every package below the value of its items", () => {
    for (const pkg of packages) expect(pkg.pricePaise).toBeLessThanOrEqual(pkg.compareAtPaise);
  });

  it("only references existing products in kit rules and articles", () => {
    for (const rule of kitRulesData) expect(byId.has(rule.productId), rule.id).toBe(true);
    const slugs = new Set(products.map((p) => p.slug));
    for (const a of articlesData)
      for (const s of a.relatedProductSlugs) expect(slugs.has(s), `${a.slug} -> ${s}`).toBe(true);
  });
});
