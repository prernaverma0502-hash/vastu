import { Award, ShieldCheck } from "lucide-react";

interface ProductSpecsSectionProps {
  description: string;
  meaning: string;
  traditionLabel: string;
  specifications: Record<string, string>;
  authenticityNote: string;
}

export function ProductSpecsSection({
  description,
  meaning,
  traditionLabel,
  specifications,
  authenticityNote,
}: ProductSpecsSectionProps) {
  const specEntries = Object.entries(specifications);

  return (
    <section
      aria-labelledby="product-specs-heading"
      className="space-y-5 border-t border-brand-border pt-8"
    >
      <div className="max-w-2xl space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold-dark">
          Craftsmanship &amp; Details
        </p>
        <h2
          id="product-specs-heading"
          className="font-serif text-2xl font-semibold text-brand-text sm:text-3xl"
        >
          Specifications &amp; Authenticity
        </h2>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Specifications Table */}
        <div className="overflow-hidden rounded-card border border-brand-border bg-brand-surface shadow-soft lg:col-span-7">
          <div className="border-b border-brand-border bg-brand-ivory/50 px-5 py-3.5">
            <h3 className="font-serif text-lg font-semibold text-brand-text">
              Product Specifications
            </h3>
          </div>
          <dl className="divide-y divide-brand-border/70">
            {specEntries.map(([key, value]) => (
              <div
                key={key}
                className="grid grid-cols-1 gap-1 px-5 py-3 text-sm sm:grid-cols-12 sm:gap-4"
              >
                <dt className="font-medium text-brand-text sm:col-span-5">{key}</dt>
                <dd className="text-brand-muted sm:col-span-7">{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Authenticity & Cultural Context */}
        <div className="flex flex-col justify-between gap-4 lg:col-span-5">
          <div className="space-y-3 rounded-card border border-brand-border bg-brand-surface p-5 shadow-soft">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-ivory text-brand-green">
                <ShieldCheck className="h-4 w-4" aria-hidden />
              </div>
              <h3 className="font-serif text-lg font-semibold text-brand-text">
                Quality &amp; Authenticity Assurance
              </h3>
            </div>
            <p className="text-sm leading-relaxed text-brand-muted">{authenticityNote}</p>
            <p className="text-sm leading-relaxed text-brand-muted">{description}</p>
          </div>

          <div className="space-y-2 rounded-card border border-brand-border bg-brand-ivory/40 p-5 shadow-soft">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-brand-gold-dark">
              <Award className="h-4 w-4 text-brand-green" aria-hidden />
              <span>{traditionLabel} Heritage</span>
            </div>
            <p className="text-sm leading-relaxed text-brand-muted">{meaning}</p>
            <p className="pt-1 text-xs text-brand-muted/90">
              Note: Symbolic &amp; cultural item. Traditional guidance is shared for mindfulness
              and interior harmony; specific outcomes are not guaranteed.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
