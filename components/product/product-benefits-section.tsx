import { CheckCircle2, Sparkles, Users } from "lucide-react";
import type { ProductBenefit } from "@/lib/types/catalog";

interface ProductBenefitsSectionProps {
  productName: string;
  benefits: ProductBenefit[];
  whoShouldUse: string[];
}

export function ProductBenefitsSection({
  productName,
  benefits,
  whoShouldUse,
}: ProductBenefitsSectionProps) {
  return (
    <section
      aria-labelledby="product-benefits-heading"
      className="space-y-5 border-t border-brand-border pt-8"
    >
      <div className="max-w-2xl space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold-dark">
          Why Choose This Piece
        </p>
        <h2
          id="product-benefits-heading"
          className="font-serif text-2xl font-semibold text-brand-text sm:text-3xl"
        >
          Key Benefits &amp; Ideal Purpose
        </h2>
        <p className="text-sm leading-relaxed text-brand-muted">
          Thoughtfully curated benefits of keeping the {productName} in your living or work space.
        </p>
      </div>

      {/* Key Benefits Grid */}
      <div className="grid gap-4 sm:grid-cols-2">
        {benefits.map((benefit, idx) => (
          <div
            key={`${benefit.title}-${idx}`}
            className="flex items-start gap-3.5 rounded-card border border-brand-border bg-brand-surface p-5 shadow-soft"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-ivory text-brand-green">
              <Sparkles className="h-4 w-4" aria-hidden />
            </div>
            <div className="space-y-1">
              <h3 className="font-serif text-lg font-semibold leading-snug text-brand-text">
                {benefit.title}
              </h3>
              <p className="text-sm leading-relaxed text-brand-muted">
                {benefit.description}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Who Should Use It */}
      {whoShouldUse.length > 0 && (
        <div className="rounded-card border border-brand-border bg-brand-ivory/45 p-6 shadow-soft">
          <div className="mb-4 flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-green text-brand-bg">
              <Users className="h-4 w-4" aria-hidden />
            </div>
            <h3 className="font-serif text-xl font-semibold text-brand-text">
              Who Should Use It?
            </h3>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {whoShouldUse.map((audience, idx) => (
              <li
                key={`${audience}-${idx}`}
                className="flex items-start gap-2.5 rounded-xl border border-brand-border/70 bg-brand-surface px-4 py-3 text-sm text-brand-text"
              >
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-brand-green"
                  aria-hidden
                />
                <span>{audience}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
