"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Heart, Package, ShoppingCart, Star } from "lucide-react";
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

const PRODUCT_NAME_BY_ID = new Map(
  (productsData as ProductSummary[]).map((p) => [p.id, p.name])
);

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
export function PackagesSlipCard({
  pkg,
  activeGoal,
  className,
}: PackagesSlipCardProps) {
  const router = useRouter();
  const storeCurrency = useCurrencyStore((s) => s.currency);
  const addItem = useCartStore((s) => s.addItem);
  const wishlistIds = useWishlistStore((s) => s.productIds);
  const toggleWishlist = useWishlistStore((s) => s.toggle);
  const getMaxPackageStock = useInventoryStore((s) => s.getMaxPackageStock);
  const byProductId = useInventoryStore((s) => s.byProductId);

  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => {
    setMounted(true);
  }, []);

  const activeCurrency: CurrencyCode = mounted ? storeCurrency : "INR";
  const isWishlisted = mounted && wishlistIds.includes(pkg.id);

  // Resolve Goal-matched slip background image
  const resolvedGoal =
    activeGoal && activeGoal !== "all"
      ? activeGoal
      : pkg.goals[0] ?? "home-harmony";
  const slipBgUrl =
    GOAL_SLIP_BACKGROUNDS[resolvedGoal] ?? GOAL_SLIP_BACKGROUNDS["home-harmony"]!;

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
        "group relative flex h-full min-h-[590px] flex-col justify-between overflow-hidden rounded-2xl border border-brand-gold/60 bg-[#440515] shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-gold hover:shadow-soft-lg",
        className
      )}
    >
      {/* Goal-Specific Vertical Arch Template Background */}
      <img
        src={slipBgUrl}
        alt={`${pkg.name} ${resolvedGoal} decorative frame`}
        loading="lazy"
        decoding="async"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.02]"
      />

      {/* Top Overlay Bar: Badge + Wishlist */}
      <div className="relative z-10 flex items-center justify-between gap-2 px-3 pt-3">
        {badge ? (
          <span
            className={cn(
              "rounded-md px-2.5 py-0.5 text-[11px] font-bold tracking-wide shadow-sm",
              badge.className
            )}
          >
            {badge.label}
          </span>
        ) : (
          <span />
        )}

        <button
          type="button"
          onClick={handleToggleWishlist}
          aria-label={isWishlisted ? `Remove ${pkg.name} from wishlist` : `Save ${pkg.name} to wishlist`}
          aria-pressed={isWishlisted}
          className={cn(
            "flex h-8 w-8 items-center justify-center rounded-full border bg-white/95 shadow-sm transition-all hover:scale-105",
            isWishlisted
              ? "border-brand-green text-brand-green"
              : "border-brand-gold/50 text-brand-muted hover:text-brand-green"
          )}
        >
          <Heart className={cn("h-4 w-4", isWishlisted && "fill-brand-green")} />
        </button>
      </div>

      {/* Dynamic Content inside the Blank Warm Cream Arch Center */}
      <div className="relative z-10 mx-4 mb-24 mt-8 flex flex-1 flex-col justify-between px-2.5 py-1.5 text-brand-text">
        <div className="space-y-2 text-center">
          <div className="rounded-xl border border-brand-gold/30 bg-[#FFF8EE]/90 px-2.5 py-2 backdrop-blur-[2px]">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-green">
              {pkg.collection}
            </p>

            <Link href={`/packages/${pkg.slug}`} className="mt-0.5 block">
              <h3 className="line-clamp-2 font-serif text-[17px] font-bold leading-snug text-brand-green-dark transition-colors group-hover:text-brand-green sm:text-lg">
                {pkg.name}
              </h3>
            </Link>
          </div>

          {/* Included Products List */}
          <div className="mt-2 rounded-xl border border-brand-gold/40 bg-[#FFF8EE]/90 p-2.5 text-left backdrop-blur-[2px]">
            <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold text-brand-green-dark">
              <span className="inline-flex items-center gap-1">
                <Package className="h-3.5 w-3.5 text-brand-gold-dark" />
                {pkg.itemCount} Items Included
              </span>
              <span className={inStock ? "text-[#1E6B3A]" : "text-destructive"}>
                {inStock ? "In Stock" : "Out of Stock"}
              </span>
            </div>

            {visibleItems.length > 0 ? (
              <ul className="space-y-1">
                {visibleItems.map((line) => (
                  <li
                    key={line.id}
                    className="flex items-center justify-between gap-2 text-[11px] text-brand-text"
                  >
                    <span className="flex min-w-0 items-center gap-1">
                      <Check className="h-3 w-3 shrink-0 text-brand-green" />
                      <span className="truncate">{line.name}</span>
                    </span>
                    <span className="shrink-0 font-semibold text-brand-muted">
                      ×{line.qty}
                    </span>
                  </li>
                ))}
                {extraCount > 0 && (
                  <li className="pl-4 text-[10px] font-semibold text-brand-green">
                    +{extraCount} more item{extraCount > 1 ? "s" : ""}
                  </li>
                )}
              </ul>
            ) : (
              <p className="line-clamp-3 text-[11px] text-brand-muted">{pkg.shortDesc}</p>
            )}
          </div>
        </div>

        {/* Bottom Pricing, Rating & Actions inside Cream Arch */}
        <div className="mt-3 space-y-2.5 rounded-xl bg-[#FFF8EE]/90 p-2.5 backdrop-blur-[2px]">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              <Star className="h-3.5 w-3.5 fill-brand-gold text-brand-gold" />
              <span className="text-xs font-semibold text-brand-text">{rating.toFixed(1)}</span>
              <span className="text-[11px] text-brand-muted">({reviewCount})</span>
            </div>
            <Link
              href={`/packages/${pkg.slug}`}
              className="text-[11px] font-semibold text-brand-green hover:underline"
            >
              Details →
            </Link>
          </div>

          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="font-sans text-xl font-bold tabular-nums text-brand-green-dark">
              {formatMoney(pkg.pricePaise, activeCurrency)}
            </span>
            {hasDiscount && (
              <>
                <span className="text-xs tabular-nums text-brand-muted line-through">
                  {formatMoney(pkg.compareAtPaise, activeCurrency)}
                </span>
                {discountPercent > 0 && (
                  <span className="rounded bg-brand-gold/35 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand-text">
                    {discountPercent}% OFF
                  </span>
                )}
              </>
            )}
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={!inStock}
              className="inline-flex h-9 items-center justify-center gap-1 whitespace-nowrap rounded-lg border border-brand-green/40 bg-white px-1.5 text-[11px] font-semibold text-brand-text transition-colors hover:border-brand-green hover:bg-brand-ivory disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ShoppingCart className="h-3 w-3 shrink-0 text-brand-green" />
              <span>Add to Cart</span>
            </button>
            <button
              type="button"
              onClick={handleBuyNow}
              disabled={!inStock}
              className="inline-flex h-9 items-center justify-center whitespace-nowrap rounded-lg bg-brand-green px-1.5 text-[11px] font-semibold text-white shadow-sm transition-colors hover:bg-brand-green-dark disabled:cursor-not-allowed disabled:opacity-50"
            >
              Buy Now
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

