"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { AlertTriangle, Check, Gift } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils/cn";
import type { PackageDetail } from "@/lib/types/catalog";
import { TRADITION_META } from "@/lib/types/tradition";
import { validateItemSet } from "@/lib/rules/tradition";
import { formatMoney } from "@/lib/utils/money";
import { useCurrencyStore } from "@/lib/stores/currency-store";
import { useCartStore, type BoxType } from "@/lib/stores/cart-store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { ProductGallery } from "@/components/product/product-gallery";
import { CompassDiagram } from "@/components/product/compass-diagram";
import { Price } from "@/components/common/price";
import { RatingStars } from "@/components/common/rating-stars";
import { formatSlugTitle } from "@/lib/utils/format";

interface PackageDetailClientProps {
  pkg: PackageDetail;
}

const BOX_OPTIONS: Array<{
  id: BoxType;
  label: string;
  addonPaise: number;
  desc: string;
}> = [
  { id: "STANDARD", label: "Standard Box", addonPaise: 0, desc: "Recyclable ivory kraft box" },
  { id: "PREMIUM", label: "Premium (+₹300)", addonPaise: 30000, desc: "Linen-textured keepsake box" },
  { id: "LUXURY", label: "Luxury (+₹800)", addonPaise: 80000, desc: "Gold-foiled presentation chest" },
];

export function PackageDetailClient({ pkg }: PackageDetailClientProps) {
  const currency = useCurrencyStore((s) => s.currency);
  const addItem = useCartStore((s) => s.addItem);

  const [boxType, setBoxType] = React.useState<BoxType>(pkg.boxTypes[0] ?? "STANDARD");
  const [includeGiftMsg, setIncludeGiftMsg] = React.useState(false);
  const [giftMessage, setGiftMessage] = React.useState("");

  // Selected alternative per group
  const [selectedAlt, setSelectedAlt] = React.useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const group of pkg.alternativeGroups) {
      if (group.options[0]) {
        init[group.groupId] = group.options[0].productId;
      }
    }
    return init;
  });

  const activeBox = BOX_OPTIONS.find((b) => b.id === boxType) ?? BOX_OPTIONS[0]!;
  const totalPackagePaise = pkg.pricePaise + activeBox.addonPaise;
  const totalWorthPaise = pkg.worthPaise + activeBox.addonPaise;
  const traditionMeta = TRADITION_META[pkg.tradition];

  // Resolve active alternative items + validate tradition compatibility
  const chosenAlternatives = pkg.alternativeGroups
    .map((g) => g.options.find((o) => o.productId === selectedAlt[g.groupId]) ?? g.options[0])
    .filter((o): o is NonNullable<typeof o> => Boolean(o));

  const traditionCheck = React.useMemo(() => {
    return validateItemSet([
      pkg.tradition,
      ...pkg.items.map((i) => i.tradition),
      ...chosenAlternatives.map((a) => a.tradition),
    ]);
  }, [pkg.tradition, pkg.items, chosenAlternatives]);

  const handleAddPackage = () => {
    if (!traditionCheck.valid) {
      toast.error(traditionCheck.error ?? "Incompatible tradition selection.");
      return;
    }

    const subItems = [
      ...pkg.items.map((i) => ({ name: i.name, qty: i.qty })),
      ...chosenAlternatives.map((a) => ({ name: `${a.name} (Option)`, qty: a.qty })),
    ];

    addItem({
      id: pkg.id,
      type: "PACKAGE",
      slug: pkg.slug,
      name: `#${String(pkg.number).padStart(2, "0")} ${pkg.name}`,
      boxType,
      giftMessage: includeGiftMsg && giftMessage.trim() ? giftMessage.trim() : undefined,
      subItems,
      pricePaise: totalPackagePaise,
      image: pkg.image.url,
    });

    toast.success("Package added to bag", {
      description: pkg.name,
    });
  };

  return (
    <div className="space-y-14">
      {/* Top Split */}
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <ProductGallery images={pkg.gallery} productName={pkg.name} />
        </div>

        <div className="space-y-6 lg:col-span-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-pill bg-brand-green px-3 py-0.5 font-mono text-xs font-semibold text-brand-bg">
                #{String(pkg.number).padStart(2, "0")}
              </span>
              <Badge variant={pkg.tradition}>
                <span aria-hidden>{traditionMeta.symbol}</span>
                {traditionMeta.label}
              </Badge>
              {pkg.goals.map((g) => (
                <Badge key={g} variant="secondary">
                  {formatSlugTitle(g)}
                </Badge>
              ))}
            </div>

            <h1 className="font-serif text-3xl font-semibold leading-tight text-brand-text sm:text-4xl">
              {pkg.name}
            </h1>

            <p className="text-sm leading-relaxed text-brand-muted sm:text-base">
              {pkg.shortDesc}
            </p>
          </div>

          {/* Price + Worth */}
          <div className="space-y-1 border-y border-brand-border py-4">
            <Price paise={totalPackagePaise} compareAtPaise={totalWorthPaise} size="lg" />
            <p className="text-xs text-brand-green">
              Worth {formatMoney(totalWorthPaise, currency)} if bought separately · You save{" "}
              {formatMoney(pkg.savingsPaise, currency)}
            </p>
          </div>

          {/* Box Type Selector */}
          <div className="space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-gold-dark">
              Presentation Box
            </p>
            <div className="grid gap-2.5 sm:grid-cols-3">
              {BOX_OPTIONS.filter((b) => pkg.boxTypes.includes(b.id)).map((opt) => {
                const selected = boxType === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setBoxType(opt.id)}
                    className={cn(
                      "rounded-card border p-3 text-left transition-all",
                      selected
                        ? "border-brand-green bg-brand-ivory/70 shadow-soft"
                        : "border-brand-border bg-brand-surface hover:border-brand-gold"
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-brand-text">{opt.label}</span>
                      {selected && <Check className="h-3.5 w-3.5 text-brand-green" />}
                    </div>
                    <p className="mt-0.5 text-[11px] text-brand-muted">{opt.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Gift Message */}
          <div className="space-y-2.5 rounded-card border border-brand-border bg-brand-ivory/40 p-4">
            <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-brand-text">
              <Checkbox
                checked={includeGiftMsg}
                onCheckedChange={(v) => setIncludeGiftMsg(v === true)}
              />
              <Gift className="h-4 w-4 text-brand-gold-dark" aria-hidden />
              <span>Add a printed gift message</span>
            </label>
            {includeGiftMsg && (
              <Textarea
                value={giftMessage}
                onChange={(e) => setGiftMessage(e.target.value)}
                maxLength={200}
                placeholder="Write a warm note to be printed on ivory card..."
                className="bg-brand-surface text-sm"
              />
            )}
          </div>

          {/* Tradition validation warning if incompatible alternative picked */}
          {!traditionCheck.valid && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-card border border-red-300 bg-red-50 p-3.5 text-xs text-red-800"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <p className="font-semibold">Incompatible tradition selection</p>
                <p>{traditionCheck.error}. Choose a compatible option below to continue.</p>
              </div>
            </div>
          )}

          <Button
            variant="primary"
            size="lg"
            onClick={handleAddPackage}
            disabled={!traditionCheck.valid}
            className="w-full"
          >
            Add Package to Cart — {formatMoney(totalPackagePaise, currency)}
          </Button>

          <p className="text-xs text-brand-muted">
            Symbolic &amp; cultural items. Results are not guaranteed.
          </p>
        </div>
      </div>

      {/* What's Inside + Alternatives */}
      <section className="space-y-6 border-t border-brand-border pt-12">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-brand-gold-dark">
            Curated Contents
          </p>
          <h2 className="mt-1 font-serif text-3xl font-semibold text-brand-text">
            What&rsquo;s Inside ({pkg.items.length} Core Items)
          </h2>
        </div>

        <div className="divide-y divide-brand-border rounded-card border border-brand-border bg-brand-surface shadow-soft">
          {pkg.items.map((item) => (
            <Link
              key={item.productId}
              href={`/product/${item.slug}`}
              className="group flex items-center gap-4 p-4 transition-colors hover:bg-brand-ivory/40"
            >
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-brand-border bg-brand-ivory">
                <Image src={item.image} alt={item.name} fill className="object-cover" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="font-serif text-lg font-semibold text-brand-text group-hover:text-brand-green">
                    {item.name}
                  </p>
                  <Badge variant={item.tradition} className="text-[10px]">
                    {TRADITION_META[item.tradition].label}
                  </Badge>
                </div>
                <p className="truncate text-xs text-brand-muted">{item.meaning}</p>
              </div>
              <span className="shrink-0 text-sm font-medium tabular-nums text-brand-text">
                {formatMoney(item.pricePaise, currency)}
              </span>
            </Link>
          ))}
        </div>

        {/* Alternative Options Block */}
        {pkg.alternativeGroups.length > 0 && (
          <div className="space-y-4 rounded-card border border-brand-border bg-brand-ivory/40 p-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-gold-dark">
                Tradition-Validated Options
              </p>
              <p className="mt-1 text-sm text-brand-muted">
                Customize optional pieces while keeping your package aligned with one sacred
                tradition + universal items.
              </p>
            </div>

            {pkg.alternativeGroups.map((group) => (
              <div key={group.groupId} className="space-y-2.5">
                <p className="text-sm font-medium text-brand-text">{group.label}</p>
                <div className="grid gap-3 sm:grid-cols-3">
                  {group.options.map((opt) => {
                    const selected = selectedAlt[group.groupId] === opt.productId;
                    const wouldBeValid = validateItemSet([
                      pkg.tradition,
                      ...pkg.items.map((i) => i.tradition),
                      opt.tradition,
                    ]).valid;

                    return (
                      <button
                        key={opt.productId}
                        type="button"
                        onClick={() =>
                          setSelectedAlt((prev) => ({
                            ...prev,
                            [group.groupId]: opt.productId,
                          }))
                        }
                        className={cn(
                          "flex flex-col justify-between rounded-card border p-3.5 text-left transition-all",
                          selected
                            ? wouldBeValid
                              ? "border-brand-green bg-brand-surface shadow-soft"
                              : "border-red-400 bg-red-50"
                            : "border-brand-border bg-brand-surface hover:border-brand-gold"
                        )}
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <Badge variant={opt.tradition} className="text-[10px]">
                              {TRADITION_META[opt.tradition].label}
                            </Badge>
                            {!wouldBeValid && (
                              <span className="text-[10px] font-medium text-red-700">
                                Incompatible
                              </span>
                            )}
                          </div>
                          <p className="font-serif text-base font-semibold text-brand-text">
                            {opt.name}
                          </p>
                        </div>
                        <p className="mt-2 text-xs text-brand-muted">
                          Worth {formatMoney(opt.pricePaise, currency)}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* How to Use + Placement + Reviews */}
      <section className="grid gap-6 border-t border-brand-border pt-12 lg:grid-cols-2">
        <div className="space-y-4 rounded-card border border-brand-border bg-brand-surface p-6 shadow-soft">
          <h2 className="font-serif text-2xl font-semibold text-brand-text">
            How to Use &amp; Arrange
          </h2>
          <p className="text-sm leading-relaxed text-brand-muted">{pkg.howToUse}</p>
          <p className="text-sm leading-relaxed text-brand-muted">{pkg.placementSummary}</p>
          <CompassDiagram direction={pkg.placementDirection} />
        </div>

        <div className="space-y-4 rounded-card border border-brand-border bg-brand-surface p-6 shadow-soft">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-semibold text-brand-text">
              Package Reviews
            </h2>
            <RatingStars rating={4.9} reviewCount={42} size="md" />
          </div>
          <div className="space-y-3">
            <div className="rounded-lg border border-brand-border bg-brand-ivory/40 p-4">
              <RatingStars rating={5} />
              <p className="mt-1.5 font-serif text-base font-semibold text-brand-text">
                Thoughtful housewarming gift
              </p>
              <p className="mt-1 text-xs leading-relaxed text-brand-muted">
                The keepsake box and printed placement card made unboxing effortless. Every item
                felt cohesive. — Kavita R., Pune
              </p>
            </div>
            <div className="rounded-lg border border-brand-border bg-brand-ivory/40 p-4">
              <RatingStars rating={5} />
              <p className="mt-1.5 font-serif text-base font-semibold text-brand-text">
                Great savings vs buying individually
              </p>
              <p className="mt-1 text-xs leading-relaxed text-brand-muted">
                Everything arrived securely packed and ready to gift. — Arjun S., Bengaluru
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
