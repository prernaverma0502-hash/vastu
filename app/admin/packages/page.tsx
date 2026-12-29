import type { Metadata } from "next";
import { getPackageCollections } from "@/lib/data/packages";
import { getGoals, getProducts } from "@/lib/data/products";
import { AdminPackagesClient } from "@/components/admin/admin-packages-client";

export const metadata: Metadata = {
  title: "Admin — Package Management",
  description: "Create, edit, and manage Soul & Harmony packages with component inventory.",
};

export default async function AdminPackagesPage() {
  const [productsRes, collections, goals] = await Promise.all([
    getProducts({ pageSize: 200 }),
    getPackageCollections(),
    getGoals(),
  ]);

  return (
    <AdminPackagesClient
      products={productsRes.data}
      collections={collections}
      goals={goals}
    />
  );
}
