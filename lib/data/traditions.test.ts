import { describe, expect, it } from "vitest";
import {
  getTraditionBySlug,
  getTraditionPackages,
  getTraditionProducts,
  getTraditions,
  getUniversalWellnessProducts,
} from "./traditions";
import { isTraditionCompatible, validateItemSet } from "@/lib/rules/tradition";

describe("traditions data layer & strict isolation", () => {
  it("loads all 9 traditions", async () => {
    const all = await getTraditions();
    expect(all).toHaveLength(9);
  });

  it("never mixes another sacred tradition into any tradition page's products or packages", async () => {
    const all = await getTraditions();
    for (const t of all) {
      const [products, packages] = await Promise.all([
        getTraditionProducts(t.tradition),
        getTraditionPackages(t.tradition),
      ]);

      expect(validateItemSet([t.tradition, ...products]).valid).toBe(true);
      expect(validateItemSet([t.tradition, ...packages]).valid).toBe(true);

      for (const p of products) {
        expect(p.tradition).not.toBe("UNIVERSAL");
        expect(isTraditionCompatible(t.tradition, p.tradition)).toBe(true);
      }
      for (const pkg of packages) {
        expect(pkg.tradition).not.toBe("UNIVERSAL");
        expect(isTraditionCompatible(t.tradition, pkg.tradition)).toBe(true);
      }
    }
  });

  it("returns null for unknown tradition slugs", async () => {
    expect(await getTraditionBySlug("unknown-belief")).toBeNull();
  });

  it("returns only UNIVERSAL products for the Universal Wellness strip", async () => {
    const items = await getUniversalWellnessProducts(4);
    expect(items.length).toBeGreaterThan(0);
    expect(items.every((p) => p.tradition === "UNIVERSAL")).toBe(true);
  });
});
