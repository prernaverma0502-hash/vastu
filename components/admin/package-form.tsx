"use client";

import * as React from "react";
import {
  ArrowLeft,
  Check,
  ImagePlus,
  Package,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils/cn";
import type {
  GoalInfo,
  PackageCollectionInfo,
  ProductImage,
  ProductSummary,
} from "@/lib/types/catalog";
import { TRADITIONS, TRADITION_META, type Tradition } from "@/lib/types/tradition";
import { formatMoney } from "@/lib/utils/money";
import { useInventoryStore, type PackageComponentRef } from "@/lib/stores/inventory-store";
import {
  usePackagesStore,
  type CreateManagedPackageInput,
  type ManagedPackage,
  type PackageBadgeType,
  type PackagePublishStatus,
} from "@/lib/stores/packages-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface PackageFormProps {
  initialPackage?: ManagedPackage | null;
  products: ProductSummary[];
  collections: PackageCollectionInfo[];
  goals: GoalInfo[];
  onCancel: () => void;
  onSaved: (pkg: ManagedPackage) => void;
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

/** Compress uploaded image to a compact Data URL so localStorage stays well within quota. */
async function fileToCompressedDataUrl(file: File, maxWidth = 800): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => reject(new Error("Invalid image file"));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function PackageForm({
  initialPackage,
  products,
  collections,
  goals,
  onCancel,
  onSaved,
}: PackageFormProps) {
  const isEditing = Boolean(initialPackage);
  const createPackage = usePackagesStore((s) => s.createPackage);
  const updatePackage = usePackagesStore((s) => s.updatePackage);
  const getStock = useInventoryStore((s) => s.getStock);
  const getSku = useInventoryStore((s) => s.getSku);
  const getMaxPackageStock = useInventoryStore((s) => s.getMaxPackageStock);

  const [name, setName] = React.useState(initialPackage?.name ?? "");
  const [slug, setSlug] = React.useState(initialPackage?.slug ?? "");
  const [slugManuallyEdited, setSlugManuallyEdited] = React.useState(isEditing);
  const [description, setDescription] = React.useState(initialPackage?.description ?? "");
  const [collectionSlug, setCollectionSlug] = React.useState(
    initialPackage?.collectionSlug ?? collections[0]?.slug ?? "vastu-home-harmony"
  );
  const [tradition, setTradition] = React.useState<Tradition>(
    initialPackage?.tradition ?? "VASTU"
  );
  const [selectedGoals, setSelectedGoals] = React.useState<string[]>(
    initialPackage?.goals ?? ["home-harmony"]
  );
  const [selectedItems, setSelectedItems] = React.useState<PackageComponentRef[]>(
    initialPackage?.items ?? []
  );

  const [mainImageUrl, setMainImageUrl] = React.useState(
    initialPackage?.image.url ?? "/images/packages/curated-gift-packages.webp"
  );
  const [additionalImages, setAdditionalImages] = React.useState<ProductImage[]>(
    initialPackage?.images.slice(1) ?? []
  );
  const [additionalUrlInput, setAdditionalUrlInput] = React.useState("");

  // Pricing in Rupees for easy Admin input
  const initialIndividualSumPaise = React.useMemo(() => {
    const byId = new Map(products.map((p) => [p.id, p]));
    return (initialPackage?.items ?? []).reduce(
      (sum, item) => sum + (byId.get(item.productId)?.pricePaise ?? 0) * item.qty,
      0
    );
  }, [initialPackage, products]);

  const [regularPriceRupees, setRegularPriceRupees] = React.useState(
    initialPackage
      ? String(Math.round(initialPackage.compareAtPaise / 100))
      : String(Math.round(initialIndividualSumPaise / 100))
  );
  const [sellingPriceRupees, setSellingPriceRupees] = React.useState(
    initialPackage ? String(Math.round(initialPackage.pricePaise / 100)) : ""
  );
  const [regularManuallyEdited, setRegularManuallyEdited] = React.useState(isEditing);
  const [sellingManuallyEdited, setSellingManuallyEdited] = React.useState(isEditing);

  const [sku, setSku] = React.useState(initialPackage?.sku ?? "");
  const [stockLimitInput, setStockLimitInput] = React.useState(
    initialPackage?.stockLimit !== null && initialPackage?.stockLimit !== undefined
      ? String(initialPackage.stockLimit)
      : ""
  );
  const [isFeatured, setIsFeatured] = React.useState(initialPackage?.isFeatured ?? false);
  const [badge, setBadge] = React.useState<PackageBadgeType>(
    initialPackage?.badge ?? "POPULAR"
  );
  const [isActive, setIsActive] = React.useState(initialPackage?.isActive ?? true);

  // Product picker search
  const [productQuery, setProductQuery] = React.useState("");

  const productById = React.useMemo(
    () => new Map(products.map((p) => [p.id, p])),
    [products]
  );

  // Live calculations
  const individualTotalPaise = React.useMemo(
    () =>
      selectedItems.reduce((sum, item) => {
        const p = productById.get(item.productId);
        return sum + (p?.pricePaise ?? 0) * item.qty;
      }, 0),
    [productById, selectedItems]
  );

  const totalSelectedQty = React.useMemo(
    () => selectedItems.reduce((sum, item) => sum + item.qty, 0),
    [selectedItems]
  );

  React.useEffect(() => {
    if (!regularManuallyEdited) {
      setRegularPriceRupees(
        individualTotalPaise > 0 ? String(Math.round(individualTotalPaise / 100)) : ""
      );
    }
    if (!sellingManuallyEdited) {
      const suggested = Math.round((individualTotalPaise * 0.8) / 100);
      setSellingPriceRupees(individualTotalPaise > 0 ? String(suggested) : "");
    }
  }, [individualTotalPaise, regularManuallyEdited, sellingManuallyEdited]);

  const regularPaise = Math.max(0, Math.round((Number(regularPriceRupees) || 0) * 100));
  const sellingPaise = Math.max(0, Math.round((Number(sellingPriceRupees) || 0) * 100));
  const savingsPaise = Math.max(0, regularPaise - sellingPaise);
  const discountPercent =
    regularPaise > 0 && sellingPaise < regularPaise
      ? Math.round(((regularPaise - sellingPaise) / regularPaise) * 100)
      : 0;

  const componentMaxStock = getMaxPackageStock(selectedItems);
  const parsedCap = stockLimitInput.trim() ? Math.max(0, Math.trunc(Number(stockLimitInput))) : null;
  const effectiveStock =
    parsedCap !== null ? Math.min(componentMaxStock, parsedCap) : componentMaxStock;

  const filteredCatalog = React.useMemo(() => {
    const q = productQuery.trim().toLowerCase();
    if (!q) return products.slice(0, 18);
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          getSku(p.id).toLowerCase().includes(q)
      )
      .slice(0, 24);
  }, [getSku, productQuery, products]);

  const handleNameChange = (val: string) => {
    setName(val);
    if (!slugManuallyEdited) {
      setSlug(slugify(val));
    }
  };

  const toggleGoal = (goalSlug: string) => {
    setSelectedGoals((prev) =>
      prev.includes(goalSlug) ? prev.filter((g) => g !== goalSlug) : [...prev, goalSlug]
    );
  };

  const addProduct = (productId: string) => {
    if (selectedItems.some((i) => i.productId === productId)) {
      toast.info("Product already in package — adjust quantity below.");
      return;
    }
    setSelectedItems((prev) => [...prev, { productId, qty: 1 }]);
  };

  const updateProductQty = (productId: string, nextQty: number) => {
    if (nextQty <= 0) {
      setSelectedItems((prev) => prev.filter((i) => i.productId !== productId));
      return;
    }
    setSelectedItems((prev) =>
      prev.map((i) => (i.productId === productId ? { ...i, qty: nextQty } : i))
    );
  };

  const handleMainImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await fileToCompressedDataUrl(file);
      setMainImageUrl(dataUrl);
      toast.success("Main image uploaded for demo");
    } catch {
      toast.error("Could not process image file");
    }
  };

  const handleAdditionalImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    try {
      const urls = await Promise.all(files.map((f) => fileToCompressedDataUrl(f)));
      setAdditionalImages((prev) => [
        ...prev,
        ...urls.map((url, idx) => ({
          url,
          alt: `${name || "Package"} gallery image ${prev.length + idx + 1}`,
        })),
      ]);
      toast.success(`Added ${urls.length} gallery image(s)`);
    } catch {
      toast.error("Could not process image file(s)");
    }
  };

  const handleSubmit = (targetStatus: PackagePublishStatus) => {
    if (!name.trim()) {
      toast.error("Package name is required.");
      return;
    }
    if (!slug.trim()) {
      toast.error("Package slug is required.");
      return;
    }
    if (selectedItems.length === 0) {
      toast.error("Select at least one product from the catalog.");
      return;
    }
    if (sellingPaise <= 0) {
      toast.error("Enter a valid Package Selling Price greater than ₹0.");
      return;
    }
    if (regularPaise > 0 && sellingPaise > regularPaise) {
      toast.error("Selling price cannot exceed Regular price.");
      return;
    }

    const payload: CreateManagedPackageInput = {
      name: name.trim(),
      slug: slugify(slug),
      description:
        description.trim() ||
        `${totalSelectedQty} curated spiritual & Vastu pieces thoughtfully paired for harmony.`,
      collectionSlug,
      tradition,
      goals: selectedGoals.length ? selectedGoals : ["home-harmony"],
      items: selectedItems,
      mainImage: {
        url: mainImageUrl.trim() || "/images/packages/curated-gift-packages.webp",
        alt: `${name.trim()} curated harmony package`,
      },
      additionalImages,
      regularPricePaise: Math.max(regularPaise, sellingPaise),
      sellingPricePaise: sellingPaise,
      sku: sku.trim(),
      stockLimit: parsedCap,
      isFeatured,
      badge,
      status: targetStatus,
      isActive,
    };

    const saved = isEditing && initialPackage
      ? updatePackage(initialPackage.id, payload)
      : createPackage(payload);

    if (saved) {
      toast.success(
        targetStatus === "PUBLISHED"
          ? isEditing
            ? "Package updated & published"
            : "Package published to storefront"
          : "Package saved as draft",
        { description: saved.name }
      );
      onSaved(saved);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-green hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Packages List
        </button>
        <span className="rounded-pill border border-brand-gold/40 bg-brand-ivory px-3 py-1 text-xs font-medium text-brand-green-dark">
          Demo Mode · Saved to Browser localStorage
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left Form Columns */}
        <div className="space-y-6 lg:col-span-8">
          {/* 1. Basic Info */}
          <section className="space-y-4 rounded-2xl border border-brand-border bg-brand-surface p-5 shadow-soft">
            <h2 className="border-b border-brand-border pb-2.5 font-serif text-xl font-semibold text-brand-text">
              1. Basic Package Details
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="pkg-name" className="text-xs font-semibold text-brand-text">
                  Package Name *
                </label>
                <Input
                  id="pkg-name"
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="e.g. Executive Office Prosperity Kit"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="pkg-slug" className="text-xs font-semibold text-brand-text">
                  Package Slug *
                </label>
                <Input
                  id="pkg-slug"
                  value={slug}
                  onChange={(e) => {
                    setSlugManuallyEdited(true);
                    setSlug(slugify(e.target.value));
                  }}
                  placeholder="executive-office-prosperity-kit"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="pkg-desc" className="text-xs font-semibold text-brand-text">
                Package Description
              </label>
              <Textarea
                id="pkg-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what makes this package special, placement benefits, and gifting appeal..."
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-brand-text">
                  Package Category *
                </label>
                <Select value={collectionSlug} onValueChange={setCollectionSlug}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {collections.map((c) => (
                      <SelectItem key={c.slug} value={c.slug}>
                        {c.tabLabel} ({c.name})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-brand-text">Tradition</label>
                <Select
                  value={tradition}
                  onValueChange={(v) => setTradition(v as Tradition)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TRADITIONS.map((t) => (
                      <SelectItem key={t} value={t}>
                        {TRADITION_META[t].symbol} {TRADITION_META[t].label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-brand-text">Package Goal / Purpose</p>
              <div className="flex flex-wrap gap-2">
                {goals.map((g) => {
                  const active = selectedGoals.includes(g.slug);
                  return (
                    <button
                      key={g.slug}
                      type="button"
                      onClick={() => toggleGoal(g.slug)}
                      className={cn(
                        "inline-flex items-center gap-1 rounded-pill border px-3 py-1 text-xs font-medium transition-colors",
                        active
                          ? "border-brand-green bg-brand-green text-white"
                          : "border-brand-border bg-brand-bg text-brand-text hover:border-brand-gold"
                      )}
                    >
                      {active && <Check className="h-3 w-3" />}
                      {g.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 2. Product Selection from Catalog */}
          <section className="space-y-4 rounded-2xl border border-brand-border bg-brand-surface p-5 shadow-soft">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-brand-border pb-2.5">
              <div>
                <h2 className="font-serif text-xl font-semibold text-brand-text">
                  2. Select Products from Catalog
                </h2>
                <p className="text-xs text-brand-muted">
                  Reuses existing products from products.json — no duplicate products created.
                </p>
              </div>
              <span className="rounded-pill bg-brand-ivory px-2.5 py-1 text-xs font-semibold text-brand-green-dark">
                {selectedItems.length} selected ({totalSelectedQty} units)
              </span>
            </div>

            {/* Selected Products with Qty */}
            {selectedItems.length > 0 && (
              <div className="space-y-2 rounded-xl border border-brand-gold/40 bg-brand-ivory/40 p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-gold-dark">
                  Included in Package
                </p>
                <div className="divide-y divide-brand-border/70">
                  {selectedItems.map((item) => {
                    const p = productById.get(item.productId);
                    if (!p) return null;
                    const stock = getStock(p.id);
                    return (
                      <div
                        key={item.productId}
                        className="flex flex-wrap items-center justify-between gap-3 py-2"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <img
                            src={p.images[0]?.url ?? "/placeholders/featured-vastu.svg"}
                            alt={p.name}
                            className="h-10 w-10 shrink-0 rounded-md border border-brand-border object-cover"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-brand-text">
                              {p.name}
                            </p>
                            <p className="text-[11px] text-brand-muted">
                              {getSku(p.id)} · {formatMoney(p.pricePaise, "INR")} · Demo Stock:{" "}
                              <span
                                className={
                                  stock > 0
                                    ? "font-semibold text-[#1E6B3A]"
                                    : "font-semibold text-destructive"
                                }
                              >
                                {stock}
                              </span>
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <div className="inline-flex items-center rounded-lg border border-brand-border bg-white">
                            <button
                              type="button"
                              onClick={() => updateProductQty(p.id, item.qty - 1)}
                              className="h-7 w-7 text-xs font-semibold hover:bg-brand-ivory"
                              aria-label={`Decrease ${p.name} quantity`}
                            >
                              -
                            </button>
                            <span className="w-7 text-center text-xs font-semibold">
                              {item.qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateProductQty(p.id, item.qty + 1)}
                              className="h-7 w-7 text-xs font-semibold hover:bg-brand-ivory"
                              aria-label={`Increase ${p.name} quantity`}
                            >
                              +
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => updateProductQty(p.id, 0)}
                            aria-label={`Remove ${p.name}`}
                            className="rounded-md p-1.5 text-brand-muted hover:bg-red-50 hover:text-destructive"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Catalog Browser */}
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-muted" />
              <Input
                value={productQuery}
                onChange={(e) => setProductQuery(e.target.value)}
                placeholder="Search existing catalog by product name, category, or SKU..."
                className="pl-9"
              />
            </div>

            <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
              {filteredCatalog.map((p) => {
                const alreadyAdded = selectedItems.some((i) => i.productId === p.id);
                const stock = getStock(p.id);
                return (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-brand-border bg-brand-bg/50 p-2.5 transition-colors hover:border-brand-gold"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <img
                        src={p.images[0]?.url ?? "/placeholders/featured-vastu.svg"}
                        alt={p.name}
                        className="h-11 w-11 shrink-0 rounded-lg border border-brand-border object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-brand-text">
                          {p.name}
                        </p>
                        <p className="text-[11px] text-brand-muted">
                          {getSku(p.id)} · {formatMoney(p.pricePaise, "INR")} · Stock:{" "}
                          <span
                            className={
                              stock > 0
                                ? "font-medium text-[#1E6B3A]"
                                : "font-medium text-destructive"
                            }
                          >
                            {stock}
                          </span>
                        </p>
                      </div>
                    </div>

                    <Button
                      type="button"
                      size="sm"
                      variant={alreadyAdded ? "secondary" : "primary"}
                      disabled={alreadyAdded}
                      onClick={() => addProduct(p.id)}
                      className="h-8 shrink-0 px-3 text-xs"
                    >
                      {alreadyAdded ? (
                        "Added"
                      ) : (
                        <>
                          <Plus className="mr-1 h-3.5 w-3.5" />
                          Add
                        </>
                      )}
                    </Button>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 3. Package Images */}
          <section className="space-y-4 rounded-2xl border border-brand-border bg-brand-surface p-5 shadow-soft">
            <h2 className="border-b border-brand-border pb-2.5 font-serif text-xl font-semibold text-brand-text">
              3. Package Images
            </h2>

            <div className="grid gap-4 sm:grid-cols-12">
              <div className="sm:col-span-4">
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-brand-border bg-brand-ivory">
                  <img
                    src={mainImageUrl || "/images/packages/curated-gift-packages.webp"}
                    alt="Package main preview"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
              <div className="space-y-3 sm:col-span-8">
                <div className="space-y-1.5">
                  <label htmlFor="pkg-main-img" className="text-xs font-semibold text-brand-text">
                    Main Image URL or Upload
                  </label>
                  <div className="flex gap-2">
                    <Input
                      id="pkg-main-img"
                      value={mainImageUrl}
                      onChange={(e) => setMainImageUrl(e.target.value)}
                      placeholder="/images/packages/..."
                    />
                    <label className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-brand-border bg-brand-ivory px-3 text-xs font-semibold text-brand-text hover:border-brand-gold">
                      <Upload className="h-3.5 w-3.5" />
                      Upload
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleMainImageUpload}
                        className="sr-only"
                      />
                    </label>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-brand-text">Additional Images</p>
                  <div className="flex gap-2">
                    <Input
                      value={additionalUrlInput}
                      onChange={(e) => setAdditionalUrlInput(e.target.value)}
                      placeholder="Paste image URL and click Add..."
                    />
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        if (!additionalUrlInput.trim()) return;
                        setAdditionalImages((prev) => [
                          ...prev,
                          { url: additionalUrlInput.trim(), alt: name || "Package image" },
                        ]);
                        setAdditionalUrlInput("");
                      }}
                    >
                      Add URL
                    </Button>
                    <label className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-brand-border bg-brand-ivory px-3 text-xs font-semibold text-brand-text hover:border-brand-gold">
                      <ImagePlus className="h-3.5 w-3.5" />
                      Files
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleAdditionalImageUpload}
                        className="sr-only"
                      />
                    </label>
                  </div>
                  {additionalImages.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-2">
                      {additionalImages.map((img, idx) => (
                        <div
                          key={`${img.url.slice(0, 30)}-${idx}`}
                          className="relative h-14 w-16 overflow-hidden rounded-lg border border-brand-border"
                        >
                          <img src={img.url} alt={img.alt} className="h-full w-full object-cover" />
                          <button
                            type="button"
                            onClick={() =>
                              setAdditionalImages((prev) => prev.filter((_, i) => i !== idx))
                            }
                            aria-label="Remove additional image"
                            className="absolute right-0.5 top-0.5 rounded-full bg-black/70 p-0.5 text-white hover:bg-destructive"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* 4. Pricing, SKU, Stock & Merchandising */}
          <section className="space-y-4 rounded-2xl border border-brand-border bg-brand-surface p-5 shadow-soft">
            <h2 className="border-b border-brand-border pb-2.5 font-serif text-xl font-semibold text-brand-text">
              4. Pricing, SKU, Inventory &amp; Badges
            </h2>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <label htmlFor="pkg-reg-price" className="text-xs font-semibold text-brand-text">
                  Regular Price (₹)
                </label>
                <Input
                  id="pkg-reg-price"
                  type="number"
                  min={0}
                  value={regularPriceRupees}
                  onChange={(e) => {
                    setRegularManuallyEdited(true);
                    setRegularPriceRupees(e.target.value);
                  }}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="pkg-sell-price" className="text-xs font-semibold text-brand-text">
                  Package Selling Price (₹) *
                </label>
                <Input
                  id="pkg-sell-price"
                  type="number"
                  min={1}
                  value={sellingPriceRupees}
                  onChange={(e) => {
                    setSellingManuallyEdited(true);
                    setSellingPriceRupees(e.target.value);
                  }}
                />
              </div>

              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-brand-text">Discount (Auto)</p>
                <div className="flex h-10 items-center rounded-md border border-brand-border bg-brand-ivory/60 px-3 text-sm font-bold text-[#1E6B3A]">
                  {discountPercent}% OFF ({formatMoney(savingsPaise, "INR")} saved)
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <label htmlFor="pkg-sku" className="text-xs font-semibold text-brand-text">
                  Package SKU
                </label>
                <Input
                  id="pkg-sku"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  placeholder="Auto-generated if empty"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="pkg-stock-cap" className="text-xs font-semibold text-brand-text">
                  Stock Cap (Optional)
                </label>
                <Input
                  id="pkg-stock-cap"
                  type="number"
                  min={0}
                  value={stockLimitInput}
                  onChange={(e) => setStockLimitInput(e.target.value)}
                  placeholder={`Max from components: ${componentMaxStock}`}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-brand-text">Badge</label>
                <Select value={badge} onValueChange={(v) => setBadge(v as PackageBadgeType)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="NONE">None</SelectItem>
                    <SelectItem value="BESTSELLER">Bestseller</SelectItem>
                    <SelectItem value="POPULAR">Popular</SelectItem>
                    <SelectItem value="NEW_ARRIVAL">New Arrival</SelectItem>
                    <SelectItem value="LIMITED_OFFER">Limited Offer</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex flex-wrap gap-6 pt-2">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-brand-text">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="h-4 w-4 accent-brand-green"
                />
                Featured Package
              </label>

              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-brand-text">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="h-4 w-4 accent-brand-green"
                />
                Active (Available for sale when published)
              </label>
            </div>
          </section>
        </div>

        {/* Right Live Package Summary */}
        <aside className="lg:sticky lg:top-28 lg:col-span-4">
          <div className="space-y-4 rounded-2xl border border-brand-gold/50 bg-brand-surface p-5 shadow-soft-lg">
            <div className="flex items-center gap-2 border-b border-brand-border pb-3">
              <Sparkles className="h-4 w-4 text-brand-gold-dark" />
              <h3 className="font-serif text-lg font-semibold text-brand-text">
                Live Package Summary
              </h3>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-brand-muted">Selected Products</span>
                <span className="font-semibold text-brand-text">{selectedItems.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-brand-muted">Total Included Units</span>
                <span className="font-semibold text-brand-text">{totalSelectedQty}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-brand-muted">Individual Products Total</span>
                <span className="font-semibold tabular-nums text-brand-text">
                  {formatMoney(individualTotalPaise, "INR")}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-brand-muted">Package Selling Price</span>
                <span className="font-bold tabular-nums text-brand-green-dark">
                  {formatMoney(sellingPaise, "INR")}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-brand-muted">Customer Savings</span>
                <span className="font-semibold tabular-nums text-[#1E6B3A]">
                  {formatMoney(savingsPaise, "INR")} ({discountPercent}% OFF)
                </span>
              </div>
              <div className="flex justify-between border-t border-brand-border pt-2">
                <span className="text-brand-muted">Sellable Demo Stock</span>
                <span
                  className={cn(
                    "inline-flex items-center gap-1 font-bold",
                    effectiveStock > 0 ? "text-[#1E6B3A]" : "text-destructive"
                  )}
                >
                  <Package className="h-3.5 w-3.5" />
                  {effectiveStock} sets
                </span>
              </div>
            </div>

            <div className="space-y-2 border-t border-brand-border pt-3">
              <Button
                type="button"
                onClick={() => handleSubmit("PUBLISHED")}
                className="w-full rounded-lg bg-brand-green font-semibold text-white hover:bg-brand-green-dark"
              >
                {isEditing ? "Update & Publish" : "Publish Package"}
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => handleSubmit("DRAFT")}
                className="w-full rounded-lg border border-brand-border"
              >
                Save as Draft
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={onCancel}
                className="w-full text-xs text-brand-muted"
              >
                Cancel
              </Button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
