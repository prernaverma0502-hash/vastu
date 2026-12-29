"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowLeftRight,
  Bookmark,
  BookOpen,
  Printer,
  RotateCcw,
  Share2,
  Sparkles,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { swapOptions } from "@/lib/data/kit";
import type { GeneratedKit, KitItem } from "@/lib/types/kit";
import { TRADITION_META } from "@/lib/types/tradition";
import { formatMoney } from "@/lib/utils/money";
import { useKitStore } from "@/lib/stores/kit-store";
import { useCartStore } from "@/lib/stores/cart-store";
import { useCurrencyStore } from "@/lib/stores/currency-store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/common/empty-state";
import { formatSlugTitle } from "@/lib/utils/format";
import { pageHero } from "@/lib/images";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useLastPathSegment } from "@/lib/hooks/use-last-path-segment";

interface KitResultClientProps {
  kitId: string;
}

export function KitResultClient({ kitId: kitIdProp }: KitResultClientProps) {
  const kitId = useLastPathSegment(kitIdProp);
  const router = useRouter();
  const { kitsById, savedPlanIds, updateKit, toggleSavePlan, resetWizard } =
    useKitStore();
  const addItem = useCartStore((s) => s.addItem);
  const currency = useCurrencyStore((s) => s.currency);

  const [mounted, setMounted] = React.useState(false);
  const [swapTarget, setSwapTarget] = React.useState<KitItem | null>(null);
  const [alternatives, setAlternatives] = React.useState<KitItem[]>([]);
  const [loadingAlts, setLoadingAlts] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const kit: GeneratedKit | undefined = mounted ? kitsById[kitId] : undefined;
  const isSaved = mounted ? savedPlanIds.includes(kitId) : false;

  const openSwapSheet = async (item: KitItem) => {
    if (!kit) return;
    setSwapTarget(item);
    setLoadingAlts(true);
    try {
      const opts = await swapOptions(kit, item.productId);
      setAlternatives(opts);
    } finally {
      setLoadingAlts(false);
    }
  };

  const handleApplySwap = (replacement: KitItem) => {
    if (!kit || !swapTarget) return;
    const nextItems = kit.items.map((item) =>
      item.productId === swapTarget.productId ? replacement : item
    );
    const nextTotal = nextItems.reduce((s, i) => s + i.pricePaise, 0);
    updateKit({ ...kit, items: nextItems, totalPaise: nextTotal });
    toast.success("Item swapped", { description: replacement.name });
    setSwapTarget(null);
  };

  const handleRemoveItem = (productId: string) => {
    if (!kit || kit.items.length <= 3) return;
    const nextItems = kit.items.filter((i) => i.productId !== productId);
    const nextTotal = nextItems.reduce((s, i) => s + i.pricePaise, 0);
    updateKit({ ...kit, items: nextItems, totalPaise: nextTotal });
    toast("Item removed from kit");
  };

  const handleAddEntireKit = () => {
    if (!kit) return;
    const goalLabel = formatSlugTitle(kit.answers.goal);
    const tradLabel = TRADITION_META[kit.answers.tradition].label;
    addItem({
      id: kit.id,
      type: "KIT",
      slug: `kit-builder/result/${kit.id}`,
      name: `${goalLabel} Kit (${tradLabel} · ${kit.answers.durationDays}d)`,
      subItems: kit.items.map((i) => ({ name: i.name, qty: 1 })),
      pricePaise: kit.totalPaise,
      image: kit.items[0]?.image ?? pageHero("kit-builder").src,
    });
    toast.success("Entire kit added to bag");
  };

  const handleSavePlan = () => {
    const saved = toggleSavePlan(kitId);
    toast.success(saved ? "Saved to My Plans" : "Removed from My Plans");
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Kit link copied to clipboard");
    } catch {
      toast.info("Copy the URL from your browser address bar to share.");
    }
  };

  const handleRestart = () => {
    resetWizard();
    router.push("/kit-builder");
  };

  if (!mounted) {
    return (
      <div className="rounded-card border border-brand-border bg-brand-surface p-10 text-center text-sm text-brand-muted">
        Loading your personalized kit…
      </div>
    );
  }

  if (!kit) {
    return (
      <EmptyState
        title="Kit not found on this device"
        description="Generated kits are saved locally in your browser. Start the 5-step Kit Builder to create a new personalized collection."
        action={
          <Button asChild variant="primary">
            <Link href="/kit-builder">Start Kit Builder</Link>
          </Button>
        }
      />
    );
  }

  const goalLabel = formatSlugTitle(kit.answers.goal);
  const tradMeta = TRADITION_META[kit.answers.tradition];
  const budgetPct = Math.min(
    100,
    Math.round((kit.totalPaise / kit.answers.budgetMaxPaise) * 100)
  );
  const recipientDisplay = kit.answers.recipientName.trim() || "Your Space";

  return (
    <div className="space-y-10">
      {/* Summary Header */}
      <div className="rounded-card border border-brand-border bg-brand-ivory/50 p-6 shadow-soft sm:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={kit.answers.tradition}>
                <span aria-hidden>{tradMeta.symbol}</span>
                {tradMeta.label}
              </Badge>
              <Badge variant="gold">{kit.answers.durationDays}-Day Plan</Badge>
            </div>
            <h1 className="font-serif text-3xl font-semibold text-brand-text sm:text-4xl">
              Your {goalLabel} Kit — {tradMeta.label} · {kit.answers.durationDays} days
            </h1>
            <p className="text-sm text-brand-muted">
              {kit.items.length} tradition-compatible items curated within your{" "}
              {formatMoney(kit.answers.budgetMaxPaise, currency)} budget.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" onClick={handleSavePlan}>
              <Bookmark className={`h-4 w-4 ${isSaved ? "fill-brand-green text-brand-green" : ""}`} />
              {isSaved ? "Saved" : "Save to My Plans"}
            </Button>
            <Button variant="secondary" size="sm" onClick={handleShare}>
              <Share2 className="h-4 w-4" />
              Share
            </Button>
            <Button variant="ghost" size="sm" onClick={handleRestart}>
              <RotateCcw className="h-4 w-4" />
              Restart
            </Button>
          </div>
        </div>

        {/* Budget Progress */}
        <div className="mt-6 space-y-2 border-t border-brand-border pt-4">
          <div className="flex items-center justify-between text-xs font-medium">
            <span className="text-brand-text">
              Kit Total: {formatMoney(kit.totalPaise, currency)}
            </span>
            <span className="text-brand-muted">
              Budget Limit: {formatMoney(kit.answers.budgetMaxPaise, currency)} ({budgetPct}%)
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-pill bg-brand-surface">
            <div
              className="h-full rounded-pill bg-brand-green transition-all"
              style={{ width: `${budgetPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Main Split: Items + Booklet/Actions */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Kit Item Cards */}
        <div className="space-y-4 lg:col-span-7">
          {kit.items.map((item) => (
            <article
              key={item.productId}
              className="flex flex-col gap-4 rounded-card border border-brand-border bg-brand-surface p-4 shadow-soft sm:flex-row sm:items-center"
            >
              <Link
                href={`/product/${item.slug}`}
                className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg border border-brand-border bg-brand-ivory"
              >
                <Image src={item.image} alt={item.name} fill className="object-cover" />
              </Link>

              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="secondary" className="text-[10px]">
                    {item.role}
                  </Badge>
                  <Badge variant={item.tradition} className="text-[10px]">
                    {TRADITION_META[item.tradition].label}
                  </Badge>
                </div>
                <Link
                  href={`/product/${item.slug}`}
                  className="block font-serif text-lg font-semibold text-brand-text hover:text-brand-green"
                >
                  {item.name}
                </Link>
                <p className="text-xs text-brand-muted">{item.meaning}</p>
                <p className="text-[11px] font-medium text-brand-gold-dark">
                  {item.placementGuide}
                </p>
              </div>

              <div className="flex shrink-0 flex-row items-center justify-between gap-2 sm:flex-col sm:items-end">
                <span className="text-sm font-semibold tabular-nums text-brand-text">
                  {formatMoney(item.pricePaise, currency)}
                </span>
                <div className="flex items-center gap-1.5">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => openSwapSheet(item)}
                  >
                    <ArrowLeftRight className="h-3.5 w-3.5" />
                    Swap
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleRemoveItem(item.productId)}
                    disabled={kit.items.length <= 3}
                    aria-label={`Remove ${item.name}`}
                    title={
                      kit.items.length <= 3
                        ? "Minimum 3 items required in a kit"
                        : "Remove item"
                    }
                    className="h-8 w-8"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Right: Booklet Preview + CTA */}
        <aside className="space-y-5 lg:col-span-5">
          {/* Booklet Preview */}
          <div className="rounded-card border border-brand-gold/40 bg-brand-ivory/50 p-6 shadow-soft print:border-none print:shadow-none">
            <div className="flex items-center justify-between gap-2 border-b border-brand-border pb-3">
              <div className="flex items-center gap-2 text-brand-green">
                <BookOpen className="h-4 w-4" aria-hidden />
                <span className="text-xs font-semibold uppercase tracking-[0.16em]">
                  Personalized Booklet Preview
                </span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => window.print()}
                className="print:hidden"
              >
                <Printer className="h-3.5 w-3.5" />
                Print
              </Button>
            </div>

            <div className="mt-4 space-y-3">
              <h2 className="font-serif text-2xl font-semibold text-brand-text">
                {kit.answers.durationDays}-Day {goalLabel} Practice for {recipientDisplay}
              </h2>
              <p className="text-xs leading-relaxed text-brand-muted">
                Tradition: <strong>{tradMeta.label}</strong> · Intended for:{" "}
                <strong className="capitalize">{kit.answers.recipient}</strong>
              </p>

              <div className="space-y-2 rounded-lg border border-brand-border bg-brand-surface p-3.5 text-xs">
                <p className="font-semibold text-brand-green">Daily 5-Minute Routine</p>
                <p className="text-brand-muted">
                  1. Morning: Keep your arranged items clean and spend 2 minutes setting a calm
                  intention for {goalLabel.toLowerCase()}.
                </p>
                <p className="text-brand-muted">
                  2. Evening: Record one moment of gratitude or clarity in your practice log.
                </p>
              </div>
            </div>
          </div>

          {/* Subscription Upsell for 90 / 365 days */}
          {kit.subscriptionUpsell && (
            <div className="rounded-card border border-brand-green/30 bg-brand-green p-5 text-brand-bg shadow-soft">
              <div className="flex items-center gap-2 text-brand-gold-light">
                <Sparkles className="h-4 w-4" />
                <span className="text-xs font-semibold uppercase tracking-wider">
                  Recommended Add-On
                </span>
              </div>
              <h3 className="mt-1.5 font-serif text-xl font-semibold">
                {kit.subscriptionUpsell.planName}
              </h3>
              <p className="mt-1 text-xs text-brand-ivory/90">
                {kit.subscriptionUpsell.reason}
              </p>
              <Button asChild variant="gold" size="sm" className="mt-4">
                <Link href="/subscriptions">Explore Plans →</Link>
              </Button>
            </div>
          )}

          <Button
            variant="primary"
            size="lg"
            onClick={handleAddEntireKit}
            className="w-full"
          >
            Add Entire Kit to Cart — {formatMoney(kit.totalPaise, currency)}
          </Button>

          <p className="text-center text-xs text-brand-muted">
            Symbolic &amp; cultural items. Results are not guaranteed.
          </p>
        </aside>
      </div>

      {/* Swap Sheet */}
      <Sheet open={Boolean(swapTarget)} onOpenChange={(o) => !o && setSwapTarget(null)}>
        <SheetContent side="right" className="overflow-y-auto">
          <SheetHeader className="border-b border-brand-border pb-4">
            <SheetTitle>Swap Item</SheetTitle>
            <SheetDescription>
              Tradition-safe, budget-safe alternatives for {swapTarget?.name}.
            </SheetDescription>
          </SheetHeader>

          <div className="mt-6 space-y-3">
            {loadingAlts ? (
              <p className="text-sm text-brand-muted">Finding compatible alternatives…</p>
            ) : alternatives.length === 0 ? (
              <p className="text-sm text-brand-muted">
                No other items fit the remaining budget and tradition rules for this slot.
              </p>
            ) : (
              alternatives.map((alt) => (
                <div
                  key={alt.productId}
                  className="flex items-center gap-3 rounded-card border border-brand-border bg-brand-surface p-3"
                >
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-brand-ivory">
                    <Image src={alt.image} alt={alt.name} fill className="object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-serif text-base font-semibold text-brand-text">
                      {alt.name}
                    </p>
                    <p className="text-xs text-brand-muted">
                      {formatMoney(alt.pricePaise, currency)}
                    </p>
                  </div>
                  <Button variant="secondary" size="sm" onClick={() => handleApplySwap(alt)}>
                    Select
                  </Button>
                </div>
              ))
            )}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
