"use client";

import * as React from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Edit3,
  ExternalLink,
  Eye,
  Package,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils/cn";
import type {
  GoalInfo,
  PackageCollectionInfo,
  ProductSummary,
} from "@/lib/types/catalog";
import { formatMoney } from "@/lib/utils/money";
import { useInventoryStore } from "@/lib/stores/inventory-store";
import { usePackagesStore, type ManagedPackage } from "@/lib/stores/packages-store";
import { Container } from "@/components/common/container";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { PackageForm } from "@/components/admin/package-form";

interface AdminPackagesClientProps {
  products: ProductSummary[];
  collections: PackageCollectionInfo[];
  goals: GoalInfo[];
}

export function AdminPackagesClient({
  products,
  collections,
  goals,
}: AdminPackagesClientProps) {
  const packages = usePackagesStore((s) => s.packages);
  const deletePackage = usePackagesStore((s) => s.deletePackage);
  const toggleActive = usePackagesStore((s) => s.toggleActive);
  const toggleStatus = usePackagesStore((s) => s.toggleStatus);
  const resetDemoPackages = usePackagesStore((s) => s.resetDemoPackages);

  const getMaxPackageStock = useInventoryStore((s) => s.getMaxPackageStock);
  const resetDemoInventory = useInventoryStore((s) => s.resetDemoInventory);

  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => {
    setMounted(true);
  }, []);

  const [mode, setMode] = React.useState<"list" | "create" | "edit">("list");
  const [editingPkg, setEditingPkg] = React.useState<ManagedPackage | null>(null);
  const [previewPkg, setPreviewPkg] = React.useState<ManagedPackage | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<ManagedPackage | null>(null);

  const [searchQuery, setSearchQuery] = React.useState("");
  const [categoryFilter, setCategoryFilter] = React.useState("all");
  const [statusFilter, setStatusFilter] = React.useState("all");

  const productById = React.useMemo(
    () => new Map(products.map((p) => [p.id, p])),
    [products]
  );

  const getEffectiveStock = React.useCallback(
    (pkg: ManagedPackage) => {
      const compMax = getMaxPackageStock(pkg.items);
      return pkg.stockLimit !== null ? Math.min(compMax, pkg.stockLimit) : compMax;
    },
    [getMaxPackageStock]
  );

  const safePackages = mounted ? packages : [];

  const filteredPackages = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return safePackages.filter((p) => {
      if (categoryFilter !== "all" && p.collectionSlug !== categoryFilter) return false;
      if (statusFilter === "published" && p.status !== "PUBLISHED") return false;
      if (statusFilter === "draft" && p.status !== "DRAFT") return false;
      if (statusFilter === "inactive" && p.isActive) return false;
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.sku.toLowerCase().includes(q) &&
        !p.slug.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [categoryFilter, safePackages, searchQuery, statusFilter]);

  const stats = React.useMemo(() => {
    const total = safePackages.length;
    const live = safePackages.filter((p) => p.status === "PUBLISHED" && p.isActive).length;
    const drafts = safePackages.filter((p) => p.status === "DRAFT").length;
    const outOfStock = safePackages.filter((p) => getEffectiveStock(p) === 0).length;
    return { total, live, drafts, outOfStock };
  }, [getEffectiveStock, safePackages]);

  const handleResetDemo = () => {
    resetDemoPackages();
    resetDemoInventory();
    toast.success("Demo packages & inventory reset to defaults");
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    deletePackage(deleteTarget.id);
    toast.success("Package deleted", { description: deleteTarget.name });
    setDeleteTarget(null);
  };

  return (
    <main className="py-6 sm:py-8">
      <Container className="space-y-6">
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: "Admin", href: "/admin/packages" },
            { label: "Package Management" },
          ]}
        />

        {/* Admin Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-brand-border bg-gradient-to-r from-brand-green to-brand-green-dark p-6 text-white shadow-soft">
          <div className="space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-gold-light">
              Admin Workspace · Simulated Demo
            </p>
            <h1 className="font-serif text-2xl font-semibold text-white sm:text-3xl">
              Package Creation &amp; Management
            </h1>
            <p className="text-xs text-brand-cream/85 sm:text-sm">
              Combine existing catalog products into curated Vastu &amp; Spiritual bundles with
              automatic pricing and component inventory sync.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              asChild
              variant="secondary"
              size="sm"
              className="border border-white/25 bg-white/10 text-white hover:bg-white/20"
            >
              <Link href="/packages">
                <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
                View Packages Store
              </Link>
            </Button>

            {mode === "list" && (
              <>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={handleResetDemo}
                  className="border border-white/25 bg-white/10 text-white hover:bg-white/20"
                >
                  <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                  Reset Demo Data
                </Button>
                <Button
                  type="button"
                  onClick={() => {
                    setEditingPkg(null);
                    setMode("create");
                  }}
                  className="bg-brand-gold font-semibold text-brand-text hover:bg-brand-gold-light"
                >
                  <Plus className="mr-1.5 h-4 w-4" />
                  Create Package
                </Button>
              </>
            )}
          </div>
        </div>

        {mode === "create" || mode === "edit" ? (
          <PackageForm
            initialPackage={mode === "edit" ? editingPkg : null}
            products={products}
            collections={collections}
            goals={goals}
            onCancel={() => {
              setEditingPkg(null);
              setMode("list");
            }}
            onSaved={() => {
              setEditingPkg(null);
              setMode("list");
            }}
          />
        ) : (
          <>
            {/* KPI Stats */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <StatCard label="Total Packages" value={stats.total} />
              <StatCard label="Published & Active" value={stats.live} accent="text-[#1E6B3A]" />
              <StatCard label="Drafts" value={stats.drafts} accent="text-brand-gold-dark" />
              <StatCard label="Out of Stock" value={stats.outOfStock} accent="text-destructive" />
            </div>

            {/* Search & Filters */}
            <div className="grid gap-3 rounded-xl border border-brand-border bg-brand-surface p-4 shadow-soft sm:grid-cols-4">
              <div className="relative sm:col-span-2">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-muted" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by package name, SKU, or slug..."
                  className="pl-9"
                />
              </div>

              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger aria-label="Filter by category">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {collections.map((c) => (
                    <SelectItem key={c.slug} value={c.slug}>
                      {c.tabLabel}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger aria-label="Filter by status">
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="published">Published</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Packages Table */}
            <div className="overflow-x-auto rounded-2xl border border-brand-border bg-brand-surface shadow-soft">
              <table className="w-full min-w-[780px] text-left text-xs">
                <thead className="border-b border-brand-border bg-brand-ivory/60 text-[11px] font-semibold uppercase tracking-wider text-brand-muted">
                  <tr>
                    <th className="px-4 py-3">Package</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Items</th>
                    <th className="px-4 py-3">Pricing</th>
                    <th className="px-4 py-3">Demo Stock</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border/70">
                  {filteredPackages.map((pkg) => {
                    const stock = getEffectiveStock(pkg);
                    const discountPct =
                      pkg.compareAtPaise > pkg.pricePaise
                        ? Math.round(
                            ((pkg.compareAtPaise - pkg.pricePaise) / pkg.compareAtPaise) * 100
                          )
                        : 0;
                    return (
                      <tr key={pkg.id} className="transition-colors hover:bg-brand-ivory/25">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={pkg.image.url}
                              alt={pkg.image.alt}
                              className="h-11 w-14 shrink-0 rounded-lg border border-brand-border object-cover"
                            />
                            <div className="min-w-0">
                              <p className="font-serif text-sm font-semibold text-brand-text">
                                {pkg.name}
                              </p>
                              <p className="text-[11px] text-brand-muted">
                                {pkg.sku} · /{pkg.slug}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-brand-text">{pkg.collection}</td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center gap-1 rounded-pill bg-brand-ivory px-2.5 py-0.5 font-medium text-brand-text">
                            <Package className="h-3 w-3 text-brand-gold-dark" />
                            {pkg.itemCount} items
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-bold tabular-nums text-brand-green-dark">
                            {formatMoney(pkg.pricePaise, "INR")}
                          </p>
                          <p className="text-[11px] text-brand-muted">
                            <span className="line-through">
                              {formatMoney(pkg.compareAtPaise, "INR")}
                            </span>{" "}
                            {discountPct > 0 && (
                              <span className="font-semibold text-[#1E6B3A]">
                                ({discountPct}% OFF)
                              </span>
                            )}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={cn(
                              "rounded-pill px-2.5 py-0.5 font-semibold",
                              stock > 0
                                ? "bg-emerald-50 text-[#1E6B3A]"
                                : "bg-red-50 text-destructive"
                            )}
                          >
                            {stock > 0 ? `${stock} sellable` : "Out of stock"}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => toggleStatus(pkg.id)}
                              className={cn(
                                "rounded-pill px-2.5 py-0.5 text-[11px] font-semibold transition-colors",
                                pkg.status === "PUBLISHED"
                                  ? "bg-brand-green text-white"
                                  : "bg-amber-100 text-amber-900"
                              )}
                              title="Click to toggle Published / Draft"
                            >
                              {pkg.status === "PUBLISHED" ? "Published" : "Draft"}
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleActive(pkg.id)}
                              className={cn(
                                "rounded-pill border px-2 py-0.5 text-[11px] font-medium",
                                pkg.isActive
                                  ? "border-emerald-300 bg-emerald-50 text-[#1E6B3A]"
                                  : "border-brand-border bg-brand-bg text-brand-muted"
                              )}
                              title="Click to activate / deactivate"
                            >
                              {pkg.isActive ? "Active" : "Inactive"}
                            </button>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => setPreviewPkg(pkg)}
                              aria-label={`Preview ${pkg.name}`}
                              className="rounded-md p-1.5 text-brand-muted hover:bg-brand-ivory hover:text-brand-text"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingPkg(pkg);
                                setMode("edit");
                              }}
                              aria-label={`Edit ${pkg.name}`}
                              className="rounded-md p-1.5 text-brand-muted hover:bg-brand-ivory hover:text-brand-green"
                            >
                              <Edit3 className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(pkg)}
                              aria-label={`Delete ${pkg.name}`}
                              className="rounded-md p-1.5 text-brand-muted hover:bg-red-50 hover:text-destructive"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredPackages.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-4 py-10 text-center text-sm text-brand-muted">
                        No packages match your current search or filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </Container>

      {/* Preview Modal */}
      <Dialog open={Boolean(previewPkg)} onOpenChange={(open) => !open && setPreviewPkg(null)}>
        <DialogContent className="max-w-lg bg-brand-surface">
          {previewPkg && (
            <>
              <DialogHeader>
                <DialogTitle className="font-serif text-xl">{previewPkg.name}</DialogTitle>
                <DialogDescription>
                  {previewPkg.collection} · {previewPkg.sku} ·{" "}
                  {previewPkg.status === "PUBLISHED" && previewPkg.isActive
                    ? "Visible on Storefront"
                    : "Hidden from Storefront (Draft or Inactive)"}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <img
                  src={previewPkg.image.url}
                  alt={previewPkg.image.alt}
                  className="aspect-[16/10] w-full rounded-xl border border-brand-border object-cover"
                />
                <p className="text-xs leading-relaxed text-brand-muted">
                  {previewPkg.description}
                </p>
                <div className="space-y-1.5 rounded-xl border border-brand-border bg-brand-ivory/40 p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-gold-dark">
                    Included Products ({previewPkg.itemCount} units)
                  </p>
                  {previewPkg.items.map((item) => {
                    const p = productById.get(item.productId);
                    return (
                      <div
                        key={item.productId}
                        className="flex items-center justify-between text-xs"
                      >
                        <span className="flex items-center gap-1.5 text-brand-text">
                          <CheckCircle2 className="h-3.5 w-3.5 text-brand-green" />
                          {p?.name ?? item.productId}
                        </span>
                        <span className="font-semibold text-brand-muted">×{item.qty}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
              <DialogFooter>
                <Button variant="secondary" onClick={() => setPreviewPkg(null)}>
                  Close
                </Button>
                <Button asChild>
                  <Link href={`/packages/${previewPkg.slug}`}>Open Storefront Page</Link>
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent className="max-w-md bg-brand-surface">
          <DialogHeader>
            <DialogTitle className="font-serif text-xl">Delete Package?</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete <strong>{deleteTarget?.name}</strong>? Component
              products in the catalog will remain untouched.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button
              type="button"
              onClick={confirmDelete}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              Delete Package
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}

function StatCard({
  label,
  value,
  accent = "text-brand-text",
}: {
  label: string;
  value: number;
  accent?: string;
}) {
  return (
    <div className="rounded-xl border border-brand-border bg-brand-surface p-4 shadow-soft">
      <p className="text-xs font-medium text-brand-muted">{label}</p>
      <p className={cn("mt-1 font-serif text-2xl font-bold", accent)}>{value}</p>
    </div>
  );
}
