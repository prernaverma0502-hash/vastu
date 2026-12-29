import { Compass, Droplets } from "lucide-react";
import type { CompassDirection, ProductHowToStep } from "@/lib/types/catalog";
import { CompassDiagram } from "@/components/product/compass-diagram";

interface ProductPlacementGuideProps {
  direction: CompassDirection;
  placementGuide: string;
  howToUseSteps: ProductHowToStep[];
  careInstructions: string[];
}

export function ProductPlacementGuide({
  direction,
  placementGuide,
  howToUseSteps,
  careInstructions,
}: ProductPlacementGuideProps) {
  return (
    <section
      aria-labelledby="product-placement-heading"
      className="space-y-5 border-t border-brand-border pt-8"
    >
      <div className="max-w-2xl space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold-dark">
          Vastu Placement &amp; Activation
        </p>
        <h2
          id="product-placement-heading"
          className="font-serif text-2xl font-semibold text-brand-text sm:text-3xl"
        >
          How to Place, Energise &amp; Care
        </h2>
        <p className="text-sm leading-relaxed text-brand-muted">{placementGuide}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Step-by-Step Placement & Activation */}
        <div className="space-y-3 lg:col-span-7">
          {howToUseSteps.map((item) => (
            <div
              key={item.step}
              className="flex items-start gap-4 rounded-card border border-brand-border bg-brand-surface p-4 shadow-soft"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-green font-sans text-xs font-bold text-brand-bg">
                {item.step}
              </span>
              <div className="space-y-1">
                <h3 className="font-serif text-base font-semibold text-brand-text sm:text-lg">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-brand-muted">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Direction Compass + Care Checklist */}
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-card border border-brand-border bg-brand-surface p-5 shadow-soft">
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-brand-gold-dark">
              <Compass className="h-4 w-4 text-brand-green" aria-hidden />
              <span>Recommended Placement Zone</span>
            </div>
            <CompassDiagram direction={direction} />
          </div>

          <div className="rounded-card border border-brand-border bg-brand-ivory/40 p-5 shadow-soft">
            <div className="mb-3 flex items-center gap-2">
              <Droplets className="h-4 w-4 text-brand-green" aria-hidden />
              <h3 className="font-serif text-lg font-semibold text-brand-text">
                Care &amp; Cleansing
              </h3>
            </div>
            <ul className="space-y-2 text-sm text-brand-muted">
              {careInstructions.map((tip, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span
                    aria-hidden
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-gold-dark"
                  />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
