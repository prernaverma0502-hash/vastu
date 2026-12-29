import { describe, expect, it } from "vitest";
import { getCategories, getGoals, getProducts } from "./products";

describe("getProducts", () => {
  it("returns paginated products with facets", async () => {
    const res = await getProducts({ page: 1, pageSize: 8 });
    expect(res.data).toHaveLength(8);
    expect(res.meta.total).toBeGreaterThanOrEqual(16);
    expect(res.facets.materials.length).toBeGreaterThan(0);
  });

  it("filters by tradition, category, and inStock", async () => {
    const res = await getProducts({ tradition: "UNIVERSAL", inStock: true });
    expect(res.data.length).toBeGreaterThan(0);
    expect(res.data.every((p) => p.tradition === "UNIVERSAL" && p.inStock)).toBe(true);
  });

  it("filters by price range and sorts price-asc", async () => {
    const res = await getProducts({
      minPrice: 90000,
      maxPrice: 180000,
      sort: "price-asc",
      pageSize: 20,
    });
    expect(res.data.every((p) => p.pricePaise >= 90000 && p.pricePaise <= 180000)).toBe(true);
    for (let i = 1; i < res.data.length; i++) {
      expect(res.data[i]!.pricePaise).toBeGreaterThanOrEqual(res.data[i - 1]!.pricePaise);
    }
  });

  it("returns categories and goals for static params", async () => {
    const [categories, goals] = await Promise.all([getCategories(), getGoals()]);
    expect(categories).toHaveLength(12);
    expect(goals).toHaveLength(8);
  });
});
