"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import packagesData from "@/data/packages.json";
import collectionsData from "@/data/package-collections.json";
import type {
  PackageCollectionInfo,
  PackageSummary,
  ProductImage,
} from "@/lib/types/catalog";
import type { Tradition } from "@/lib/types/tradition";
import type { PackageComponentRef } from "@/lib/stores/inventory-store";
import { buildDemoSamplePackages } from "@/lib/data/demo-sample-packages";

export type PackageBadgeType =
  | "NONE"
  | "BESTSELLER"
  | "POPULAR"
  | "NEW_ARRIVAL"
  | "LIMITED_OFFER";

export type PackagePublishStatus = "PUBLISHED" | "DRAFT";

export interface ManagedPackage extends PackageSummary {
  description: string;
  items: PackageComponentRef[];
  images: ProductImage[];
  sku: string;
  stockLimit: number | null;
  isFeatured: boolean;
  badge: PackageBadgeType;
  status: PackagePublishStatus;
  isActive: boolean;
  isDemoSample?: boolean;
  createdAt: string;
  updatedAt: string;
}

interface RawPackageRecord extends PackageSummary {
  productIds?: string[];
  images?: ProductImage[];
  isBestseller?: boolean;
}

const COLLECTIONS = collectionsData as PackageCollectionInfo[];

function buildSeedPackages(): ManagedPackage[] {
  const rawList = packagesData as RawPackageRecord[];
  const now = new Date().toISOString();

  const basePackages: ManagedPackage[] = rawList.map((raw) => {
    const items: PackageComponentRef[] = (raw.productIds ?? []).map((productId) => ({
      productId,
      qty: 1,
    }));
    const badge: PackageBadgeType = raw.isBestseller
      ? "BESTSELLER"
      : raw.number >= 90
        ? "NEW_ARRIVAL"
        : "POPULAR";

    return {
      ...raw,
      description: raw.shortDesc,
      items,
      images: raw.images?.length ? raw.images : [{ url: raw.image.url, alt: raw.image.alt }],
      sku: `SH-PKG-${String(raw.number).padStart(3, "0")}`,
      stockLimit: null,
      isFeatured: Boolean(raw.isBestseller),
      badge,
      status: "PUBLISHED",
      isActive: true,
      isDemoSample: false,
      createdAt: now,
      updatedAt: now,
    };
  });

  const samplePackages = buildDemoSamplePackages();
  const seenSlugs = new Set(basePackages.map((p) => p.slug));
  const seenNames = new Set(basePackages.map((p) => p.name.trim().toLowerCase()));
  const merged = [
    ...samplePackages.filter(
      (s) => !seenSlugs.has(s.slug) && !seenNames.has(s.name.trim().toLowerCase())
    ),
    ...basePackages,
  ];
  return merged;
}

export interface CreateManagedPackageInput {
  name: string;
  slug: string;
  description: string;
  collectionSlug: string;
  tradition: Tradition;
  goals: string[];
  items: PackageComponentRef[];
  mainImage: ProductImage;
  additionalImages: ProductImage[];
  regularPricePaise: number;
  sellingPricePaise: number;
  sku: string;
  stockLimit: number | null;
  isFeatured: boolean;
  badge: PackageBadgeType;
  status: PackagePublishStatus;
  isActive: boolean;
}

interface PackagesState {
  packages: ManagedPackage[];
  createPackage: (input: CreateManagedPackageInput) => ManagedPackage;
  updatePackage: (id: string, input: CreateManagedPackageInput) => ManagedPackage | null;
  deletePackage: (id: string) => void;
  toggleActive: (id: string) => void;
  toggleStatus: (id: string) => void;
  getBySlug: (slug: string) => ManagedPackage | undefined;
  seedDemoSamplePackages: () => number;
  resetDemoPackages: () => void;
}

export const usePackagesStore = create<PackagesState>()(
  persist(
    (set, get) => ({
      packages: buildSeedPackages(),

      createPackage: (input) => {
        const current = get().packages;
        const maxNum = current.reduce((max, p) => Math.max(max, p.number), 0);
        const nextNum = maxNum + 1;
        const collectionInfo =
          COLLECTIONS.find((c) => c.slug === input.collectionSlug) ?? COLLECTIONS[0]!;
        const totalItemCount = input.items.reduce((sum, i) => sum + i.qty, 0);
        const now = new Date().toISOString();

        // Ensure unique slug
        const baseSlug = input.slug.trim() || `package-${nextNum}`;
        const slugExists = current.some((p) => p.slug === baseSlug);
        const finalSlug = slugExists ? `${baseSlug}-${nextNum}` : baseSlug;

        const record: ManagedPackage = {
          id: `pkg-admin-${Date.now()}`,
          number: nextNum,
          slug: finalSlug,
          name: input.name.trim(),
          description: input.description.trim(),
          shortDesc: input.description.trim(),
          collection: collectionInfo.name,
          collectionSlug: collectionInfo.slug,
          tradition: input.tradition,
          goals: input.goals.length ? input.goals : ["home-harmony"],
          boxTypes: ["STANDARD", "PREMIUM", "LUXURY"],
          itemCount: totalItemCount,
          pricePaise: input.sellingPricePaise,
          compareAtPaise: Math.max(input.regularPricePaise, input.sellingPricePaise),
          image: input.mainImage,
          images: [input.mainImage, ...input.additionalImages],
          items: input.items,
          sku: input.sku.trim() || `SH-PKG-${String(nextNum).padStart(3, "0")}`,
          stockLimit: input.stockLimit,
          isFeatured: input.isFeatured,
          badge: input.badge,
          isBestseller: input.badge === "BESTSELLER",
          status: input.status,
          isActive: input.isActive,
          createdAt: now,
          updatedAt: now,
        };

        set((state) => ({
          packages: [record, ...state.packages],
        }));

        return record;
      },

      updatePackage: (id, input) => {
        const existing = get().packages.find((p) => p.id === id);
        if (!existing) return null;

        const collectionInfo =
          COLLECTIONS.find((c) => c.slug === input.collectionSlug) ?? COLLECTIONS[0]!;
        const totalItemCount = input.items.reduce((sum, i) => sum + i.qty, 0);
        const now = new Date().toISOString();

        const updated: ManagedPackage = {
          ...existing,
          slug: input.slug.trim() || existing.slug,
          name: input.name.trim(),
          description: input.description.trim(),
          shortDesc: input.description.trim(),
          collection: collectionInfo.name,
          collectionSlug: collectionInfo.slug,
          tradition: input.tradition,
          goals: input.goals.length ? input.goals : ["home-harmony"],
          itemCount: totalItemCount,
          pricePaise: input.sellingPricePaise,
          compareAtPaise: Math.max(input.regularPricePaise, input.sellingPricePaise),
          image: input.mainImage,
          images: [input.mainImage, ...input.additionalImages],
          items: input.items,
          sku: input.sku.trim() || existing.sku,
          stockLimit: input.stockLimit,
          isFeatured: input.isFeatured,
          badge: input.badge,
          isBestseller: input.badge === "BESTSELLER",
          status: input.status,
          isActive: input.isActive,
          updatedAt: now,
        };

        set((state) => ({
          packages: state.packages.map((p) => (p.id === id ? updated : p)),
        }));

        return updated;
      },

      deletePackage: (id) =>
        set((state) => ({
          packages: state.packages.filter((p) => p.id !== id),
        })),

      toggleActive: (id) =>
        set((state) => ({
          packages: state.packages.map((p) =>
            p.id === id
              ? { ...p, isActive: !p.isActive, updatedAt: new Date().toISOString() }
              : p
          ),
        })),

      toggleStatus: (id) =>
        set((state) => ({
          packages: state.packages.map((p) =>
            p.id === id
              ? {
                ...p,
                status: p.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED",
                updatedAt: new Date().toISOString(),
              }
              : p
          ),
        })),

      getBySlug: (slug) => get().packages.find((p) => p.slug === slug),

      seedDemoSamplePackages: () => {
        const current = get().packages;
        const freshSamples = buildDemoSamplePackages();
        const freshById = new Map(freshSamples.map((s) => [s.id, s]));

        // Remove retired demo samples and refresh remaining ones in place
        let changed = false;
        const updated: ManagedPackage[] = [];
        for (const p of current) {
          if (p.isDemoSample && !freshById.has(p.id)) {
            changed = true;
            continue;
          }
          const fresh = freshById.get(p.id);
          if (fresh && p.isDemoSample) {
            if (
              p.image.url !== fresh.image.url ||
              p.name !== fresh.name ||
              JSON.stringify(p.goals) !== JSON.stringify(fresh.goals)
            ) {
              changed = true;
              updated.push(fresh);
              continue;
            }
          }
          updated.push(p);
        }

        const existingIds = new Set(updated.map((p) => p.id));
        const existingSlugs = new Set(updated.map((p) => p.slug));
        const existingNames = new Set(updated.map((p) => p.name.trim().toLowerCase()));
        const missing = freshSamples.filter(
          (s) =>
            !existingIds.has(s.id) &&
            !existingSlugs.has(s.slug) &&
            !existingNames.has(s.name.trim().toLowerCase())
        );
        if (missing.length > 0 || changed) {
          set({ packages: [...missing, ...updated] });
        }
        return missing.length;
      },

      resetDemoPackages: () => set({ packages: buildSeedPackages() }),
    }),
    {
      name: "sh-demo-packages-v3",
      onRehydrateStorage: () => (state) => {
        // Ensure all 10 demo sample packages are present without duplicating existing ones
        state?.seedDemoSamplePackages();
      },
    }
  )
);
