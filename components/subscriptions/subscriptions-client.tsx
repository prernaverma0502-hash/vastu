"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Check, Sparkles } from "lucide-react";
import { toast } from "sonner";
import type { SubscriptionPlan } from "@/lib/data/services";
import { TRADITIONS, TRADITION_META, type Tradition } from "@/lib/types/tradition";
import { pageHero, subscriptionImage } from "@/lib/images";
import Image from "next/image";
import { formatMoney } from "@/lib/utils/money";
import { useCurrencyStore } from "@/lib/stores/currency-store";
import { useCartStore } from "@/lib/stores/cart-store";
import { cn } from "@/lib/utils/cn";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

type Interval = "MONTHLY" | "QUARTERLY" | "YEARLY";

const INTERVAL_CONFIG: Record<
  Interval,
  { label: string; months: number; discountPct: number }
> = {
  MONTHLY: { label: "Monthly", months: 1, discountPct: 0 },
  QUARTERLY: { label: "Quarterly (Save 10%)", months: 3, discountPct: 10 },
  YEARLY: { label: "Yearly (Save 20%)", months: 12, discountPct: 20 },
};

const GOAL_CHOICES = ["Home Harmony", "Peace & Calm", "Wealth", "Spiritual Growth"];

export function SubscriptionsClient({ plans }: { plans: SubscriptionPlan[] }) {
  const router = useRouter();
  const currency = useCurrencyStore((s) => s.currency);
  const addItem = useCartStore((s) => s.addItem);

  const [interval, setInterval] = React.useState<Interval>("MONTHLY");
  const [selectedPlan, setSelectedPlan] = React.useState<SubscriptionPlan | null>(null);
  const [prefTradition, setPrefTradition] = React.useState<Tradition>("UNIVERSAL");
  const [prefGoal, setPrefGoal] = React.useState(GOAL_CHOICES[0]!);

  const cfg = INTERVAL_CONFIG[interval];

  const computePlanPrice = (monthlyPaise: number) => {
    const raw = monthlyPaise * cfg.months;
    return Math.round(raw * (1 - cfg.discountPct / 100));
  };

  const handleConfirmSubscription = () => {
    if (!selectedPlan) return;
    const pricePaise = computePlanPrice(selectedPlan.monthlyPaise);
    addItem(
      {
        id: `${selectedPlan.slug}-${interval.toLowerCase()}`,
        type: "SUBSCRIPTION",
        slug: "subscriptions",
        name: `${selectedPlan.name} Plan (${cfg.label.split(" ")[0]})`,
        variantName: `${TRADITION_META[prefTradition].label} · ${prefGoal}`,
        pricePaise,
        image: pageHero("subscriptions").src,
      },
      1,
      { openDrawer: false }
    );
    toast.success("Subscription added to checkout");
    setSelectedPlan(null);
    router.push("/checkout");
  };

  return (
    <div className="space-y-14">
      {/* Interval Toggle */}
      <div className="flex justify-center">
        <div className="inline-flex flex-wrap gap-1 rounded-pill border border-brand-border bg-brand-ivory/60 p-1">
          {(Object.keys(INTERVAL_CONFIG) as Interval[]).map((key) => {
            const active = interval === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setInterval(key)}
                className={cn(
                  "rounded-pill px-4 py-2 text-xs font-medium transition-colors sm:text-sm",
                  active
                    ? "bg-brand-green text-brand-bg shadow-soft"
                    : "text-brand-text hover:text-brand-green"
                )}
              >
                {INTERVAL_CONFIG[key].label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 6 Plan Cards */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {plans.map((plan) => {
          const price = computePlanPrice(plan.monthlyPaise);
          const img = subscriptionImage(plan.slug, plan.name);
          return (
            <article
              key={plan.slug}
              className="group flex flex-col justify-between rounded-card border border-brand-border bg-brand-surface p-6 shadow-soft transition-all hover:border-brand-gold"
            >
              <div className="space-y-4">
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-brand-ivory">
                  <Image
                    src={img.src}
                    alt={img.alt}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Badge variant="gold">{plan.badge}</Badge>
                  <span className="text-xs text-brand-muted">{plan.itemsPerBox}</span>
                </div>

                <div>
                  <h2 className="font-serif text-2xl font-semibold text-brand-text">
                    {plan.name}
                  </h2>
                  <p className="mt-1 text-xs text-brand-muted">{plan.tagline}</p>
                </div>

                <div className="border-y border-brand-border py-3">
                  <span className="font-serif text-3xl font-semibold tabular-nums text-brand-text">
                    {formatMoney(price, currency)}
                  </span>
                  <span className="ml-1 text-xs text-brand-muted">
                    / {interval === "MONTHLY" ? "month" : interval === "QUARTERLY" ? "quarter" : "year"}
                  </span>
                </div>

                <ul className="space-y-2 text-xs text-brand-text">
                  {plan.benefits.map((b) => (
                    <li key={b} className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 shrink-0 text-brand-green" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Button
                variant="primary"
                className="mt-6 w-full"
                onClick={() => setSelectedPlan(plan)}
              >
                <Sparkles className="h-4 w-4" />
                Subscribe
              </Button>
            </article>
          );
        })}
      </div>

      {/* Comparison: Stacked Cards on Mobile, Table on Desktop */}
      <div className="space-y-4">
        <h2 className="font-serif text-2xl font-semibold text-brand-text">
          Compare All 6 Plans
        </h2>

        {/* Mobile Stacked Comparison */}
        <div className="grid gap-3 md:hidden">
          {plans.map((p) => (
            <div
              key={p.slug}
              className="rounded-card border border-brand-border bg-brand-surface p-4 shadow-soft"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-lg font-semibold text-brand-text">{p.name}</h3>
                <Badge variant="secondary">{p.itemsPerBox}</Badge>
              </div>
              <dl className="mt-3 grid grid-cols-2 gap-y-1.5 text-xs">
                <dt className="text-brand-muted">Crystals</dt>
                <dd className="font-medium text-brand-text">
                  {p.crystalsIncluded ? "Included" : "—"}
                </dd>
                <dt className="text-brand-muted">Digital Library</dt>
                <dd className="font-medium text-brand-text">
                  {p.digitalIncluded ? "Included" : "—"}
                </dd>
                <dt className="text-brand-muted">Consultation</dt>
                <dd className="font-medium text-brand-text">{p.consultDiscount}</dd>
              </dl>
            </div>
          ))}
        </div>

        {/* Desktop Table */}
        <div className="hidden overflow-x-auto rounded-card border border-brand-border bg-brand-surface shadow-soft md:block">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-brand-border bg-brand-ivory/50 text-brand-text">
              <tr>
                <th className="p-4 font-semibold">Feature</th>
                {plans.map((p) => (
                  <th key={p.slug} className="p-4 font-serif text-base font-semibold">
                    {p.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border text-brand-muted">
              <tr>
                <td className="p-4 font-medium text-brand-text">Items per box</td>
                {plans.map((p) => (
                  <td key={p.slug} className="p-4">{p.itemsPerBox}</td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-brand-text">Crystals included</td>
                {plans.map((p) => (
                  <td key={p.slug} className="p-4">
                    {p.crystalsIncluded ? "✓" : "—"}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-brand-text">Digital library</td>
                {plans.map((p) => (
                  <td key={p.slug} className="p-4">
                    {p.digitalIncluded ? "✓" : "—"}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-brand-text">Consultation perk</td>
                {plans.map((p) => (
                  <td key={p.slug} className="p-4">{p.consultDiscount}</td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* FAQ */}
      <div className="rounded-card border border-brand-border bg-brand-surface p-6 shadow-soft">
        <h2 className="mb-3 font-serif text-2xl font-semibold text-brand-text">
          Subscription FAQs
        </h2>
        <Accordion type="single" collapsible>
          <AccordionItem value="s1">
            <AccordionTrigger>Are boxes tailored to my tradition?</AccordionTrigger>
            <AccordionContent>
              Yes. When you subscribe, you choose your preferred tradition and life goal so we
              never mix sacred items across traditions.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="s2">
            <AccordionTrigger>Can I pause or cancel anytime?</AccordionTrigger>
            <AccordionContent>
              Yes, you can manage or cancel your plan directly from your Account Subscriptions page.
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>

      {/* Preference Mini-Form Dialog */}
      <Dialog open={Boolean(selectedPlan)} onOpenChange={(o) => !o && setSelectedPlan(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Customize Your {selectedPlan?.name} Plan</DialogTitle>
            <DialogDescription>
              Select your tradition and primary focus so every box respects your beliefs.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <label htmlFor="sub-trad" className="text-xs font-medium text-brand-text">
                Preferred Tradition
              </label>
              <select
                id="sub-trad"
                value={prefTradition}
                onChange={(e) => setPrefTradition(e.target.value as Tradition)}
                className="flex h-10 w-full rounded-lg border border-brand-border bg-brand-surface px-3.5 text-sm text-brand-text"
              >
                {TRADITIONS.map((t) => (
                  <option key={t} value={t}>
                    {TRADITION_META[t].label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="sub-goal" className="text-xs font-medium text-brand-text">
                Primary Goal
              </label>
              <select
                id="sub-goal"
                value={prefGoal}
                onChange={(e) => setPrefGoal(e.target.value)}
                className="flex h-10 w-full rounded-lg border border-brand-border bg-brand-surface px-3.5 text-sm text-brand-text"
              >
                {GOAL_CHOICES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <DialogFooter>
            <Button variant="primary" onClick={handleConfirmSubscription}>
              Continue to Checkout
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
