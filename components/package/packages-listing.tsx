"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils/cn";
import type {
  GoalInfo,
  PackageCollectionInfo,
  PackageSummary,
} from "@/lib/types/catalog";
import { TRADITIONS, TRADITION_META, type Tradition } from "@/lib/types/tradition";
import { Container } from "@/components/common/container";
import { SectionHeading } from "@/components/common/section-heading";
import { EmptyState } from "@/components/common/empty-state";
import { Breadcrumb, type BreadcrumbItem } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PackagesGridCard } from "@/components/package/packages-grid-card";

interface PackagesListingProps {
  packages: PackageSummary[];
  collections: PackageCollectionInfo[];
  goals: GoalInfo[];
  basePath: string;
  lockedCollection?: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  breadcrumbs: BreadcrumbItem[];
}

export function PackagesListing({
  packages: allPackages,
  collections,
  goals,
  basePath,
  lockedCollection,
  eyebrow,
  title,
  subtitle,
  breadcrumbs,
}: PackagesListingProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = React.useTransition();

  const activeCollection =
    lockedCollection ?? searchParams.get("collection") ?? "all";
  const activeGoal = searchParams.get("goal") ?? "all";
  const activeTradition = searchParams.get("tradition") ?? "all";
  const activeBudget = searchParams.get("budget") ?? "all";
  const activeBox = searchParams.get("box") ?? "all";

  // Filtering runs in the browser from the URL, so the page also works as a static export.
  const packages = React.useMemo(() => {
    const budget = Number(activeBudget);
    return allPackages.filter(
      (p) =>
        (activeCollection === "all" || p.collectionSlug === activeCollection) &&
        (activeGoal === "all" || p.goals.includes(activeGoal)) &&
        (activeTradition === "all" || p.tradition === activeTradition) &&
        (activeBudget === "all" || !Number.isFinite(budget) || p.pricePaise <= budget) &&
        (activeBox === "all" || p.boxTypes.includes(activeBox as PackageSummary["boxTypes"][number]))
    );
  }, [allPackages, activeCollection, activeGoal, activeTradition, activeBudget, activeBox]);

  const updateFilter = (key: string, value: string) => {
    const sp = new URLSearchParams(searchParams.toString());
    if (!value || value === "all") {
      sp.delete(key);
    } else {
      sp.set(key, value);
    }
    const qs = sp.toString();
    startTransition(() => {
      router.push(qs ? `${basePath}?${qs}` : basePath, { scroll: false });
    });
  };

  const clearFilters = () => {
    startTransition(() => {
      router.push(basePath, { scroll: false });
    });
  };

  const hasFilters =
    (!lockedCollection && activeCollection !== "all") ||
    activeGoal !== "all" ||
    activeTradition !== "all" ||
    activeBudget !== "all" ||
    activeBox !== "all";

  return (
    <section className="py-10 sm:py-14">
      <Container className="space-y-8">
        <Breadcrumb items={breadcrumbs} />

        <div className="rounded-card border border-brand-border bg-brand-ivory/50 p-6 shadow-soft sm:p-10">
          <SectionHeading eyebrow={eyebrow} title={title} subtitle={subtitle} />
        </div>

        {/* 10 Collection Tabs */}
        {!lockedCollection && (
          <div
            role="tablist"
            aria-label="Package collections"
            className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeCollection === "all"}
              onClick={() => updateFilter("collection", "all")}
              className={cn(
                "shrink-0 rounded-pill border px-4 py-1.5 text-xs font-medium transition-colors",
                activeCollection === "all"
                  ? "border-brand-green bg-brand-green text-brand-bg"
                  : "border-brand-border bg-brand-surface text-brand-text hover:border-brand-gold"
              )}
            >
              All Collections
            </button>
            {collections.map((col) => {
              const selected = activeCollection === col.slug;
              return (
                <button
                  key={col.slug}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => updateFilter("collection", col.slug)}
                  className={cn(
                    "shrink-0 rounded-pill border px-4 py-1.5 text-xs font-medium transition-colors",
                    selected
                      ? "border-brand-green bg-brand-green text-brand-bg"
                      : "border-brand-border bg-brand-surface text-brand-text hover:border-brand-gold"
                  )}
                >
                  {col.tabLabel}
                </button>
              );
            })}
          </div>
        )}

        {/* Filter Bar */}
        <div className="grid grid-cols-1 gap-3 rounded-card border border-brand-border bg-brand-surface p-4 shadow-soft sm:grid-cols-2 lg:grid-cols-5">
          <Select value={activeGoal} onValueChange={(v) => updateFilter("goal", v)}>
            <SelectTrigger aria-label="Filter by goal">
              <SelectValue placeholder="Life Goal" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Goals</SelectItem>
              {goals.map((g) => (
                <SelectItem key={g.slug} value={g.slug}>
                  {g.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={activeTradition}
            onValueChange={(v) => updateFilter("tradition", v)}
          >
            <SelectTrigger aria-label="Filter by tradition">
              <SelectValue placeholder="Tradition" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Traditions</SelectItem>
              {TRADITIONS.map((t: Tradition) => (
                <SelectItem key={t} value={t}>
                  {TRADITION_META[t].label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={activeBudget} onValueChange={(v) => updateFilter("budget", v)}>
            <SelectTrigger aria-label="Filter by budget">
              <SelectValue placeholder="Budget" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Any Budget</SelectItem>
              <SelectItem value="300000">Under ₹3,000</SelectItem>
              <SelectItem value="400000">Under ₹4,000</SelectItem>
              <SelectItem value="500000">Under ₹5,000</SelectItem>
            </SelectContent>
          </Select>

          <Select value={activeBox} onValueChange={(v) => updateFilter("box", v)}>
            <SelectTrigger aria-label="Filter by box type">
              <SelectValue placeholder="Box Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Box Types</SelectItem>
              <SelectItem value="STANDARD">Standard Box</SelectItem>
              <SelectItem value="PREMIUM">Premium Box</SelectItem>
              <SelectItem value="LUXURY">Luxury Box</SelectItem>
            </SelectContent>
          </Select>

          <div className="flex items-center justify-between gap-2 lg:justify-end">
            <span className="text-xs text-brand-muted">
              {packages.length} {packages.length === 1 ? "package" : "packages"}
            </span>
            {hasFilters && (
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                Clear all
              </Button>
            )}
          </div>
        </div>

        {/* Grid */}
        {packages.length === 0 ? (
          <EmptyState
            title="No packages match these filters"
            description="Try resetting one of the filters or browsing all 10 collections."
            action={
              <Button variant="primary" onClick={clearFilters}>
                Reset Filters
              </Button>
            }
          />
        ) : (
          <div
            className={cn(
              "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
              isPending && "opacity-60 transition-opacity"
            )}
          >
            {packages.map((pkg) => (
              <PackagesGridCard key={pkg.id} pkg={pkg} />
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}
