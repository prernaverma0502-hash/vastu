"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal, ArrowUpDown, X } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import {
  getProducts,
  type ProductFacets,
  type ProductFilterParams,
  type ProductSortOption,
} from "@/lib/data/products";
import type { ProductSummary } from "@/lib/types/catalog";
import { TRADITION_META, type Tradition } from "@/lib/types/tradition";
import { formatMoney } from "@/lib/utils/money";
import { useCurrencyStore } from "@/lib/stores/currency-store";
import {
  buildProductFilterUrl,
  parseProductSearchParams,
} from "@/lib/utils/product-search-params";
import { Container } from "@/components/common/container";
import { SectionHeading } from "@/components/common/section-heading";
import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/error-state";
import { Breadcrumb, type BreadcrumbItem } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Pagination } from "@/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { ProductCard, ProductCardSkeleton } from "@/components/product/product-card";
import { formatSlugTitle } from "@/lib/utils/format";

interface ProductListingProps {
  products: ProductSummary[];
  meta: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
  facets: ProductFacets;
  basePath: string;
  lockedFilters?: {
    category?: string;
    goal?: string;
    space?: string;
    tradition?: Tradition;
  };
  eyebrow?: string;
  title: string;
  description?: string;
  breadcrumbs: BreadcrumbItem[];
  hasError?: boolean;
}

const SORT_LABELS: Record<ProductSortOption, string> = {
  popular: "Popular",
  newest: "Newest",
  "price-asc": "Price: Low to High",
  "price-desc": "Price: High to Low",
  rating: "Highest Rated",
};

const RATING_OPTIONS = [
  { label: "4.5★ & up", value: 4.5 },
  { label: "4.0★ & up", value: 4 },
];

export function ProductListing({
  products: initialProducts,
  meta: initialMeta,
  facets: initialFacets,
  basePath,
  lockedFilters,
  eyebrow = "Shop",
  title,
  description,
  breadcrumbs,
  hasError = false,
}: ProductListingProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = React.useTransition();

  // Filters, sort, search and paging are applied in the browser from the URL, so the page also
  // works as a static export (no server needed). Without query params the pre-rendered data is used.
  const queryKey = searchParams.toString();
  const [live, setLive] = React.useState<{
    key: string;
    products: ProductSummary[];
    meta: ProductListingProps["meta"];
    facets: ProductFacets;
  } | null>(null);
  React.useEffect(() => {
    if (!queryKey) {
      setLive(null);
      return;
    }
    let cancelled = false;
    const raw: Record<string, string> = {};
    new URLSearchParams(queryKey).forEach((value, key) => {
      raw[key] = value;
    });
    getProducts({
      ...parseProductSearchParams(raw),
      ...lockedFilters,
      pageSize: initialMeta.pageSize,
    }).then((res) => {
      if (!cancelled) {
        setLive({ key: queryKey, products: res.data, meta: res.meta, facets: res.facets });
      }
    });
    return () => {
      cancelled = true;
    };
    // lockedFilters is a fresh object each render; its values are covered by basePath.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryKey, initialMeta.pageSize, basePath]);
  const current = live && live.key === queryKey ? live : null;
  const products = current?.products ?? initialProducts;
  const meta = current?.meta ?? initialMeta;
  const facets = current?.facets ?? initialFacets;
  const isComputing = Boolean(queryKey) && !current;
  const currency = useCurrencyStore((s) => s.currency);

  const [mobileFilterOpen, setMobileFilterOpen] = React.useState(false);
  const [mobileSortOpen, setMobileSortOpen] = React.useState(false);
  const [loadedExtra, setLoadedExtra] = React.useState<ProductSummary[]>([]);
  const [loadedPage, setLoadedPage] = React.useState(meta.page);
  const [loadingMore, setLoadingMore] = React.useState(false);

  // Reset appended "load more" items when server props change
  React.useEffect(() => {
    setLoadedExtra([]);
    setLoadedPage(meta.page);
  }, [products, meta.page]);

  const currentParams = React.useMemo(() => {
    const raw: Record<string, string | undefined> = {};
    searchParams.forEach((value, key) => {
      raw[key] = value;
    });
    return parseProductSearchParams(raw);
  }, [searchParams]);

  const [priceDraft, setPriceDraft] = React.useState<[number, number]>([
    currentParams.minPrice ?? 0,
    currentParams.maxPrice ?? facets.maxPricePaise,
  ]);

  React.useEffect(() => {
    setPriceDraft([
      currentParams.minPrice ?? 0,
      currentParams.maxPrice ?? facets.maxPricePaise,
    ]);
  }, [currentParams.minPrice, currentParams.maxPrice, facets.maxPricePaise]);

  const applyParams = React.useCallback(
    (patch: Partial<ProductFilterParams>, resetPage = true) => {
      const next: ProductFilterParams = {
        ...currentParams,
        ...patch,
        page: resetPage ? 1 : (patch.page ?? currentParams.page),
      };
      if (next.maxPrice !== undefined && next.maxPrice >= facets.maxPricePaise) {
        next.maxPrice = undefined;
      }
      if (next.minPrice !== undefined && next.minPrice <= 0) {
        next.minPrice = undefined;
      }
      const url = buildProductFilterUrl(basePath, next);
      startTransition(() => {
        router.push(url, { scroll: false });
      });
    },
    [currentParams, basePath, facets.maxPricePaise, router]
  );

  const clearAll = React.useCallback(() => {
    const keepQuery = basePath === "/search" && currentParams.q ? { q: currentParams.q } : {};
    const url = buildProductFilterUrl(basePath, keepQuery);
    startTransition(() => {
      router.push(url, { scroll: false });
    });
  }, [basePath, currentParams.q, router]);

  const handleLoadMore = async () => {
    if (loadedPage >= meta.totalPages || loadingMore) return;
    setLoadingMore(true);
    try {
      const nextPage = loadedPage + 1;
      const res = await getProducts({
        ...currentParams,
        ...lockedFilters,
        page: nextPage,
        pageSize: meta.pageSize,
      });
      setLoadedExtra((prev) => [...prev, ...res.data]);
      setLoadedPage(nextPage);
    } finally {
      setLoadingMore(false);
    }
  };

  // Build active filter chips
  const activeChips: Array<{ key: string; label: string; onRemove: () => void }> = [];
  if (currentParams.tradition && !lockedFilters?.tradition) {
    activeChips.push({
      key: "tradition",
      label: `Tradition: ${TRADITION_META[currentParams.tradition].label}`,
      onRemove: () => applyParams({ tradition: undefined }),
    });
  }
  if (currentParams.goal && !lockedFilters?.goal) {
    activeChips.push({
      key: "goal",
      label: `Goal: ${formatSlugTitle(currentParams.goal)}`,
      onRemove: () => applyParams({ goal: undefined }),
    });
  }
  if (currentParams.space && !lockedFilters?.space) {
    activeChips.push({
      key: "space",
      label: `Space: ${formatSlugTitle(currentParams.space)}`,
      onRemove: () => applyParams({ space: undefined }),
    });
  }
  if (currentParams.material) {
    activeChips.push({
      key: "material",
      label: `Material: ${currentParams.material}`,
      onRemove: () => applyParams({ material: undefined }),
    });
  }
  if (currentParams.inStock) {
    activeChips.push({
      key: "inStock",
      label: "In Stock Only",
      onRemove: () => applyParams({ inStock: undefined }),
    });
  }
  if (currentParams.minRating !== undefined) {
    activeChips.push({
      key: "rating",
      label: `${currentParams.minRating}★ & up`,
      onRemove: () => applyParams({ minRating: undefined }),
    });
  }
  if (currentParams.minPrice !== undefined || currentParams.maxPrice !== undefined) {
    activeChips.push({
      key: "price",
      label: `${formatMoney(currentParams.minPrice ?? 0, currency)} – ${formatMoney(
        currentParams.maxPrice ?? facets.maxPricePaise,
        currency
      )}`,
      onRemove: () => applyParams({ minPrice: undefined, maxPrice: undefined }),
    });
  }

  const displayedProducts = [...products, ...loadedExtra];

  const filterSidebarContent = (
    <div className="space-y-6">
      {/* Tradition */}
      {!lockedFilters?.tradition && (
        <div className="space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-gold-dark">
            Tradition
          </p>
          <div className="flex flex-wrap gap-1.5">
            {facets.traditions.map((t) => {
              const selected = currentParams.tradition === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => applyParams({ tradition: selected ? undefined : t })}
                  className={cn(
                    "rounded-pill border px-3 py-1 text-xs font-medium transition-colors",
                    selected
                      ? "border-brand-green bg-brand-green text-brand-bg"
                      : "border-brand-border bg-brand-surface text-brand-text hover:border-brand-gold"
                  )}
                >
                  {TRADITION_META[t].label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Life Goal */}
      {!lockedFilters?.goal && (
        <div className="space-y-2.5 border-t border-brand-border pt-5">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-gold-dark">
            Life Goal
          </p>
          <div className="flex flex-wrap gap-1.5">
            {facets.goals.map((g) => {
              const selected = currentParams.goal === g;
              return (
                <button
                  key={g}
                  type="button"
                  onClick={() => applyParams({ goal: selected ? undefined : g })}
                  className={cn(
                    "rounded-pill border px-3 py-1 text-xs font-medium transition-colors",
                    selected
                      ? "border-brand-green bg-brand-green text-brand-bg"
                      : "border-brand-border bg-brand-surface text-brand-text hover:border-brand-gold"
                  )}
                >
                  {formatSlugTitle(g)}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Space */}
      {!lockedFilters?.space && (
        <div className="space-y-2.5 border-t border-brand-border pt-5">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-gold-dark">
            Space
          </p>
          <div className="flex flex-wrap gap-1.5">
            {facets.spaces.map((s) => {
              const selected = currentParams.space === s;
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => applyParams({ space: selected ? undefined : s })}
                  className={cn(
                    "rounded-pill border px-3 py-1 text-xs font-medium transition-colors",
                    selected
                      ? "border-brand-green bg-brand-green text-brand-bg"
                      : "border-brand-border bg-brand-surface text-brand-text hover:border-brand-gold"
                  )}
                >
                  {formatSlugTitle(s)}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Price Range */}
      <div className="space-y-3 border-t border-brand-border pt-5">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-gold-dark">
            Price Range
          </p>
          <span className="text-xs font-medium tabular-nums text-brand-text">
            {formatMoney(priceDraft[0], currency)} – {formatMoney(priceDraft[1], currency)}
          </span>
        </div>
        <Slider
          min={0}
          max={facets.maxPricePaise}
          step={10000}
          value={priceDraft}
          onValueChange={(vals) => setPriceDraft([vals[0] ?? 0, vals[1] ?? facets.maxPricePaise])}
          onValueCommit={(vals) =>
            applyParams({
              minPrice: vals[0] ?? 0,
              maxPrice: vals[1] ?? facets.maxPricePaise,
            })
          }
          aria-label="Filter by price range"
        />
      </div>

      {/* Material */}
      <div className="space-y-2.5 border-t border-brand-border pt-5">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-gold-dark">
          Material
        </p>
        <div className="space-y-2">
          {facets.materials.map((mat) => {
            const selected = currentParams.material === mat;
            return (
              <label key={mat} className="flex cursor-pointer items-center gap-2.5 text-sm">
                <Checkbox
                  checked={selected}
                  onCheckedChange={(checked) =>
                    applyParams({ material: checked === true ? mat : undefined })
                  }
                />
                <span className="text-brand-text">{mat}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Availability & Rating */}
      <div className="space-y-3 border-t border-brand-border pt-5">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-gold-dark">
          Availability &amp; Rating
        </p>
        <label className="flex cursor-pointer items-center gap-2.5 text-sm">
          <Checkbox
            checked={Boolean(currentParams.inStock)}
            onCheckedChange={(checked) =>
              applyParams({ inStock: checked === true ? true : undefined })
            }
          />
          <span className="text-brand-text">In stock only</span>
        </label>

        <div className="flex flex-wrap gap-1.5 pt-1">
          {RATING_OPTIONS.map((opt) => {
            const selected = currentParams.minRating === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() =>
                  applyParams({ minRating: selected ? undefined : opt.value })
                }
                className={cn(
                  "rounded-pill border px-3 py-1 text-xs font-medium transition-colors",
                  selected
                    ? "border-brand-green bg-brand-green text-brand-bg"
                    : "border-brand-border bg-brand-surface text-brand-text hover:border-brand-gold"
                )}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <section className="py-10 pb-24 sm:py-12 lg:pb-16">
      <Container>
        {breadcrumbs.length > 0 && <Breadcrumb items={breadcrumbs} className="mb-4" />}
        <div className="rounded-2xl border border-brand-border bg-gradient-to-r from-brand-ivory via-brand-cream to-[#F2DFC4] p-6 shadow-soft sm:p-8">
          <SectionHeading
            eyebrow={eyebrow}
            title={basePath === "/search" && currentParams.q ? `Results for "${currentParams.q}"` : title}
            subtitle={description}
          />
        </div>

        {/* Main 2-column layout */}
        <div className="mt-8 flex flex-col gap-8 lg:flex-row">
          {/* Desktop Sidebar */}
          <aside className="hidden w-64 shrink-0 lg:block" aria-label="Product filters">
            <div className="sticky top-32 rounded-card border border-brand-border bg-brand-surface p-5 shadow-soft">
              <div className="mb-4 flex items-center justify-between border-b border-brand-border pb-3">
                <span className="font-serif text-lg font-semibold text-brand-text">Filters</span>
                {activeChips.length > 0 && (
                  <button
                    type="button"
                    onClick={clearAll}
                    className="text-xs font-medium text-brand-green hover:underline"
                  >
                    Clear all
                  </button>
                )}
              </div>
              {filterSidebarContent}
            </div>
          </aside>

          {/* Right Content */}
          <div className="min-w-0 flex-1 space-y-6">
            {/* Top Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-brand-border bg-brand-surface px-4 py-3 shadow-soft">
              <p className="text-sm text-brand-muted">
                Showing <span className="font-semibold text-brand-text">{displayedProducts.length}</span> of{" "}
                <span className="font-semibold text-brand-text">{meta.total}</span> products
              </p>

              <div className="hidden items-center gap-2 lg:flex">
                <span className="text-xs font-medium text-brand-muted">Sort by:</span>
                <Select
                  value={currentParams.sort ?? "popular"}
                  onValueChange={(val) => applyParams({ sort: val as ProductSortOption })}
                >
                  <SelectTrigger className="h-9 w-48" aria-label="Sort products">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.keys(SORT_LABELS) as ProductSortOption[]).map((key) => (
                      <SelectItem key={key} value={key}>
                        {SORT_LABELS[key]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Active Filter Chips */}
            {activeChips.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {activeChips.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={chip.onRemove}
                    className="inline-flex items-center gap-1.5 rounded-pill border border-brand-gold/40 bg-brand-ivory px-3 py-1 text-xs font-medium text-brand-text transition-colors hover:border-brand-green"
                  >
                    <span>{chip.label}</span>
                    <X className="h-3 w-3 text-brand-muted" aria-hidden />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={clearAll}
                  className="px-2 text-xs font-medium text-brand-green hover:underline"
                >
                  Clear all
                </button>
              </div>
            )}

            {/* Grid / States */}
            {hasError ? (
              <ErrorState
                title="Could not load products"
                description="Please try refreshing the listing."
                onRetry={() => router.refresh()}
              />
            ) : isPending || isComputing ? (
              <div className="grid grid-cols-1 gap-5 min-[360px]:grid-cols-2 md:grid-cols-3">
                {Array.from({ length: 6 }, (_, i) => (
                  <ProductCardSkeleton key={i} />
                ))}
              </div>
            ) : displayedProducts.length === 0 ? (
              <EmptyState
                title="No matching products found"
                description="Try removing one or more filters, or explore our curated collections and Kit Builder."
                action={
                  <div className="flex flex-wrap justify-center gap-3">
                    <Button variant="primary" onClick={clearAll}>
                      Clear All Filters
                    </Button>
                    <Button asChild variant="secondary">
                      <Link href="/kit-builder">Build a Personal Kit</Link>
                    </Button>
                  </div>
                }
              />
            ) : (
              <>
                <div className="grid grid-cols-1 gap-5 min-[360px]:grid-cols-2 md:grid-cols-3">
                  {displayedProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {/* Load More + Pagination */}
                <div className="flex flex-col items-center gap-4 pt-4">
                  {loadedPage < meta.totalPages && (
                    <Button
                      variant="secondary"
                      onClick={handleLoadMore}
                      disabled={loadingMore}
                    >
                      {loadingMore ? "Loading..." : "Load More Products"}
                    </Button>
                  )}

                  <Pagination
                    page={meta.page}
                    totalPages={meta.totalPages}
                    onPageChange={(nextPage) => applyParams({ page: nextPage }, false)}
                  />
                </div>
              </>
            )}
          </div>
        </div>
      </Container>

      {/* Mobile Sticky Filter/Sort Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-brand-border bg-brand-bg/95 px-4 py-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] lg:hidden">
        <div className="mx-auto grid max-w-md grid-cols-2 gap-3">
          <Button
            variant="secondary"
            onClick={() => setMobileFilterOpen(true)}
            className="w-full"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filter{activeChips.length > 0 ? ` (${activeChips.length})` : ""}
          </Button>
          <Button
            variant="secondary"
            onClick={() => setMobileSortOpen(true)}
            className="w-full"
          >
            <ArrowUpDown className="h-4 w-4" />
            Sort
          </Button>
        </div>
      </div>

      {/* Mobile Filter Bottom Sheet */}
      <Sheet open={mobileFilterOpen} onOpenChange={setMobileFilterOpen}>
        <SheetContent side="bottom" className="max-h-[85vh] overflow-y-auto rounded-t-card">
          <SheetHeader className="mb-4 border-b border-brand-border pb-3">
            <SheetTitle>Filter Products</SheetTitle>
            <SheetDescription>Refine by tradition, goal, space, or budget.</SheetDescription>
          </SheetHeader>
          {filterSidebarContent}
          <div className="mt-6 flex gap-3 border-t border-brand-border pt-4">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => {
                clearAll();
                setMobileFilterOpen(false);
              }}
            >
              Clear All
            </Button>
            <Button
              variant="primary"
              className="flex-1"
              onClick={() => setMobileFilterOpen(false)}
            >
              Show {meta.total} Results
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      {/* Mobile Sort Bottom Sheet */}
      <Sheet open={mobileSortOpen} onOpenChange={setMobileSortOpen}>
        <SheetContent side="bottom" className="rounded-t-card">
          <SheetHeader className="mb-4 border-b border-brand-border pb-3">
            <SheetTitle>Sort By</SheetTitle>
          </SheetHeader>
          <div className="space-y-2 pb-4">
            {(Object.keys(SORT_LABELS) as ProductSortOption[]).map((key) => {
              const active = (currentParams.sort ?? "popular") === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    applyParams({ sort: key });
                    setMobileSortOpen(false);
                  }}
                  className={cn(
                    "flex w-full items-center justify-between rounded-card border px-4 py-3 text-left text-sm font-medium",
                    active
                      ? "border-brand-green bg-brand-ivory text-brand-green"
                      : "border-brand-border bg-brand-surface text-brand-text"
                  )}
                >
                  <span>{SORT_LABELS[key]}</span>
                  {active && <span className="text-xs">Selected</span>}
                </button>
              );
            })}
          </div>
        </SheetContent>
      </Sheet>
    </section>
  );
}
