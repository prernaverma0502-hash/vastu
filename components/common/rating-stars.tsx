import * as React from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export interface RatingStarsProps {
  rating: number;
  reviewCount?: number;
  size?: "sm" | "md";
  className?: string;
}

export function RatingStars({
  rating,
  reviewCount,
  size = "sm",
  className,
}: RatingStarsProps) {
  const clamped = Math.max(0, Math.min(5, rating));
  const iconClass = size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4";

  return (
    <div
      className={cn("inline-flex items-center gap-1.5", className)}
      aria-label={`Rated ${clamped.toFixed(1)} out of 5`}
    >
      <div className="flex items-center gap-0.5 text-brand-gold" aria-hidden>
        {Array.from({ length: 5 }, (_, i) => {
          const filled = i + 1 <= Math.round(clamped);
          return (
            <Star
              key={i}
              className={cn(
                iconClass,
                filled ? "fill-brand-gold text-brand-gold" : "text-brand-border"
              )}
            />
          );
        })}
      </div>
      <span className="text-xs font-medium text-brand-text">{clamped.toFixed(1)}</span>
      {reviewCount !== undefined && (
        <span className="text-xs text-brand-muted">({reviewCount})</span>
      )}
    </div>
  );
}
