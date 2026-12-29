import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/common/container";
import { SectionHeading } from "@/components/common/section-heading";
import { Button } from "@/components/ui/button";

const PLANS = [
  { name: "Mini", desc: "Monthly incense & affirmation card", tag: "Starter" },
  { name: "Positive Living", desc: "Curated wellness & seasonal guide", tag: "Popular" },
  { name: "Plus", desc: "Crystals, rituals & digital audio", tag: "Balanced" },
  { name: "Premium Journey", desc: "Artisan pieces + expert Q&A", tag: "Luxury" },
];

export function SubscriptionsStrip() {
  return (
    <section className="border-y border-brand-border bg-brand-ivory/50 py-7 sm:py-9">
      <Container>
        <SectionHeading
          eyebrow="Subscriptions"
          title="Positive Living Plans"
          subtitle="Mindful rituals delivered every month, tailored to your tradition."
          action={
            <Button asChild variant="secondary">
              <Link href="/subscriptions">
                Compare 6 Plans
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          }
        />

        <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {PLANS.map((plan) => (
            <Link
              key={plan.name}
              href="/subscriptions"
              className="group flex h-full min-w-0 flex-col rounded-2xl border border-brand-border bg-brand-surface p-3.5 shadow-soft transition-[transform,border-color,box-shadow] duration-300 ease-luxury hover:border-brand-gold hover:shadow-soft-lg"
            >
              <span className="inline-block w-fit rounded-pill bg-brand-ivory px-2.5 py-0.5 text-[11px] font-medium text-brand-green">
                {plan.tag}
              </span>
              <h3 className="mt-2 line-clamp-1 font-serif text-lg font-semibold leading-snug text-brand-text group-hover:text-brand-green sm:text-xl">
                {plan.name}
              </h3>
              <p className="mt-0.5 line-clamp-2 text-xs leading-snug text-brand-muted">
                {plan.desc}
              </p>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
