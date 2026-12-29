import { describe, expect, it, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import productsData from "@/data/products.json";
import packagesData from "@/data/packages.json";
import type { PackageSummary, ProductSummary } from "@/lib/types/catalog";
import { buildDemoSamplePackages } from "@/lib/data/demo-sample-packages";
import { packageImage } from "@/lib/images";
import { usePackagesStore } from "@/lib/stores/packages-store";
import { useInventoryStore } from "@/lib/stores/inventory-store";

describe("Demo Sample Packages & Inventory Sync", () => {
  const productById = new Map(
    (productsData as ProductSummary[]).map((p) => [p.id, p])
  );

  beforeEach(() => {
    usePackagesStore.getState().resetDemoPackages();
    useInventoryStore.getState().resetDemoInventory();
  });

  it("builds all theme-matched sample packages using real products.json entries", () => {
    const samples = buildDemoSamplePackages();
    expect(samples.length).toBeGreaterThanOrEqual(10);

    for (const pkg of samples) {
      expect(pkg.isDemoSample).toBe(true);
      expect(pkg.status).toBe("PUBLISHED");
      expect(pkg.isActive).toBe(true);
      expect(pkg.items.length).toBeGreaterThan(0);

      // No duplicate component productIds in a package
      const ids = pkg.items.map((i) => i.productId);
      expect(new Set(ids).size).toBe(ids.length);

      // Individual total matches products.json prices
      const expectedRegular = pkg.items.reduce(
        (sum, item) => sum + (productById.get(item.productId)?.pricePaise ?? 0) * item.qty,
        0
      );
      expect(pkg.compareAtPaise).toBe(expectedRegular);
      expect(pkg.pricePaise).toBeLessThan(pkg.compareAtPaise);
    }
  });

  it("seeds demo sample packages idempotently without duplicates", () => {
    const initialCount = usePackagesStore.getState().packages.length;
    const addedFirst = usePackagesStore.getState().seedDemoSamplePackages();
    const addedSecond = usePackagesStore.getState().seedDemoSamplePackages();

    expect(addedFirst).toBe(0);
    expect(addedSecond).toBe(0);
    expect(usePackagesStore.getState().packages.length).toBe(initialCount);
  });

  it("calculates sellable package stock, deducts component stock, prevents oversell, and restores stock", () => {
    const inv = useInventoryStore.getState();
    inv.setProductStock("prod-1", 4);
    inv.setProductStock("prod-3", 5);

    const items = [
      { productId: "prod-1", qty: 2 },
      { productId: "prod-3", qty: 1 },
    ];

    // prod-1 has 4 / 2 = 2, prod-3 has 5 / 1 = 5 -> max sellable = 2
    expect(useInventoryStore.getState().getMaxPackageStock(items)).toBe(2);

    // Oversell 3 packages fails
    expect(useInventoryStore.getState().deductComponentStock(items, 3)).toBe(false);
    expect(useInventoryStore.getState().getStock("prod-1")).toBe(4);

    // Deduct 1 package succeeds: prod-1 -> 2, prod-3 -> 4
    expect(useInventoryStore.getState().deductComponentStock(items, 1)).toBe(true);
    expect(useInventoryStore.getState().getStock("prod-1")).toBe(2);
    expect(useInventoryStore.getState().getStock("prod-3")).toBe(4);
    expect(useInventoryStore.getState().getMaxPackageStock(items)).toBe(1);

    // Restore 1 package: prod-1 -> 4, prod-3 -> 5
    useInventoryStore.getState().restoreComponentStock(items, 1);
    expect(useInventoryStore.getState().getStock("prod-1")).toBe(4);
    expect(useInventoryStore.getState().getStock("prod-3")).toBe(5);
  });

  it("resolves valid existing image files for all 20 packages and uploaded Data URLs", () => {
    const basePkgs = packagesData as PackageSummary[];
    const samplePkgs = buildDemoSamplePackages();

    for (const pkg of [...basePkgs, ...samplePkgs]) {
      const resolved = packageImage(pkg);
      expect(resolved.src).toBeTruthy();
      const filePath = path.join(process.cwd(), "public", resolved.src);
      expect(fs.existsSync(filePath), `Missing image on disk: ${resolved.src} for ${pkg.slug}`).toBe(true);
    }

    // Uploaded Data URL from Admin form must be preserved
    const uploaded = packageImage({
      slug: "custom-admin-pkg",
      name: "Custom Admin Pkg",
      image: { url: "data:image/jpeg;base64,/9j/4AAQSkZJRg==", alt: "Uploaded" },
    });
    expect(uploaded.src.startsWith("data:image/jpeg;base64,")).toBe(true);
  });
});
