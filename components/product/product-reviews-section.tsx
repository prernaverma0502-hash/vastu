"use client";

import * as React from "react";
import { toast } from "sonner";
import { BadgeCheck, Star } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { useReviewsStore } from "@/lib/stores/reviews-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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

interface ProductReviewsSectionProps {
  productSlug: string;
  productName: string;
  rating: number;
  reviewCount: number;
}

const DEFAULT_REVIEWS = [
  {
    id: "seed-r1",
    author: "Meera Nair",
    location: "Kochi, IN",
    rating: 5,
    title: "Calm finish and clear placement note",
    body: "Packaging was thoughtful and plastic-free. The weight feels authentic and it looks serene on our entrance console.",
    createdAt: "2026-11-12",
  },
  {
    id: "seed-r2",
    author: "Vikram Patel",
    location: "Ahmedabad, IN",
    rating: 5,
    title: "Solid craftsmanship & fast delivery",
    body: "Good weight and neat artisan detailing. Arrived safely in 4 days with a simple placement card.",
    createdAt: "2026-10-29",
  },
  {
    id: "seed-r3",
    author: "Neha Kulkarni",
    location: "Pune, IN",
    rating: 4,
    title: "Elegant for our study desk",
    body: "Compact size fits cleanly without clutter. Very happy with the finish and gift-ready box.",
    createdAt: "2026-10-14",
  },
];

const RATING_BARS = [
  { stars: 5, pct: 76 },
  { stars: 4, pct: 16 },
  { stars: 3, pct: 5 },
  { stars: 2, pct: 2 },
  { stars: 1, pct: 1 },
];

export function ProductReviewsSection({
  productSlug,
  productName,
  rating,
  reviewCount,
}: ProductReviewsSectionProps) {
  const localReviewsBySlug = useReviewsStore((s) => s.bySlug);
  const addReview = useReviewsStore((s) => s.addReview);

  const [mounted, setMounted] = React.useState(false);
  const [starFilter, setStarFilter] = React.useState<number | "all">("all");
  const [reviewOpen, setReviewOpen] = React.useState(false);
  const [revName, setRevName] = React.useState("");
  const [revLocation, setRevLocation] = React.useState("");
  const [revRating, setRevRating] = React.useState(5);
  const [revTitle, setRevTitle] = React.useState("");
  const [revBody, setRevBody] = React.useState("");

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const userReviews = mounted ? (localReviewsBySlug[productSlug] ?? []) : [];
  const allReviews = [...userReviews, ...DEFAULT_REVIEWS];
  const filteredReviews =
    starFilter === "all"
      ? allReviews
      : allReviews.filter((r) => Math.round(r.rating) === starFilter);

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revName.trim() || !revTitle.trim() || !revBody.trim()) {
      toast.error("Please fill in your name, review title, and comment.");
      return;
    }
    addReview(productSlug, {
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

  return (
    <section
      id="reviews"
      aria-labelledby="product-reviews-heading"
      className="scroll-mt-24 space-y-5 border-t border-brand-border pt-8"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold-dark">
            Verified Feedback
          </p>
          <h2
            id="product-reviews-heading"
            className="mt-1 font-serif text-2xl font-semibold text-brand-text sm:text-3xl"
          >
            Customer Reviews &amp; Ratings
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
                Share your experience with {productName}. Saved locally in your browser.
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
        {/* Rating Summary Card */}
        <div className="space-y-4 rounded-card border border-brand-border bg-brand-surface p-6 shadow-soft lg:col-span-4">
          <div className="flex items-baseline gap-3">
            <span className="font-serif text-4xl font-semibold text-brand-text">
              {rating.toFixed(1)}
            </span>
            <RatingStars
              rating={rating}
              reviewCount={reviewCount + userReviews.length}
              size="md"
            />
          </div>

          <div className="space-y-2 pt-1">
            {RATING_BARS.map((row) => (
              <button
                key={row.stars}
                type="button"
                onClick={() =>
                  setStarFilter((prev) => (prev === row.stars ? "all" : row.stars))
                }
                className={cn(
                  "flex w-full items-center gap-2 rounded-md px-1.5 py-0.5 text-xs transition-colors hover:bg-brand-ivory/60",
                  starFilter === row.stars && "bg-brand-ivory font-semibold"
                )}
              >
                <span className="w-8 text-left font-medium text-brand-muted">
                  {row.stars}★
                </span>
                <div className="h-2 flex-1 overflow-hidden rounded-pill bg-brand-ivory">
                  <div
                    className="h-full rounded-pill bg-brand-gold"
                    style={{ width: `${row.pct}%` }}
                  />
                </div>
                <span className="w-8 text-right text-brand-muted">{row.pct}%</span>
              </button>
            ))}
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap gap-1.5 border-t border-brand-border/70 pt-3">
            {(["all", 5, 4] as const).map((opt) => (
              <button
                key={String(opt)}
                type="button"
                onClick={() => setStarFilter(opt)}
                className={cn(
                  "rounded-pill border px-3 py-1 text-xs font-medium transition-colors",
                  starFilter === opt
                    ? "border-brand-green bg-brand-green text-brand-bg"
                    : "border-brand-border bg-brand-bg text-brand-text hover:border-brand-gold"
                )}
              >
                {opt === "all" ? `All (${allReviews.length})` : `${opt}★ Only`}
              </button>
            ))}
          </div>
        </div>

        {/* Review Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-8">
          {filteredReviews.length === 0 ? (
            <div className="col-span-full flex flex-col items-center justify-center rounded-card border border-brand-border bg-brand-surface p-8 text-center">
              <p className="text-sm text-brand-muted">
                No {starFilter}★ reviews yet for this item.
              </p>
              <Button
                variant="secondary"
                size="sm"
                className="mt-3"
                onClick={() => setStarFilter("all")}
              >
                Show All Reviews
              </Button>
            </div>
          ) : (
            filteredReviews.map((rev) => (
              <article
                key={rev.id}
                className="flex flex-col justify-between rounded-card border border-brand-border bg-brand-surface p-5 shadow-soft"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <RatingStars rating={rev.rating} />
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-brand-green">
                      <BadgeCheck className="h-3.5 w-3.5" aria-hidden />
                      Verified Buyer
                    </span>
                  </div>
                  <h3 className="font-serif text-lg font-semibold text-brand-text">
                    {rev.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-brand-muted">{rev.body}</p>
                </div>
                <p className="mt-4 border-t border-brand-border/60 pt-3 text-xs text-brand-muted">
                  <span className="font-medium text-brand-text">{rev.author}</span> ·{" "}
                  {rev.location}
                </p>
              </article>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
