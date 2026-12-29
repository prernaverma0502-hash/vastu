import { describe, expect, it } from "vitest";
import {
  getPackageBySlug,
  getPackageCollections,
  getPackages,
  validateAllPackagesTraditions,
} from "./packages";

describe("packages data layer", () => {
  it("loads all 10 package collections", async () => {
    const collections = await getPackageCollections();
    expect(collections).toHaveLength(10);
  });

  it("ensures every package passes validateItemSet", async () => {
    const checks = await validateAllPackagesTraditions();
    expect(checks.length).toBeGreaterThanOrEqual(10);
    for (const check of checks) {
      expect(check.result.valid).toBe(true);
    }
  });

  it("filters packages by collection, goal, and boxType", async () => {
    const all = await getPackages();
    expect(all.length).toBeGreaterThanOrEqual(10);

    const vastu = await getPackages({ collection: "vastu-home-harmony" });
    expect(vastu.every((p) => p.collectionSlug === "vastu-home-harmony")).toBe(true);

    const luxury = await getPackages({ boxType: "LUXURY" });
    expect(luxury.every((p) => p.boxTypes.includes("LUXURY"))).toBe(true);
  });

  it("resolves package detail with worth, savings, and alternatives", async () => {
    const detail = await getPackageBySlug("home-shanti-package");
    expect(detail).not.toBeNull();
    expect(detail!.items.length).toBeGreaterThanOrEqual(5);
    expect(detail!.worthPaise).toBeGreaterThan(detail!.pricePaise);
    expect(detail!.alternativeGroups.length).toBeGreaterThan(0);
  });
});
