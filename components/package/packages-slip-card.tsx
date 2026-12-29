"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Gift, Heart, ShoppingCart, Star } from "lucide-react";
import { toast } from "sonner";
import productsData from "@/data/products.json";
import { cn } from "@/lib/utils/cn";
import type { PackageSummary, ProductSummary } from "@/lib/types/catalog";
import { formatMoney, type CurrencyCode } from "@/lib/utils/money";
import { useCurrencyStore } from "@/lib/stores/currency-store";
import { useCartStore } from "@/lib/stores/cart-store";
import { useWishlistStore } from "@/lib/stores/wishlist-store";
import { useInventoryStore } from "@/lib/stores/inventory-store";
import type { ManagedPackage } from "@/lib/stores/packages-store";
import { getPackageRating } from "@/components/package/packages-grid-card";
import { LotusDivider, PackageOrnateFrame } from "@/components/package/package-ornate-frame";

const PRODUCT_NAME_BY_ID = new Map(
  (productsData as ProductSummary[]).map((p) => [p.id, p.name])
);

const PRODUCT_IMAGE_BY_ID = new Map(
  (productsData as ProductSummary[])
    .filter((p) => p.images?.[0]?.url && !p.images[0].url.includes("/placeholders/"))
    .map((p) => [p.id, p.images[0]!.url])
);

const PACKAGE_BG_BY_SLUG: Record<string, string> = {
  "retail-shop-vastu-package": "/images/spaces/office.webp",
  "money-attraction-symbolism-package": "/images/collections/wealth-prosperity.webp",
  "jain-navkar-mantra-package": "/images/traditions/jain.webp",
  "eid-celebration-package": "/images/traditions/islamic.webp",
  "tibetan-spiritual-package": "/images/traditions/buddhist.webp",
  "christian-prayer-package": "/images/traditions/christian.webp",
  "positive-thinking-package": "/images/hero/wellness.webp",
  "birthday-blessing-package": "/images/hero/kit-builder.webp",
  "wealth-and-prosperity-kit": "/images/products/brass-wealth-bowl-raw.jpg",
  "office-energy-kit": "/images/products/brass-vastu-tortoise.webp",
  "protection-and-positivity-kit": "/images/products/amethyst-cluster-geode.webp",
  "peace-and-meditation-kit": "/images/products/bodhi-seed-mala.webp",
  "spiritual-starter-kit": "/images/products/shri-yantra.webp",
  "health-and-wellness-kit": "/images/products/meditation-mat.webp",
  "relationship-harmony-kit": "/images/products/brass-tree-of-life-art.webp",
  "premium-vastu-combo": "/images/products/copper-vastu-pyramid.webp",
  "complete-spiritual-gift-box": "/images/hero/vastu.webp",
  "rose-quartz-love-harmony-set": "/images/products/rose-quartz-sphere.webp",
  "study-focus-desk-package": "/images/products/crystal-ball.webp",
};

const GOAL_SLIP_BACKGROUNDS: Record<string, string> = {
  "home-harmony": "/images/packages/slips/home-harmony.jpg",
  wealth: "/images/packages/slips/wealth.jpg",
  business: "/images/packages/slips/business.jpg",
  love: "/images/packages/slips/love.jpg",
  peace: "/images/packages/slips/peace.jpg",
  "student-focus": "/images/packages/slips/student-focus.jpg",
  career: "/images/packages/slips/career.jpg",
  "spiritual-growth": "/images/packages/slips/spiritual-growth.jpg",
};

const FALLBACK_PACKAGE_BG = "/images/packages/curated-gift-packages.webp";

function resolvePackageBackgroundUrl(pkg: PackageSummary, activeGoal?: string): string {
  const mappedBySlug = PACKAGE_BG_BY_SLUG[pkg.slug];
  if (mappedBySlug) return mappedBySlug;

  const ownUrl = pkg.image?.url;
  if (ownUrl && !ownUrl.includes("/placeholders/") && !ownUrl.includes("/posters/")) {
    return ownUrl;
  }

  // Fallback to the hero product photo included inside this package
  const managed = pkg as Partial<ManagedPackage> & { productIds?: string[] };
  const firstProductId = managed.items?.[0]?.productId ?? managed.productIds?.[0];
  const heroProductImg = firstProductId ? PRODUCT_IMAGE_BY_ID.get(firstProductId) : undefined;
  if (heroProductImg) return heroProductImg;

  if (pkg.collectionSlug) {
    return `/images/collections/${pkg.collectionSlug}.webp`;
  }

  const resolvedGoal =
    activeGoal && activeGoal !== "all"
      ? activeGoal
      : pkg.goals[0] ?? "home-harmony";
  return GOAL_SLIP_BACKGROUNDS[resolvedGoal] ?? FALLBACK_PACKAGE_BG;
}

function getSlipBadge(
  pkg: PackageSummary,
  discountPercent: number
): { label: string; className: string } | null {
  const managed = pkg as Partial<ManagedPackage>;
  if (managed.badge === "NONE") return null;
  if (managed.badge === "BESTSELLER" || pkg.isBestseller) {
    return { label: "Bestseller", className: "bg-brand-gold text-brand-text" };
  }
  if (managed.badge === "LIMITED_OFFER" || (!managed.badge && discountPercent >= 21)) {
    return { label: "Limited Offer", className: "bg-[#F8D666] text-brand-text" };
  }
  if (managed.badge === "NEW_ARRIVAL" || (!managed.badge && pkg.number >= 90)) {
    return { label: "New Arrival", className: "bg-brand-cream text-brand-green-dark" };
  }
  return { label: "Popular", className: "bg-brand-gold-light text-brand-text" };
}

interface PackagesSlipCardProps {
  pkg: PackageSummary;
  activeGoal?: string;
  className?: string;
}

/**
 * Vertical Arch Package Slip Card for /packages Main Package Grid.
 * Dynamically switches the vertical arch template background based on active/primary Goal
 * and renders package details inside the warm cream arch center.
 */
export const PackagesSlipCard = React.memo(function PackagesSlipCard({
  pkg,
  activeGoal,
  className,
}: PackagesSlipCardProps) {
  const router = useRouter();
  const storeCurrency = useCurrencyStore((s) => s.currency);
  const addItem = useCartStore((s) => s.addItem);
  const isWishlistedStore = useWishlistStore((s) => s.productIds.includes(pkg.id));
  const toggleWishlist = useWishlistStore((s) => s.toggle);
  const getMaxPackageStock = useInventoryStore((s) => s.getMaxPackageStock);
  const byProductId = useInventoryStore((s) => s.byProductId);

  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => {
    setMounted(true);
  }, []);

  const activeCurrency: CurrencyCode = mounted ? storeCurrency : "INR";
  const isWishlisted = mounted && isWishlistedStore;

  // Resolve single package-specific full-bleed background image
  const resolvedBgUrl = React.useMemo(
    () => resolvePackageBackgroundUrl(pkg, activeGoal),
    [pkg, activeGoal]
  );
  const [bgSrc, setBgSrc] = React.useState(resolvedBgUrl);
  React.useEffect(() => {
    setBgSrc(resolvedBgUrl);
  }, [resolvedBgUrl]);

  const managed = pkg as Partial<ManagedPackage>;
  const availableStock = React.useMemo(() => {
    if (!mounted || !managed.items?.length) return 10;
    const compMax = getMaxPackageStock(managed.items);
    return managed.stockLimit !== null && managed.stockLimit !== undefined
      ? Math.min(compMax, managed.stockLimit)
      : compMax;
  }, [byProductId, getMaxPackageStock, managed.items, managed.stockLimit, mounted]);
  const inStock = availableStock > 0;

  const includedLines = React.useMemo(() => {
    const rawRefs =
      managed.items ??
      ((pkg as { productIds?: string[] }).productIds ?? []).map((productId) => ({
        productId,
        qty: 1,
      }));
    return rawRefs
      .map((ref) => ({
        id: ref.productId,
        name: PRODUCT_NAME_BY_ID.get(ref.productId) ?? ref.productId,
        qty: ref.qty,
      }))
      .filter((x) => Boolean(x.name));
  }, [managed.items, pkg]);

  const { rating, reviewCount } = getPackageRating(pkg);
  const hasDiscount = pkg.compareAtPaise > pkg.pricePaise;
  const discountPercent = hasDiscount
    ? Math.round(((pkg.compareAtPaise - pkg.pricePaise) / pkg.compareAtPaise) * 100)
    : 0;
  const badge = getSlipBadge(pkg, discountPercent);

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const added = toggleWishlist(pkg.id);
    toast.success(added ? "Saved to wishlist" : "Removed from wishlist", {
      description: pkg.name,
    });
  };

  const buildCartInput = () => ({
    id: pkg.id,
    type: "PACKAGE" as const,
    slug: pkg.slug,
    name: `#${String(pkg.number).padStart(2, "0")} ${pkg.name}`,
    boxType: pkg.boxTypes[0] ?? ("STANDARD" as const),
    pricePaise: pkg.pricePaise,
    image: pkg.image.url,
  });

  const handleAddToCart = () => {
    if (!inStock) return;
    addItem(buildCartInput(), 1, { openDrawer: true });
    toast.success("Package added to cart", { description: pkg.name });
  };

  const handleBuyNow = () => {
    if (!inStock) return;
    addItem(buildCartInput(), 1, { openDrawer: false });
    router.push("/checkout");
  };

  const visibleItems = includedLines.slice(0, 3);
  const extraCount = Math.max(0, includedLines.length - visibleItems.length);

  return (
    <article
      className={cn(
        "group relative flex h-full min-w-0 cursor-pointer flex-col overflow-hidden rounded-2xl border border-[#C9A04A]/65 bg-[#FFF9ED] shadow-[0_6px_20px_-6px_rgba(201,160,74,0.28),0_2px_8px_-2px_rgba(104,27,43,0.12)] transition-[transform,border-color,box-shadow] duration-300 ease-luxury hover:-translate-y-1 hover:border-[#C9A04A] hover:ring-2 hover:ring-[#C9A04A]/55 hover:shadow-[0_14px_30px_-6px_rgba(201,160,74,0.42),0_4px_12px_-2px_rgba(104,27,43,0.18)] active:scale-[0.99]",
        className
      )}
    >
      {/* Entire Package Card Wrapped Inside Royal Ornamental Border Frame */}
      <PackageOrnateFrame tradition={pkg.tradition}>
        {/* Top Unobstructed Single Package / Product Image */}
        <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-brand-ivory">
          <Link href={`/packages/${pkg.slug}`} className="block h-full w-full">
            <img
              src={bgSrc}
              alt={`${pkg.name} curated harmony package`}
              loading="lazy"
              decoding="async"
              onError={() => {
                if (bgSrc !== FALLBACK_PACKAGE_BG) {
                  setBgSrc(FALLBACK_PACKAGE_BG);
                }
              }}
              className="h-full w-full object-cover object-center transition-transform duration-700 ease-luxury group-hover:scale-105"
            />
          </Link>

          {/* Subtle Top Edge Scrim for Badge Clarity */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-black/35 to-transparent"
          />

          {/* Luxury Diagonal Antique-Gold Shimmer Sweep on Hover */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            <span className="absolute -inset-y-6 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-[#F8D666]/25 to-transparent opacity-0 transition-[transform,opacity] duration-700 ease-luxury group-hover:translate-x-[340%] group-hover:opacity-100" />
          </div>

          {/* Top-Left Badge */}
          {badge && (
            <span
              className={cn(
                "pointer-events-none absolute left-2.5 top-2.5 z-10 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold tracking-wide shadow-sm ring-1 ring-black/10 transition-transform duration-300 ease-luxury group-hover:scale-[1.04]",
                badge.className
              )}
            >
              {badge.label}
            </span>
          )}

          {/* Top-Right Wishlist Button */}
          <button
            type="button"
            onClick={handleToggleWishlist}
            aria-label={isWishlisted ? `Remove ${pkg.name} from wishlist` : `Save ${pkg.name} to wishlist`}
            aria-pressed={isWishlisted}
            className={cn(
              "absolute right-2.5 top-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-full border bg-[#FFFBF4]/95 shadow-sm transition-[transform,color,border-color] duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold",
              isWishlisted
                ? "border-brand-green text-brand-green"
                : "border-brand-gold/50 text-brand-muted hover:border-brand-gold hover:text-brand-green"
            )}
          >
            <Heart className={cn("h-4 w-4", isWishlisted && "fill-brand-green")} />
          </button>
        </div>

        {/* Unified Warm Ivory Content Body */}
        <div className="relative z-10 flex flex-1 flex-col justify-between gap-1.5 border-t border-[#EAD7A5] bg-[#FFF9ED] px-2.5 pb-2.5 pt-1.5 text-[#240B12]">
          <div className="space-y-1.5">
            {/* Collection Eyebrow + Title + Lotus Divider */}
            <div className="text-center">
              <p className="truncate text-[10px] font-bold uppercase leading-tight tracking-[0.16em] text-[#8F6518]">
                {pkg.collection}
              </p>

              <Link href={`/packages/${pkg.slug}`} className="block">
                <h3 className="line-clamp-1 font-serif text-[17px] font-bold leading-tight tracking-[-0.01em] text-[#240B12] transition-colors group-hover:text-[#681B2B]">
                  {pkg.name}
                </h3>
              </Link>

              <LotusDivider className="mx-auto mt-0.5 max-w-[140px]" />
            </div>

            {/* Compact Included Items Section */}
            <div className="rounded-xl border border-[#D9BE80] bg-white px-2.5 py-1.5 text-left shadow-[0_1px_2px_rgba(104,27,43,0.04)]">
              <div className="mb-1 flex items-center justify-between gap-1.5 border-b border-[#EAD7A5]/80 pb-1">
                <span className="inline-flex min-w-0 items-center gap-1 text-[11.5px] font-bold text-[#240B12]">
                  <Gift className="h-3.5 w-3.5 shrink-0 text-[#9B6F1B]" />
                  <span className="truncate">{pkg.itemCount} Items Included</span>
                </span>
                <span
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold leading-none",
                    inStock
                      ? "border-[#A7D9BA] bg-[#E6F6EC] text-[#11532B]"
                      : "border-[#EEBABA] bg-[#FCE8E8] text-[#8E1C1C]"
                  )}
                >
                  <span
                    aria-hidden
                    className={cn(
                      "h-1.5 w-1.5 rounded-full",
                      inStock ? "bg-[#16733B]" : "bg-[#C43434]"
                    )}
                  />
                  {inStock ? "In Stock" : "Out of Stock"}
                </span>
              </div>

              {visibleItems.length > 0 ? (
                <ul className="space-y-0.5">
                  {visibleItems.map((line) => (
                    <li
                      key={line.id}
                      className="flex items-center justify-between gap-1.5 text-[11.5px] leading-snug text-[#1F1215]"
                    >
                      <span className="flex min-w-0 items-center gap-1.5">
                        <Check className="h-3 w-3 shrink-0 stroke-[2.4] text-[#681B2B]" />
                        <span className="truncate font-medium">{line.name}</span>
                      </span>
                      <span className="shrink-0 text-[11px] font-bold tabular-nums text-[#4A252E]">
                        ×{line.qty}
                      </span>
                    </li>
                  ))}
                  {extraCount > 0 && (
                    <li className="pl-4 pt-0.5 text-[11px] font-bold leading-none text-[#681B2B]">
                      +{extraCount} More Item{extraCount > 1 ? "s" : ""}
                    </li>
                  )}
                </ul>
              ) : (
                <p className="line-clamp-2 text-[11.5px] leading-snug text-[#3D2229]">
                  {pkg.shortDesc}
                </p>
              )}
            </div>
          </div>

          {/* Bottom Rating, Pricing & Dual CTA Buttons */}
          <div className="mt-auto space-y-1.5 border-t border-[#EAD7A5] pt-1.5">
            <div className="flex items-center justify-between gap-2 leading-none">
              <div className="flex items-center gap-1">
                <Star className="h-3.5 w-3.5 fill-[#C9A04A] text-[#C9A04A] transition-transform duration-300 ease-luxury group-hover:scale-110" />
                <span className="text-[12px] font-bold tabular-nums text-[#240B12]">
                  {rating.toFixed(1)}
                </span>
                <span className="text-[11.5px] font-medium text-[#4A2F35]">({reviewCount})</span>
              </div>
              <Link
                href={`/packages/${pkg.slug}`}
                className="group/details inline-flex items-center gap-0.5 text-[11.5px] font-bold text-[#681B2B] transition-colors hover:underline"
              >
                <span>Details</span>
                <span
                  aria-hidden
                  className="inline-block transition-transform duration-200 group-hover/details:translate-x-0.5"
                >
                  →
                </span>
              </Link>
            </div>

            {/* Highlighted Selling Price + Subtle MRP & Discount */}
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <span className="font-sans text-[20px] font-extrabold leading-none tracking-tight tabular-nums text-[#5A0E20]">
                {formatMoney(pkg.pricePaise, activeCurrency)}
              </span>
              {hasDiscount && (
                <>
                  <span className="text-[12px] font-medium tabular-nums text-[#5C4449] line-through">
                    {formatMoney(pkg.compareAtPaise, activeCurrency)}
                  </span>
                  {discountPercent > 0 && (
                    <span className="rounded bg-[#E8CE8C] px-1.5 py-0.5 text-[10.5px] font-bold uppercase leading-none tracking-wide text-[#4A0D1C]">
                      {discountPercent}% OFF
                    </span>
                  )}
                </>
              )}
            </div>

            {/* Consistent Dual CTA Buttons */}
            <div className="grid grid-cols-[repeat(auto-fit,minmax(90px,1fr))] gap-1.5 pt-0.5">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={!inStock}
                className="inline-flex h-[32px] min-w-0 items-center justify-center gap-1 rounded-lg border border-[#C9A04A] bg-white px-2 text-[11.5px] font-bold text-[#681B2B] transition-[transform,background-color,border-color] duration-200 hover:-translate-y-[1px] hover:bg-[#EAD7A5]/35 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A04A] disabled:cursor-not-allowed disabled:opacity-45"
              >
                <ShoppingCart className="h-3.5 w-3.5 shrink-0 text-[#681B2B]" />
                <span className="truncate">Add to Cart</span>
              </button>
              <button
                type="button"
                onClick={handleBuyNow}
                disabled={!inStock}
                className="inline-flex h-[32px] min-w-0 items-center justify-center rounded-lg border border-[#C9A04A]/60 bg-[#681B2B] px-2 text-[11.5px] font-bold text-white shadow-sm transition-[transform,background-color,box-shadow] duration-200 hover:-translate-y-[1px] hover:bg-[#521220] hover:shadow-soft active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A04A] disabled:cursor-not-allowed disabled:opacity-45"
              >
                <span className="truncate">Buy Now</span>
              </button>
            </div>
          </div>
        </div>
      </PackageOrnateFrame>
    </article>
  );
});

