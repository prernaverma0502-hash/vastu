"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Building2,
  Coins,
  Compass,
  Flower2,
  Gift,
  Globe,
  Heart,
  Home,
  Leaf,
  Moon,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import type {
  GoalInfo,
  PackageCollectionInfo,
  PackageSummary,
} from "@/lib/types/catalog";
import { TRADITION_META, type Tradition } from "@/lib/types/tradition";
import { formatMoney, type CurrencyCode } from "@/lib/utils/money";
import { useCurrencyStore } from "@/lib/stores/currency-store";
import { usePackagesStore } from "@/lib/stores/packages-store";
import { Container } from "@/components/common/container";
import { EmptyState } from "@/components/common/empty-state";
import { Breadcrumb, type BreadcrumbItem } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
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
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { getPackageRating } from "@/components/package/packages-grid-card";
import { PackagesSlipCard } from "@/components/package/packages-slip-card";

interface PackagesPageViewProps {
  packages: PackageSummary[];
  collections: PackageCollectionInfo[];
  goals: GoalInfo[];
  basePath: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  breadcrumbs: BreadcrumbItem[];
}

type SortOption =
  | "bestselling"
  | "price-asc"
  | "price-desc"
  | "discount-desc"
  | "rating-desc";

const COLLECTION_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  "vastu-home-harmony": Home,
  "office-business": Building2,
  "wealth-prosperity": Coins,
  "hindu-sacred": Sparkles,
  "jain-sikh": Compass,
  "islamic-harmony": Moon,
  "buddhist-mindfulness": Flower2,
  "christian-jewish-global": Globe,
  "wellness-calm": Leaf,
  "relationships-family": Heart,
};

const MIN_PRICE_PAISE = 100000; // ₹1,000
const DEFAULT_MAX_PRICE_PAISE = 1200000; // ₹12,000

const COMBO_SHOWCASE_CARDS = [
  {
    eyebrow: "VASTU & PUJA SETS",
    title: "Combos under ₹2,999",
    subtitle: "Free Delivery · Easy Returns",
    cta: "Shop under ₹2,999",
    href: "/packages?budget=300000#packages-catalog",
    bgClass: "from-[#681C2B] to-[#4B101B]",
    items: [
      { img: "/images/products/copper-vastu-pyramid.webp", name: "Copper Vastu Pyramid", href: "/product/copper-vastu-pyramid" },
      { img: "/images/products/brass-vastu-tortoise.webp", name: "Brass Vastu Tortoise", href: "/product/brass-vastu-tortoise" },
      { img: "/images/products/crystal-ball.webp", name: "Crystal Ball", href: "/product/crystal-ball" },
      { img: "/images/products/brass-tea-light-diya.webp", name: "Brass Tea Light Diya", href: "/product/brass-tea-light-diya" },
    ],
  },
  {
    eyebrow: "ABUNDANCE & OFFICE",
    title: "Starting ₹1,899",
    subtitle: "Up to 25% OFF on Bundles",
    cta: "Explore Value Sets",
    href: "/packages?sort=price-asc#packages-catalog",
    bgClass: "from-[#8C5A1E] to-[#5B380E]",
    items: [
      { img: "/images/products/brass-wealth-bowl-raw.jpg", name: "Brass Wealth Bowl", href: "/product/brass-wealth-bowl" },
      { img: "/images/products/citrine-bracelet.webp", name: "Citrine Bracelet", href: "/product/citrine-bracelet" },
      { img: "/images/products/chinese-lucky-coins.webp", name: "Chinese Lucky Coins", href: "/product/chinese-lucky-coins" },
      { img: "/images/products/lucky-bamboo.webp", name: "Lucky Bamboo", href: "/product/lucky-bamboo" },
    ],
  },
  {
    eyebrow: "FESTIVE GIFTING",
    title: "Up to 25% OFF",
    subtitle: "Ready-to-Gift Harmony Boxes",
    cta: "View Top Discounts",
    href: "/packages?sort=discount-desc#packages-catalog",
    bgClass: "from-[#7A2635] to-[#4B101B]",
    items: [
      { img: "/images/products/rose-quartz-sphere.webp", name: "Polished Rose Quartz Sphere", href: "/product/rose-quartz-sphere" },
      { img: "/images/products/brass-tree-of-life-art.webp", name: "Brass Tree of Life Wall Art", href: "/product/brass-tree-of-life-art" },
      { img: "/images/products/amethyst-cluster-geode.webp", name: "Natural Amethyst Cluster", href: "/product/amethyst-cluster-geode" },
      { img: "/images/products/shri-yantra.webp", name: "Shri Yantra", href: "/product/shri-yantra" },
    ],
  },
  {
    eyebrow: "CUSTOMIZE YOUR BOX",
    title: "Build Your Combo",
    subtitle: "Pick items · Tradition-Safe",
    cta: "Build a Kit →",
    href: "/kit-builder",
    bgClass: "from-[#5A1826] to-[#3A0C16]",
    items: [
      { img: "/images/products/mindful-gratitude-journal.webp", name: "Gratitude & Intention Journal", href: "/product/mindful-gratitude-journal" },
      { img: "/images/products/meditation-mat.webp", name: "Meditation Mat", href: "/product/meditation-mat" },
      { img: "/images/products/bodhi-seed-mala.webp", name: "Bodhi Seed Mala", href: "/product/bodhi-seed-mala" },
      { img: "/images/products/prayer-wheel.webp", name: "Prayer Wheel", href: "/product/prayer-wheel" },
    ],
  },
] as const;

export function PackagesPageView({
  packages: initialPackages,
  collections,
  goals,
  basePath,
  eyebrow,
  title,
  subtitle,
  breadcrumbs,
}: PackagesPageViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = React.useTransition();
  const [mobileFiltersOpen, setMobileFiltersOpen] = React.useState(false);

  const storeCurrency = useCurrencyStore((s) => s.currency);
  const storePackages = usePackagesStore((s) => s.packages);
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => {
    setMounted(true);
  }, []);
  const activeCurrency: CurrencyCode = mounted ? storeCurrency : "INR";

  // Show only published & active packages from live store once hydrated
  const allPackages = React.useMemo(() => {
    if (!mounted) return initialPackages;
    return storePackages.filter((p) => p.status === "PUBLISHED" && p.isActive);
  }, [initialPackages, mounted, storePackages]);

  const MAX_PRICE_PAISE = React.useMemo(() => {
    const highest = allPackages.reduce((max, p) => Math.max(max, p.pricePaise), 600000);
    return Math.max(DEFAULT_MAX_PRICE_PAISE, Math.ceil(highest / 100000) * 100000);
  }, [allPackages]);

  // URL-synced filters (preserves existing ?collection=&goal=&tradition=&budget=&box= routes)
  const activeCollection = searchParams.get("collection") ?? "all";
  const activeGoal = searchParams.get("goal") ?? "all";
  const activeTradition = searchParams.get("tradition") ?? "all";
  const activeBudgetParam = searchParams.get("budget") ?? "all";
  const activeBox = searchParams.get("box") ?? "all";
  const activeItems = searchParams.get("items") ?? "all";
  const activeAvailability = searchParams.get("availability") ?? "all";
  const activeSort = (searchParams.get("sort") as SortOption | null) ?? "bestselling";

  const parsedBudget =
    activeBudgetParam !== "all" && Number.isFinite(Number(activeBudgetParam))
      ? Math.min(MAX_PRICE_PAISE, Math.max(MIN_PRICE_PAISE, Number(activeBudgetParam)))
      : MAX_PRICE_PAISE;

  const [sliderBudget, setSliderBudget] = React.useState<number>(parsedBudget);

  React.useEffect(() => {
    setSliderBudget(parsedBudget);
  }, [parsedBudget]);

  // Available traditions from the package catalog
  const availableTraditions = React.useMemo(() => {
    const set = new Set<Tradition>();
    for (const pkg of allPackages) {
      set.add(pkg.tradition);
    }
    return Array.from(set);
  }, [allPackages]);

  const updateFilter = React.useCallback(
    (key: string, value: string) => {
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
    },
    [basePath, router, searchParams]
  );

  const clearFilters = React.useCallback(() => {
    setSliderBudget(MAX_PRICE_PAISE);
    startTransition(() => {
      router.push(basePath, { scroll: false });
    });
  }, [basePath, router]);

  // Filter & sort packages
  const packages = React.useMemo(() => {
    const budget = Number(activeBudgetParam);
    const filtered = allPackages.filter((p) => {
      if (activeCollection !== "all" && p.collectionSlug !== activeCollection) return false;
      if (activeGoal !== "all" && !p.goals.includes(activeGoal)) return false;
      if (activeTradition !== "all" && p.tradition !== activeTradition) return false;
      if (activeBudgetParam !== "all" && Number.isFinite(budget) && p.pricePaise > budget) {
        return false;
      }
      if (
        activeBox !== "all" &&
        !p.boxTypes.includes(activeBox as PackageSummary["boxTypes"][number])
      ) {
        return false;
      }
      if (activeItems === "4-5" && (p.itemCount < 4 || p.itemCount > 5)) return false;
      if (activeItems === "6+" && p.itemCount < 6) return false;
      if (activeAvailability === "bestsellers" && !p.isBestseller) return false;
      return true;
    });

    const sorted = filtered.slice();
    sorted.sort((a, b) => {
      switch (activeSort) {
        case "price-asc":
          return a.pricePaise - b.pricePaise;
        case "price-desc":
          return b.pricePaise - a.pricePaise;
        case "discount-desc": {
          const da =
            a.compareAtPaise > a.pricePaise
              ? (a.compareAtPaise - a.pricePaise) / a.compareAtPaise
              : 0;
          const db =
            b.compareAtPaise > b.pricePaise
              ? (b.compareAtPaise - b.pricePaise) / b.compareAtPaise
              : 0;
          return db - da;
        }
        case "rating-desc":
          return getPackageRating(b).rating - getPackageRating(a).rating;
        case "bestselling":
        default: {
          const da = (a as { isDemoSample?: boolean }).isDemoSample ? 1 : 0;
          const db = (b as { isDemoSample?: boolean }).isDemoSample ? 1 : 0;
          if (db !== da) return db - da;
          const ba = a.isBestseller ? 1 : 0;
          const bb = b.isBestseller ? 1 : 0;
          if (bb !== ba) return bb - ba;
          return a.number - b.number;
        }
      }
    });

    return sorted;
  }, [
    allPackages,
    activeCollection,
    activeGoal,
    activeTradition,
    activeBudgetParam,
    activeBox,
    activeItems,
    activeAvailability,
    activeSort,
  ]);

  const activeFilterCount =
    (activeCollection !== "all" ? 1 : 0) +
    (activeGoal !== "all" ? 1 : 0) +
    (activeTradition !== "all" ? 1 : 0) +
    (activeBudgetParam !== "all" ? 1 : 0) +
    (activeBox !== "all" ? 1 : 0) +
    (activeItems !== "all" ? 1 : 0) +
    (activeAvailability !== "all" ? 1 : 0);

  const hasFilters = activeFilterCount > 0;

  const scrollToCatalog = () => {
    const el = document.getElementById("packages-catalog");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const renderFilterContent = () => (
    <div className="space-y-2">
      <Accordion
        type="multiple"
        defaultValue={["price", "goal", "tradition"]}
        className="w-full"
      >
        {/* Price Range */}
        <AccordionItem value="price" className="border-brand-border/80">
          <AccordionTrigger className="py-3 font-sans text-sm font-semibold text-brand-text hover:no-underline">
            Price Range
          </AccordionTrigger>
          <AccordionContent className="space-y-3 pb-4 pt-1">
            <Slider
              min={MIN_PRICE_PAISE}
              max={MAX_PRICE_PAISE}
              step={10000}
              value={[sliderBudget]}
              onValueChange={(vals) => {
                const next = vals[0] ?? MAX_PRICE_PAISE;
                setSliderBudget(next);
              }}
              onValueCommit={(vals) => {
                const next = vals[0] ?? MAX_PRICE_PAISE;
                updateFilter("budget", next >= MAX_PRICE_PAISE ? "all" : String(next));
              }}
              aria-label="Maximum package price"
            />
            <div className="flex items-center justify-between text-xs font-medium text-brand-muted">
              <span>{formatMoney(MIN_PRICE_PAISE, activeCurrency)}</span>
              <span className="rounded-md bg-brand-ivory px-2 py-0.5 font-semibold text-brand-green-dark">
                Up to {formatMoney(sliderBudget, activeCurrency)}
              </span>
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Goal / Purpose */}
        <AccordionItem value="goal" className="border-brand-border/80">
          <AccordionTrigger className="py-3 font-sans text-sm font-semibold text-brand-text hover:no-underline">
            Goal / Purpose
          </AccordionTrigger>
          <AccordionContent className="space-y-1.5 pb-3 pt-1">
            <FilterOptionButton
              label="All Goals"
              active={activeGoal === "all"}
              onClick={() => updateFilter("goal", "all")}
            />
            {goals.map((g) => (
              <FilterOptionButton
                key={g.slug}
                label={g.name}
                active={activeGoal === g.slug}
                onClick={() => updateFilter("goal", g.slug)}
              />
            ))}
          </AccordionContent>
        </AccordionItem>

        {/* Tradition */}
        <AccordionItem value="tradition" className="border-brand-border/80">
          <AccordionTrigger className="py-3 font-sans text-sm font-semibold text-brand-text hover:no-underline">
            Tradition
          </AccordionTrigger>
          <AccordionContent className="space-y-1.5 pb-3 pt-1">
            <FilterOptionButton
              label="All Traditions"
              active={activeTradition === "all"}
              onClick={() => updateFilter("tradition", "all")}
            />
            {availableTraditions.map((t) => (
              <FilterOptionButton
                key={t}
                label={`${TRADITION_META[t].symbol} ${TRADITION_META[t].label}`}
                active={activeTradition === t}
                onClick={() => updateFilter("tradition", t)}
              />
            ))}
          </AccordionContent>
        </AccordionItem>

        {/* Box Type */}
        <AccordionItem value="box" className="border-brand-border/80">
          <AccordionTrigger className="py-3 font-sans text-sm font-semibold text-brand-text hover:no-underline">
            Box Type
          </AccordionTrigger>
          <AccordionContent className="space-y-1.5 pb-3 pt-1">
            {[
              { value: "all", label: "All Box Types" },
              { value: "STANDARD", label: "Standard Box" },
              { value: "PREMIUM", label: "Premium Keepsake Box" },
              { value: "LUXURY", label: "Luxury Foil Chest" },
            ].map((opt) => (
              <FilterOptionButton
                key={opt.value}
                label={opt.label}
                active={activeBox === opt.value}
                onClick={() => updateFilter("box", opt.value)}
              />
            ))}
          </AccordionContent>
        </AccordionItem>

        {/* Items Count */}
        <AccordionItem value="items" className="border-brand-border/80">
          <AccordionTrigger className="py-3 font-sans text-sm font-semibold text-brand-text hover:no-underline">
            Items Count
          </AccordionTrigger>
          <AccordionContent className="space-y-1.5 pb-3 pt-1">
            {[
              { value: "all", label: "Any Item Count" },
              { value: "4-5", label: "4 – 5 Items" },
              { value: "6+", label: "6+ Items" },
            ].map((opt) => (
              <FilterOptionButton
                key={opt.value}
                label={opt.label}
                active={activeItems === opt.value}
                onClick={() => updateFilter("items", opt.value)}
              />
            ))}
          </AccordionContent>
        </AccordionItem>

        {/* Availability */}
        <AccordionItem value="availability" className="border-b-0">
          <AccordionTrigger className="py-3 font-sans text-sm font-semibold text-brand-text hover:no-underline">
            Availability
          </AccordionTrigger>
          <AccordionContent className="space-y-1.5 pb-2 pt-1">
            {[
              { value: "all", label: "All Packages" },
              { value: "in-stock", label: "Ready to Ship" },
              { value: "bestsellers", label: "Bestsellers Only" },
            ].map((opt) => (
              <FilterOptionButton
                key={opt.value}
                label={opt.label}
                active={activeAvailability === opt.value}
                onClick={() => updateFilter("availability", opt.value)}
              />
            ))}
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      <div className="border-t border-brand-border pt-3">
        <button
          type="button"
          onClick={clearFilters}
          disabled={!hasFilters}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-brand-border bg-brand-bg px-3 py-2 text-xs font-medium text-brand-text transition-colors hover:border-brand-green hover:text-brand-green disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Clear Filters
        </button>
      </div>
    </div>
  );

  return (
    <section className="py-4 sm:py-6">
      <Container className="space-y-4">
        {/* Breadcrumb */}
        <Breadcrumb items={breadcrumbs} />

        {/* Promotional Hero Banner */}
        <div className="relative overflow-hidden rounded-2xl border border-brand-border bg-gradient-to-r from-brand-ivory via-brand-cream to-[#F2DFC4] shadow-soft">
          <div className="grid items-center lg:grid-cols-12">
            {/* Left Copy */}
            <div className="relative z-10 space-y-2.5 p-5 sm:p-6 lg:col-span-7 lg:p-7">
              <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-green-dark">
                {eyebrow}
              </p>
              <h1 className="font-serif text-3xl font-semibold tracking-tight text-brand-text sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
                {title}
              </h1>
              <p className="max-w-xl text-sm leading-relaxed text-brand-muted sm:text-base">
                {subtitle}
              </p>
              <div className="pt-1">
                <Button
                  type="button"
                  onClick={scrollToCatalog}
                  className="inline-flex h-10 items-center gap-2 rounded-pill bg-brand-gold px-6 text-sm font-semibold text-brand-text shadow-sm transition-colors hover:bg-brand-gold-light"
                >
                  Explore Packages
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Right Visual + Discount Seal */}
            <div className="relative h-52 w-full sm:h-64 lg:col-span-5 lg:h-full lg:min-h-[260px]">
              <Image
                src="/images/packages/curated-gift-packages.webp"
                alt="Curated Soul & Harmony gift packages with brass accents and crystals"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 45vw"
                className="object-cover object-center"
              />
              {/* Soft left fade on desktop so text & photo blend harmoniously */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-cream/70 via-transparent to-transparent lg:bg-gradient-to-r lg:from-[#F2DFC4] lg:via-[#F2DFC4]/25 lg:to-transparent"
              />

              {/* Promotional Seal */}
              <div className="absolute right-4 top-4 flex h-20 w-20 flex-col items-center justify-center rounded-full border-2 border-brand-gold bg-brand-green-dark text-center text-white shadow-soft-lg sm:right-6 sm:top-6 sm:h-24 sm:w-24">
                <span className="text-[10px] font-medium uppercase tracking-wider text-brand-gold-light">
                  Up to
                </span>
                <span className="font-serif text-2xl font-bold leading-none sm:text-3xl">
                  25%
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-widest text-brand-gold-light">
                  OFF
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Amazon-Style 4-Box Combo Showcase */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {COMBO_SHOWCASE_CARDS.map((card) => (
            <div
              key={card.title}
              className={cn(
                "flex flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-b p-4 text-white shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:shadow-soft-lg",
                card.bgClass
              )}
            >
              <Link href={card.href} className="group block space-y-1">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-gold-light">
                  {card.eyebrow}
                </p>
                <h2 className="font-serif text-2xl font-bold leading-tight text-white group-hover:text-brand-gold-light transition-colors">
                  {card.title}
                </h2>
                <p className="text-xs text-white/85">{card.subtitle}</p>
              </Link>

              {/* 2x2 Individually Clickable Combo Items */}
              <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-white/10 p-2 backdrop-blur-sm">
                {card.items.map((item) => (
                  <Link
                    key={item.img}
                    href={item.href}
                    title={item.name}
                    aria-label={`View ${item.name}`}
                    className="group/item relative aspect-[4/3] overflow-hidden rounded-lg bg-brand-ivory ring-1 ring-transparent transition-all hover:ring-2 hover:ring-brand-gold"
                  >
                    <Image
                      src={item.img}
                      alt={item.name}
                      fill
                      sizes="(max-width: 640px) 45vw, 140px"
                      className="object-cover transition-transform duration-300 group-hover/item:scale-105"
                    />
                  </Link>
                ))}
              </div>

              <Link
                href={card.href}
                className="group mt-3 flex items-center justify-between text-xs font-semibold text-brand-gold-light hover:underline"
              >
                <span>{card.cta}</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          ))}
        </div>

        {/* Category Navigation with Icons */}
        <div
          id="packages-catalog"
          role="tablist"
          aria-label="Package collections"
          className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeCollection === "all"}
            onClick={() => updateFilter("collection", "all")}
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 rounded-pill border px-4 py-2 text-xs font-medium transition-all",
              activeCollection === "all"
                ? "border-brand-green-dark bg-brand-green-dark text-white shadow-sm"
                : "border-brand-border bg-brand-surface text-brand-text hover:border-brand-gold hover:bg-brand-ivory/60"
            )}
          >
            <Sparkles className="h-3.5 w-3.5" />
            All Collections
          </button>

          {collections.map((col) => {
            const selected = activeCollection === col.slug;
            const Icon = COLLECTION_ICONS[col.slug] ?? Gift;
            return (
              <button
                key={col.slug}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => updateFilter("collection", col.slug)}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-pill border px-3.5 py-2 text-xs font-medium transition-all",
                  selected
                    ? "border-brand-green-dark bg-brand-green-dark text-white shadow-sm"
                    : "border-brand-border bg-brand-surface text-brand-text hover:border-brand-gold hover:bg-brand-ivory/60"
                )}
              >
                <Icon
                  className={cn(
                    "h-3.5 w-3.5 shrink-0",
                    selected ? "text-brand-gold-light" : "text-brand-green"
                  )}
                />
                <span>{col.tabLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Main 2-Column Catalog Area */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
          {/* Desktop Left Sidebar */}
          <aside
            aria-label="Package filters"
            className="hidden w-[250px] shrink-0 rounded-2xl border border-brand-border bg-brand-surface p-4 shadow-soft lg:sticky lg:top-24 lg:block"
          >
            <div className="mb-2 flex items-center justify-between border-b border-brand-border pb-3">
              <h2 className="font-serif text-lg font-semibold text-brand-text">
                Filter Packages
              </h2>
              {hasFilters && (
                <span className="rounded-pill bg-brand-ivory px-2 py-0.5 text-[11px] font-semibold text-brand-green-dark">
                  {activeFilterCount}
                </span>
              )}
            </div>
            {renderFilterContent()}
          </aside>

          {/* Right Product Grid Area */}
          <div className="min-w-0 flex-1 space-y-4">
            {/* Results Count + Mobile Filter Trigger + Sort Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brand-border bg-brand-surface px-4 py-3 shadow-soft">
              <div className="flex items-center gap-3">
                {/* Tablet & Mobile Filters Drawer */}
                <Sheet open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
                  <SheetTrigger asChild>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      className="inline-flex items-center gap-1.5 border border-brand-border bg-brand-bg lg:hidden"
                    >
                      <SlidersHorizontal className="h-3.5 w-3.5" />
                      Filters
                      {activeFilterCount > 0 && (
                        <span className="ml-0.5 rounded-full bg-brand-green-dark px-1.5 py-0.5 text-[10px] font-semibold text-white">
                          {activeFilterCount}
                        </span>
                      )}
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="left" className="w-[300px] overflow-y-auto bg-brand-surface p-5">
                    <SheetHeader className="mb-3 border-b border-brand-border pb-3">
                      <SheetTitle className="font-serif text-xl text-brand-text">
                        Filter Packages
                      </SheetTitle>
                    </SheetHeader>
                    {renderFilterContent()}
                  </SheetContent>
                </Sheet>

                <p className="text-sm font-semibold text-brand-text">
                  {packages.length} {packages.length === 1 ? "Package" : "Packages"} Found
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-brand-muted">Sort by:</span>
                <Select
                  value={activeSort}
                  onValueChange={(v) => updateFilter("sort", v)}
                >
                  <SelectTrigger
                    aria-label="Sort packages"
                    className="h-9 w-[170px] border-brand-border bg-brand-bg text-xs font-medium"
                  >
                    <SelectValue placeholder="Best Selling" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="bestselling">Best Selling</SelectItem>
                    <SelectItem value="price-asc">Price: Low to High</SelectItem>
                    <SelectItem value="price-desc">Price: High to Low</SelectItem>
                    <SelectItem value="discount-desc">Discount: High to Low</SelectItem>
                    <SelectItem value="rating-desc">Top Rated</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Active Filter Pills */}
            {hasFilters && (
              <div className="flex flex-wrap items-center gap-2">
                {activeGoal !== "all" && (
                  <ActiveFilterChip
                    label={`Goal: ${goals.find((g) => g.slug === activeGoal)?.name ?? activeGoal}`}
                    onClear={() => updateFilter("goal", "all")}
                  />
                )}
                {activeTradition !== "all" && (
                  <ActiveFilterChip
                    label={`Tradition: ${TRADITION_META[activeTradition as Tradition]?.label ?? activeTradition}`}
                    onClear={() => updateFilter("tradition", "all")}
                  />
                )}
                {activeBudgetParam !== "all" && (
                  <ActiveFilterChip
                    label={`Up to ${formatMoney(parsedBudget, activeCurrency)}`}
                    onClear={() => updateFilter("budget", "all")}
                  />
                )}
                {activeBox !== "all" && (
                  <ActiveFilterChip
                    label={`Box: ${activeBox}`}
                    onClear={() => updateFilter("box", "all")}
                  />
                )}
                {activeItems !== "all" && (
                  <ActiveFilterChip
                    label={`Items: ${activeItems}`}
                    onClear={() => updateFilter("items", "all")}
                  />
                )}
                {activeAvailability !== "all" && (
                  <ActiveFilterChip
                    label={activeAvailability === "bestsellers" ? "Bestsellers Only" : "Ready to Ship"}
                    onClear={() => updateFilter("availability", "all")}
                  />
                )}
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-xs font-medium text-brand-green hover:underline"
                >
                  Clear all
                </button>
              </div>
            )}

            {/* 4-Column Responsive Grid */}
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
                  "grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3",
                  isPending && "opacity-60 transition-opacity"
                )}
              >
                {packages.map((pkg) => (
                  <PackagesSlipCard
                    key={pkg.id}
                    pkg={pkg}
                    activeGoal={activeGoal}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}

function FilterOptionButton({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors",
        active
          ? "bg-brand-ivory font-semibold text-brand-green-dark"
          : "text-brand-muted hover:bg-brand-ivory/50 hover:text-brand-text"
      )}
    >
      <span className="truncate">{label}</span>
      <span
        aria-hidden
        className={cn(
          "h-2 w-2 shrink-0 rounded-full border",
          active
            ? "border-brand-green-dark bg-brand-green-dark"
            : "border-brand-border bg-transparent"
        )}
      />
    </button>
  );
}

function ActiveFilterChip({
  label,
  onClear,
}: {
  label: string;
  onClear: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClear}
      className="inline-flex items-center gap-1 rounded-pill border border-brand-border bg-brand-ivory px-3 py-1 text-xs font-medium text-brand-text transition-colors hover:border-brand-green"
    >
      <span>{label}</span>
      <X className="h-3 w-3 text-brand-muted" />
    </button>
  );
}
