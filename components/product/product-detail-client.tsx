"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  CheckCircle2,
  Clock,
  Heart,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import type { ProductDetail } from "@/lib/types/catalog";
import { TRADITION_META } from "@/lib/types/tradition";
import { productImage } from "@/lib/images";
import { useCartStore } from "@/lib/stores/cart-store";
import { useWishlistStore } from "@/lib/stores/wishlist-store";
import { useRecentlyViewedStore } from "@/lib/stores/recently-viewed-store";
import { useReviewsStore } from "@/lib/stores/reviews-store";
import { useCurrencyStore } from "@/lib/stores/currency-store";
import { formatMoney, type CurrencyCode } from "@/lib/utils/money";
import { trackEvent } from "@/lib/analytics";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RatingStars } from "@/components/common/rating-stars";
import { Price } from "@/components/common/price";
import { QuantityStepper } from "@/components/common/quantity-stepper";
import { ProductGallery } from "@/components/product/product-gallery";
import { ProductBenefitsSection } from "@/components/product/product-benefits-section";
import { ProductPlacementGuide } from "@/components/product/product-placement-guide";
import { ProductSpecsSection } from "@/components/product/product-specs-section";
import { ProductReviewsSection } from "@/components/product/product-reviews-section";
import { ProductFaqsSection } from "@/components/product/product-faqs-section";

interface ProductDetailClientProps {
  product: ProductDetail;
}

const TRUST_ICONS = [Sparkles, CheckCircle2, RotateCcw, ShieldCheck] as const;

export function ProductDetailClient({ product }: ProductDetailClientProps) {
  const router = useRouter();
  const addItem = useCartStore((s) => s.addItem);
  const isWishlistedStore = useWishlistStore((s) => s.productIds.includes(product.id));
  const toggle = useWishlistStore((s) => s.toggle);
  const recordView = useRecentlyViewedStore((s) => s.recordView);
  const localReviewsBySlug = useReviewsStore((s) => s.bySlug);
  const storeCurrency = useCurrencyStore((s) => s.currency);

  const [mounted, setMounted] = React.useState(false);
  const [selectedVariantId, setSelectedVariantId] = React.useState(
    product.variants[0]?.id ?? product.id
  );
  const [qty, setQty] = React.useState(1);
  const [pincode, setPincode] = React.useState("");
  const [pincodeResult, setPincodeResult] = React.useState<string | null>(null);
  const [showStickyBar, setShowStickyBar] = React.useState(false);
  const heroCtaRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    setMounted(true);
    recordView(product.slug);
    trackEvent("view_item", {
      id: product.id,
      name: product.name,
      pricePaise: product.pricePaise,
    });
  }, [product.id, product.name, product.pricePaise, product.slug, recordView]);

  React.useEffect(() => {
    const el = heroCtaRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setShowStickyBar(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      },
      { threshold: 0 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const activeCurrency: CurrencyCode = mounted ? storeCurrency : "INR";
  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const activePrice = activeVariant?.pricePaise ?? product.pricePaise;
  const activeCompareAt = activeVariant?.compareAtPaise ?? product.compareAtPaise;
  const activeInStock = activeVariant ? activeVariant.inStock : product.inStock;
  const wishlisted = mounted ? isWishlistedStore : false;
  const traditionMeta = TRADITION_META[product.tradition];
  const userReviews = mounted ? (localReviewsBySlug[product.slug] ?? []) : [];
  const totalReviewCount = product.reviewCount + userReviews.length;

  const cartItemPayload = {
    id: activeVariant?.id ?? product.id,
    type: "PRODUCT" as const,
    slug: product.slug,
    name:
      activeVariant && product.variants.length > 1
        ? `${product.name} (${activeVariant.name})`
        : product.name,
    pricePaise: activePrice,
    image: productImage(product, 0).src,
  };

  const handleAddToCart = () => {
    addItem(cartItemPayload, qty);
    toast.success("Added to bag", {
      description: `${qty} × ${cartItemPayload.name}`,
    });
  };

  const handleBuyNow = () => {
    addItem(cartItemPayload, qty, { openDrawer: false });
    router.push("/checkout");
  };

  const handleToggleWishlist = () => {
    const added = toggle(product.id);
    toast(added ? "Saved to wishlist" : "Removed from wishlist", {
      description: product.name,
    });
  };

  const handleCheckPincode = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = pincode.trim();
    if (!/^\d{6}$/.test(cleaned)) {
      setPincodeResult("Please enter a valid 6-digit Indian pincode.");
      return;
    }
    setPincodeResult(
      `Estimated delivery to ${cleaned} in 3–5 business days · COD available.`
    );
  };

  const scrollToReviews = () => {
    document.getElementById("reviews")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      {/* Above-the-Fold 2-Column Hero */}
      <div className="grid gap-10 lg:grid-cols-12">
        {/* Left: Multi-Image Gallery */}
        <div className="lg:col-span-6">
          <div className="lg:sticky lg:top-24">
            <ProductGallery images={product.images} productName={product.name} />
          </div>
        </div>

        {/* Right: Conversion & Trust Info */}
        <div className="space-y-6 lg:col-span-6">
          {/* Badges + Rating Pill */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <Badge variant={product.tradition}>
                <span aria-hidden>{traditionMeta.symbol}</span>
                {traditionMeta.label}
              </Badge>
              {product.isBestseller && (
                <Badge
                  variant="outline"
                  className="border-brand-gold bg-brand-gold/15 text-brand-text"
                >
                  Bestseller
                </Badge>
              )}
              <button
                type="button"
                onClick={scrollToReviews}
                className="inline-flex items-center rounded-pill border border-brand-border bg-brand-surface px-2.5 py-1 transition-colors hover:border-brand-gold"
                aria-label={`Jump to ${totalReviewCount} customer reviews`}
              >
                <RatingStars
                  rating={product.rating}
                  reviewCount={totalReviewCount}
                  size="sm"
                />
              </button>
              {!activeInStock && (
                <Badge variant="outline" className="border-red-300 text-red-700">
                  Out of Stock
                </Badge>
              )}
            </div>

            <h1 className="font-serif text-3xl font-semibold leading-tight text-brand-text sm:text-4xl">
              {product.name}
            </h1>

            <p className="text-sm leading-relaxed text-brand-muted sm:text-base">
              {product.shortDesc}
            </p>
          </div>

          {/* Pricing Block */}
          <div className="rounded-card border border-brand-border bg-brand-surface p-4 shadow-soft">
            <Price paise={activePrice} compareAtPaise={activeCompareAt} size="lg" />
            <p className="mt-1.5 text-xs text-brand-muted">
              Inclusive of all taxes · Free shipping in India over ₹1,499
            </p>
          </div>

          {/* Trust Highlights Strip */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {product.trustBadges.slice(0, 4).map((badge, idx) => {
              const Icon = TRUST_ICONS[idx % TRUST_ICONS.length]!;
              return (
                <div
                  key={`${badge.label}-${idx}`}
                  className="flex flex-col items-start gap-1 rounded-xl border border-brand-border bg-brand-ivory/45 p-3"
                >
                  <Icon className="h-4 w-4 text-brand-green" aria-hidden />
                  <span className="text-xs font-semibold leading-tight text-brand-text">
                    {badge.label}
                  </span>
                  {badge.sublabel && (
                    <span className="text-[11px] leading-tight text-brand-muted">
                      {badge.sublabel}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Variant / Pack Selector */}
          {product.variants.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-gold-dark">
                  Select Size / Edition
                </p>
                {activeVariant && (
                  <span className="text-xs font-medium text-brand-muted">
                    Selected: <strong className="text-brand-text">{activeVariant.name}</strong>
                  </span>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap">
                {product.variants.map((variant) => {
                  const selected = variant.id === activeVariant?.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      disabled={!variant.inStock}
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={cn(
                        "flex flex-col items-start rounded-xl border px-4 py-2.5 text-left transition-all disabled:cursor-not-allowed disabled:opacity-50 sm:min-w-[140px]",
                        selected
                          ? "border-brand-green bg-brand-green text-brand-bg shadow-sm"
                          : "border-brand-border bg-brand-surface text-brand-text hover:border-brand-gold"
                      )}
                    >
                      <span className="text-sm font-semibold">{variant.name}</span>
                      <span
                        className={cn(
                          "text-xs tabular-nums",
                          selected ? "text-brand-cream/90" : "text-brand-muted"
                        )}
                      >
                        {formatMoney(variant.pricePaise, activeCurrency)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity + Dual CTAs */}
          <div ref={heroCtaRef} className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <QuantityStepper
                value={qty}
                onChange={setQty}
                disabled={!activeInStock}
              />

              <Button
                variant="primary"
                size="lg"
                onClick={handleAddToCart}
                disabled={!activeInStock}
                className="min-w-[130px] flex-1 gap-2"
              >
                <ShoppingBag className="h-4 w-4" aria-hidden />
                Add to Cart
              </Button>

              <Button
                variant="primary"
                size="lg"
                onClick={handleBuyNow}
                disabled={!activeInStock}
                className="min-w-[130px] flex-1 gap-2 bg-brand-green text-brand-bg hover:bg-brand-green-dark sm:flex-initial"
              >
                <Zap className="h-4 w-4" aria-hidden />
                Buy It Now
              </Button>

              <Button
                variant="secondary"
                size="icon"
                onClick={handleToggleWishlist}
                aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
                className="h-12 w-12 shrink-0 rounded-full"
              >
                <Heart
                  className={cn(
                    "h-5 w-5",
                    wishlisted ? "fill-brand-green text-brand-green" : "text-brand-text"
                  )}
                />
              </Button>
            </div>
          </div>

          {/* Delivery & Dispatch Strip */}
          <div className="space-y-3 rounded-card border border-brand-border bg-brand-ivory/40 p-4">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-brand-text">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Clock className="h-3.5 w-3.5 text-brand-green" aria-hidden />
                Dispatched within 24–48 hrs
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Truck className="h-3.5 w-3.5 text-brand-green" aria-hidden />
                COD Available across India
              </span>
            </div>

            <form
              onSubmit={handleCheckPincode}
              className="flex flex-wrap items-center gap-2 border-t border-brand-border/70 pt-3"
            >
              <label htmlFor="pincode-input" className="text-xs font-medium text-brand-text">
                Check Delivery:
              </label>
              <Input
                id="pincode-input"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                placeholder="Enter 6-digit pincode"
                className="h-9 w-full bg-brand-surface text-xs sm:w-44"
              />
              <Button type="submit" variant="secondary" size="sm">
                Check
              </Button>
            </form>
            {pincodeResult && (
              <p className="text-xs font-medium text-brand-green">{pincodeResult}</p>
            )}
          </div>
        </div>
      </div>

      {/* Key Benefits & Who Should Use It */}
      <ProductBenefitsSection
        productName={product.name}
        benefits={product.benefits}
        whoShouldUse={product.whoShouldUse}
      />

      {/* How to Place, Energise & Care */}
      <ProductPlacementGuide
        direction={product.placementDirection}
        placementGuide={product.placementGuide}
        howToUseSteps={product.howToUseSteps}
        careInstructions={product.careInstructions}
      />

      {/* Specifications & Authenticity */}
      <ProductSpecsSection
        description={product.description}
        meaning={product.meaning}
        traditionLabel={traditionMeta.label}
        specifications={product.specifications}
        authenticityNote={product.authenticityNote}
      />

      {/* Customer Reviews & Ratings */}
      <ProductReviewsSection
        productSlug={product.slug}
        productName={product.name}
        rating={product.rating}
        reviewCount={product.reviewCount}
      />

      {/* Product-Specific FAQs */}
      <ProductFaqsSection faqs={product.faqs} />

      {/* Sticky Mobile Buy Bar (appears after scrolling past hero CTA) */}
      <div
        className={cn(
          "fixed inset-x-0 bottom-0 z-30 border-t border-brand-border bg-brand-bg/95 px-4 py-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] shadow-soft-lg backdrop-blur-sm transition-transform duration-200 lg:hidden",
          showStickyBar ? "translate-y-0" : "pointer-events-none translate-y-full"
        )}
        aria-hidden={!showStickyBar}
      >
        <div className="mx-auto flex max-w-lg items-center justify-between gap-2.5">
          <div className="min-w-0">
            <Price paise={activePrice} compareAtPaise={activeCompareAt} size="sm" />
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Button
              variant="primary"
              size="sm"
              onClick={handleAddToCart}
              disabled={!activeInStock}
            >
              Add to Cart
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleBuyNow}
              disabled={!activeInStock}
              className="bg-brand-green text-brand-bg hover:bg-brand-green-dark"
            >
              Buy Now
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
