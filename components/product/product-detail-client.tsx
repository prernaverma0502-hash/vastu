"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  CheckCircle2,
  Heart,
  RotateCcw,
  ShieldCheck,
  Star,
  Truck,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import type { ProductDetail } from "@/lib/types/catalog";
import { TRADITION_META } from "@/lib/types/tradition";
import { productImage } from "@/lib/images";
import { useCartStore } from "@/lib/stores/cart-store";
import { useWishlistStore } from "@/lib/stores/wishlist-store";
import { useRecentlyViewedStore } from "@/lib/stores/recently-viewed-store";
import { useReviewsStore } from "@/lib/stores/reviews-store";
import { trackEvent } from "@/lib/analytics";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { RatingStars } from "@/components/common/rating-stars";
import { Price } from "@/components/common/price";
import { QuantityStepper } from "@/components/common/quantity-stepper";
import { ProductGallery } from "@/components/product/product-gallery";
import { CompassDiagram } from "@/components/product/compass-diagram";

interface ProductDetailClientProps {
  product: ProductDetail;
}

const DEFAULT_REVIEWS = [
  {
    id: "seed-r1",
    author: "Meera Nair",
    location: "Kochi, IN",
    rating: 5,
    title: "Calm finish and clear placement note",
    body: "Packaging was thoughtful and plastic-free. Looks serene on our living room console.",
    createdAt: "2026-11-12",
  },
  {
    id: "seed-r2",
    author: "Vikram Patel",
    location: "Ahmedabad, IN",
    rating: 4,
    title: "Solid craftsmanship",
    body: "Good weight and neat detailing. Delivery arrived in 4 days.",
    createdAt: "2026-10-29",
  },
];

export function ProductDetailClient({ product }: ProductDetailClientProps) {
  const router = useRouter();
  const addItem = useCartStore((s) => s.addItem);
  const { toggle, has } = useWishlistStore();
  const recordView = useRecentlyViewedStore((s) => s.recordView);
  const localReviewsBySlug = useReviewsStore((s) => s.bySlug);
  const addReview = useReviewsStore((s) => s.addReview);

  const [mounted, setMounted] = React.useState(false);
  const [selectedVariantId, setSelectedVariantId] = React.useState(
    product.variants[0]?.id ?? product.id
  );
  const [qty, setQty] = React.useState(1);
  const [pincode, setPincode] = React.useState("");
  const [pincodeResult, setPincodeResult] = React.useState<string | null>(null);

  // Review dialog state
  const [reviewOpen, setReviewOpen] = React.useState(false);
  const [revName, setRevName] = React.useState("");
  const [revLocation, setRevLocation] = React.useState("");
  const [revRating, setRevRating] = React.useState(5);
  const [revTitle, setRevTitle] = React.useState("");
  const [revBody, setRevBody] = React.useState("");

  React.useEffect(() => {
    setMounted(true);
    recordView(product.slug);
    trackEvent("view_item", { id: product.id, name: product.name, pricePaise: product.pricePaise });
  }, [product.id, product.name, product.pricePaise, product.slug, recordView]);

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const activePrice = activeVariant?.pricePaise ?? product.pricePaise;
  const activeCompareAt = activeVariant?.compareAtPaise ?? product.compareAtPaise;
  const wishlisted = mounted ? has(product.id) : false;
  const traditionMeta = TRADITION_META[product.tradition];

  const handleAddToCart = () => {
    addItem(
      {
        id: activeVariant?.id ?? product.id,
        type: "PRODUCT",
        slug: product.slug,
        name:
          activeVariant && product.variants.length > 1
            ? `${product.name} (${activeVariant.name})`
            : product.name,
        pricePaise: activePrice,
        image: productImage(product, 0).src,
      },
      qty
    );
    toast.success("Added to bag", {
      description: `${qty} × ${product.name}`,
    });
  };

  const handleBuyNow = () => {
    addItem(
      {
        id: activeVariant?.id ?? product.id,
        type: "PRODUCT",
        slug: product.slug,
        name:
          activeVariant && product.variants.length > 1
            ? `${product.name} (${activeVariant.name})`
            : product.name,
        pricePaise: activePrice,
        image: productImage(product, 0).src,
      },
      qty,
      { openDrawer: false }
    );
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
    setPincodeResult(`Estimated delivery to ${cleaned} in 3–5 business days.`);
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revName.trim() || !revTitle.trim() || !revBody.trim()) {
      toast.error("Please fill in your name, review title, and comment.");
      return;
    }
    addReview(product.slug, {
      author: revName.trim(),
      location: revLocation.trim() || "Verified Buyer",
      rating: revRating,
      title: revTitle.trim(),
      body: revBody.trim(),
    });
    toast.success("Review saved", {
      description: "Thank you for sharing your experience.",
    });
    setRevName("");
    setRevLocation("");
    setRevRating(5);
    setRevTitle("");
    setRevBody("");
    setReviewOpen(false);
  };

  const userReviews = mounted ? (localReviewsBySlug[product.slug] ?? []) : [];
  const allReviews = [...userReviews, ...DEFAULT_REVIEWS];

  const ratingBars = [
    { stars: 5, pct: 76 },
    { stars: 4, pct: 16 },
    { stars: 3, pct: 5 },
    { stars: 2, pct: 2 },
    { stars: 1, pct: 1 },
  ];

  return (
    <>
      <div className="grid gap-10 lg:grid-cols-12">
        {/* Left: Gallery */}
        <div className="lg:col-span-6">
          <ProductGallery images={product.images} productName={product.name} />
        </div>

        {/* Right: Info */}
        <div className="space-y-6 lg:col-span-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant={product.tradition}>
                <span aria-hidden>{traditionMeta.symbol}</span>
                {traditionMeta.label}
              </Badge>
              <RatingStars
                rating={product.rating}
                reviewCount={product.reviewCount + userReviews.length}
                size="md"
              />
              {!product.inStock && (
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

          <div className="border-y border-brand-border py-4">
            <Price paise={activePrice} compareAtPaise={activeCompareAt} size="lg" />
            <p className="mt-1 text-xs text-brand-muted">
              Inclusive of all taxes · Free shipping in India over ₹1,499
            </p>
          </div>

          {/* Variant Selector */}
          {product.variants.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-gold-dark">
                Size / Edition
              </p>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((variant) => {
                  const selected = variant.id === activeVariant?.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={cn(
                        "rounded-pill border px-4 py-1.5 text-sm font-medium transition-colors",
                        selected
                          ? "border-brand-green bg-brand-green text-brand-bg"
                          : "border-brand-border bg-brand-surface text-brand-text hover:border-brand-gold"
                      )}
                    >
                      {variant.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Qty + Actions */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <QuantityStepper value={qty} onChange={setQty} disabled={!product.inStock} />

              <Button
                variant="primary"
                size="lg"
                onClick={handleAddToCart}
                disabled={!product.inStock}
                className="flex-1"
              >
                Add to Cart
              </Button>

              <Button
                variant="gold"
                size="lg"
                onClick={handleBuyNow}
                disabled={!product.inStock}
                className="flex-1 sm:flex-initial"
              >
                Buy Now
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

          {/* Pincode Delivery Check */}
          <div className="rounded-card border border-brand-border bg-brand-ivory/40 p-4">
            <form onSubmit={handleCheckPincode} className="flex flex-wrap items-center gap-2">
              <Truck className="h-4 w-4 shrink-0 text-brand-green" aria-hidden />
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
                className="h-9 w-44 bg-brand-surface text-xs"
              />
              <Button type="submit" variant="secondary" size="sm">
                Check
              </Button>
            </form>
            {pincodeResult && (
              <p className="mt-2 text-xs font-medium text-brand-green">{pincodeResult}</p>
            )}
          </div>

          {/* Trust Row */}
          <div className="grid grid-cols-3 gap-2 text-xs text-brand-muted">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-green" aria-hidden />
              <span>Artisan Sourced</span>
            </div>
            <div className="flex items-center gap-1.5">
              <RotateCcw className="h-4 w-4 shrink-0 text-brand-green" aria-hidden />
              <span>7-Day Returns</span>
            </div>
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 shrink-0 text-brand-green" aria-hidden />
              <span>Secure Checkout</span>
            </div>
          </div>

          <p className="rounded-lg border border-brand-border bg-brand-surface px-3.5 py-2.5 text-xs text-brand-muted">
            Symbolic &amp; cultural item. Results are not guaranteed.
          </p>

          {/* Detail Accordions */}
          <Accordion type="multiple" defaultValue={["description", "placement"]} className="w-full">
            <AccordionItem value="description">
              <AccordionTrigger>Description</AccordionTrigger>
              <AccordionContent>{product.description}</AccordionContent>
            </AccordionItem>
            <AccordionItem value="meaning">
              <AccordionTrigger>Traditional Meaning</AccordionTrigger>
              <AccordionContent>{product.meaning}</AccordionContent>
            </AccordionItem>
            <AccordionItem value="placement">
              <AccordionTrigger>Placement Guide</AccordionTrigger>
              <AccordionContent className="space-y-3">
                <p>{product.placementGuide}</p>
                <CompassDiagram direction={product.placementDirection} />
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="care">
              <AccordionTrigger>Care Instructions</AccordionTrigger>
              <AccordionContent>{product.careGuide}</AccordionContent>
            </AccordionItem>
            <AccordionItem value="specs">
              <AccordionTrigger>Specifications</AccordionTrigger>
              <AccordionContent>
                <dl className="grid grid-cols-2 gap-y-2 text-xs sm:text-sm">
                  <dt className="font-medium text-brand-text">Material</dt>
                  <dd>{product.material}</dd>
                  <dt className="font-medium text-brand-text">Dimensions</dt>
                  <dd>{product.dimensions}</dd>
                  <dt className="font-medium text-brand-text">Weight</dt>
                  <dd>{product.weight}</dd>
                  <dt className="font-medium text-brand-text">Tradition</dt>
                  <dd>{traditionMeta.label}</dd>
                </dl>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="shipping">
              <AccordionTrigger>Shipping &amp; Returns</AccordionTrigger>
              <AccordionContent>
                Dispatched within 24–48 business hours. Free delivery across India over ₹1,499
                and tracked international shipping via DHL/Aramex. Unused items may be returned
                within 7 days of delivery.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </div>

      {/* Reviews & Rating Breakdown */}
      <section className="space-y-8 border-t border-brand-border pt-12">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-brand-gold-dark">
              Verified Feedback
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-brand-text">
              Customer Reviews
            </h2>
          </div>

          <Dialog open={reviewOpen} onOpenChange={setReviewOpen}>
            <DialogTrigger asChild>
              <Button variant="secondary">Write a Review</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Write a Review</DialogTitle>
                <DialogDescription>
                  Share your experience with {product.name}. Saved locally in your browser.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmitReview} className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1">
                    <label htmlFor="rev-name" className="text-xs font-medium text-brand-text">
                      Your Name
                    </label>
                    <Input
                      id="rev-name"
                      value={revName}
                      onChange={(e) => setRevName(e.target.value)}
                      placeholder="e.g. Priya S."
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="rev-loc" className="text-xs font-medium text-brand-text">
                      City / Country
                    </label>
                    <Input
                      id="rev-loc"
                      value={revLocation}
                      onChange={(e) => setRevLocation(e.target.value)}
                      placeholder="e.g. Mumbai, IN"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-xs font-medium text-brand-text">Rating</span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRevRating(star)}
                        aria-label={`Rate ${star} stars`}
                        className="p-1"
                      >
                        <Star
                          className={cn(
                            "h-5 w-5",
                            star <= revRating
                              ? "fill-brand-gold text-brand-gold"
                              : "text-brand-border"
                          )}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <label htmlFor="rev-title" className="text-xs font-medium text-brand-text">
                    Review Title
                  </label>
                  <Input
                    id="rev-title"
                    value={revTitle}
                    onChange={(e) => setRevTitle(e.target.value)}
                    placeholder="Summarize your impression"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="rev-body" className="text-xs font-medium text-brand-text">
                    Comment
                  </label>
                  <Textarea
                    id="rev-body"
                    value={revBody}
                    onChange={(e) => setRevBody(e.target.value)}
                    placeholder="Tell others about craftsmanship, packaging, or placement..."
                  />
                </div>

                <DialogFooter>
                  <Button type="submit" variant="primary">
                    Submit Review
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-3 rounded-card border border-brand-border bg-brand-surface p-6 shadow-soft lg:col-span-4">
            <div className="flex items-baseline gap-3">
              <span className="font-serif text-4xl font-semibold text-brand-text">
                {product.rating.toFixed(1)}
              </span>
              <RatingStars
                rating={product.rating}
                reviewCount={product.reviewCount + userReviews.length}
                size="md"
              />
            </div>
            <div className="space-y-2 pt-2">
              {ratingBars.map((row) => (
                <div key={row.stars} className="flex items-center gap-2 text-xs">
                  <span className="w-8 font-medium text-brand-muted">{row.stars}★</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-pill bg-brand-ivory">
                    <div
                      className="h-full rounded-pill bg-brand-gold"
                      style={{ width: `${row.pct}%` }}
                    />
                  </div>
                  <span className="w-8 text-right text-brand-muted">{row.pct}%</span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-8">
            {allReviews.map((rev) => (
              <article
                key={rev.id}
                className="flex flex-col justify-between rounded-card border border-brand-border bg-brand-surface p-5 shadow-soft"
              >
                <div className="space-y-2">
                  <RatingStars rating={rev.rating} />
                  <h3 className="font-serif text-lg font-semibold text-brand-text">{rev.title}</h3>
                  <p className="text-sm leading-relaxed text-brand-muted">{rev.body}</p>
                </div>
                <p className="mt-4 border-t border-brand-border/60 pt-3 text-xs text-brand-muted">
                  <span className="font-medium text-brand-text">{rev.author}</span> · {rev.location}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Mobile Sticky Add-to-Cart Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-brand-border bg-brand-bg/95 px-4 py-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] lg:hidden">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
          <Price paise={activePrice} compareAtPaise={activeCompareAt} size="sm" />
          <Button
            variant="primary"
            onClick={handleAddToCart}
            disabled={!product.inStock}
            className="shrink-0"
          >
            Add to Cart
          </Button>
        </div>
      </div>
    </>
  );
}
