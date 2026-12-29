"use client";

import Link from "next/link";
import { Bookmark, ArrowRight } from "lucide-react";
import { useKitStore } from "@/lib/stores/kit-store";
import { useCurrencyStore } from "@/lib/stores/currency-store";
import { formatMoney } from "@/lib/utils/money";
import { TRADITION_META } from "@/lib/types/tradition";
import { SectionHeading } from "@/components/common/section-heading";
import { EmptyState } from "@/components/common/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatSlugTitle } from "@/lib/utils/format";

export function AccountPlansClient() {
  const { savedPlanIds, kitsById } = useKitStore();
  const currency = useCurrencyStore((s) => s.currency);

  const savedKits = savedPlanIds
    .map((id) => kitsById[id])
    .filter((k): k is NonNullable<typeof k> => Boolean(k));

  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="Kit Builder"
        title="Saved Kits & Plans"
        subtitle="Revisit, customize, or add your personalized kits to bag."
      />

      {savedKits.length === 0 ? (
        <EmptyState
          icon={<Bookmark className="h-5 w-5" />}
          title="No saved kits yet"
          description="Use the 5-step Kit Builder to generate a personalized collection and save it here."
          action={
            <Button asChild variant="primary">
              <Link href="/kit-builder">Open Kit Builder</Link>
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {savedKits.map((kit) => {
            const trad = TRADITION_META[kit.answers.tradition];
            return (
              <Link
                key={kit.id}
                href={`/kit-builder/result/${kit.id}`}
                className="group flex flex-col justify-between rounded-card border border-brand-border bg-brand-surface p-5 shadow-soft transition-all hover:border-brand-gold"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Badge variant={kit.answers.tradition}>{trad.label}</Badge>
                    <Badge variant="secondary">{kit.answers.durationDays} days</Badge>
                  </div>
                  <h3 className="font-serif text-xl font-semibold text-brand-text group-hover:text-brand-green">
                    {formatSlugTitle(kit.answers.goal)} Kit
                  </h3>
                  <p className="text-xs text-brand-muted">{kit.items.length} items</p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-brand-border pt-3 text-sm">
                  <span className="font-semibold tabular-nums">
                    {formatMoney(kit.totalPaise, currency)}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-brand-green">
                    Open Kit <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
