import Link from "next/link";
import { ArrowRight, Building2 } from "lucide-react";
import { Container } from "@/components/common/container";
import { Button } from "@/components/ui/button";

export function CorporateBanner() {
  return (
    <section className="py-4 sm:py-5">
      <Container>
        <div className="flex flex-col items-start justify-between gap-4 rounded-card border border-brand-border bg-brand-ivory px-5 py-5 shadow-soft sm:px-7 lg:flex-row lg:items-center">
          <div className="flex items-start gap-4">
            <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-green text-brand-cream sm:flex">
              <Building2 className="h-5 w-5" aria-hidden />
            </div>
            <div className="space-y-1">
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-brand-gold-dark">
                Corporate &amp; Bulk Gifting
              </p>
              <h2 className="font-serif text-2xl font-semibold text-brand-text sm:text-3xl">
                Meaningful Gifts for Teams, Hospitality &amp; Celebrations
              </h2>
              <p className="text-sm text-brand-muted">
                Custom branding, respectful multi-faith options, and dedicated wholesale quotes.
              </p>
            </div>
          </div>

          <Button asChild variant="primary" size="lg" className="shrink-0">
            <Link href="/corporate">
              Get a Quote
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </Container>
    </section>
  );
}
