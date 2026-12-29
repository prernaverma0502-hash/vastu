import { describe, expect, it } from "vitest";
import vastuData from "@/data/vastu.json";
import productsData from "@/data/products.json";
import packagesData from "@/data/packages.json";
import navigationData from "@/data/navigation.json";
import {
  getAllSpaceSlugs,
  getDirectionsWithProducts,
  getFengShuiLanding,
  getSpaceBySlug,
  getSpacePackages,
} from "./vastu";

const productSlugs = new Set(productsData.map((p) => p.slug));
const packageNumbers = new Set(packagesData.map((p) => p.number));

describe("vastu content", () => {
  it("has 8 directions, each with 3-4 existing products", async () => {
    const dirs = await getDirectionsWithProducts();
    expect(dirs.map((d) => d.id)).toEqual(["N", "NE", "E", "SE", "S", "SW", "W", "NW"]);
    for (const d of vastuData.directions) {
      for (const s of d.productSlugs) expect(productSlugs.has(s), `${d.id} -> ${s}`).toBe(true);
    }
    for (const d of dirs) expect(d.products.length).toBeGreaterThanOrEqual(3);
  });

  it("has every space with 6 do's, 6 don'ts, FAQs and existing packages", async () => {
    for (const slug of await getAllSpaceSlugs()) {
      const space = (await getSpaceBySlug(slug))!;
      expect(space.dos).toHaveLength(6);
      expect(space.donts).toHaveLength(6);
      expect(space.faqs.length).toBeGreaterThan(0);
      for (const n of space.packageNumbers) expect(packageNumbers.has(n), `${slug} -> #${n}`).toBe(true);
      expect((await getSpacePackages(space)).length).toBe(space.packageNumbers.length);
    }
  });

  it("has a page for every /vastu/<space> link in the main menu", async () => {
    const slugs = new Set(await getAllSpaceSlugs());
    const links = JSON.stringify(navigationData).match(/"\/vastu\/[a-z-]+"/g) ?? [];
    for (const l of links) expect(slugs.has(l.slice(8, -1)), l).toBe(true);
  });

  it("references only existing packages and returns products for Feng Shui", async () => {
    for (const n of [...vastuData.vastuFeaturedPackageNumbers, ...vastuData.fengShui.packageNumbers])
      expect(packageNumbers.has(n), `#${n}`).toBe(true);
    const fs = await getFengShuiLanding();
    expect(fs.bagua).toHaveLength(9);
    expect(fs.elements).toHaveLength(5);
    expect(fs.products.length).toBeGreaterThan(0);
  });
});
