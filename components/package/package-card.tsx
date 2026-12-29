"use client";

import Link from "next/link";
import Image from "next/image";
import { Package, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import type { PackageSummary } from "@/lib/types/catalog";
import { TRADITION_META } from "@/lib/types/tradition";
import { packageImage } from "@/lib/images";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Price } from "@/components/common/price";

interface PackageCardProps {
  pkg: PackageSummary;
  className?: string;
}

export function PackageCard({ pkg, className }: PackageCardProps) {
  const traditionMeta = TRADITION_META[pkg.tradition];
  const formattedNumber = String(pkg.number).padStart(2, "0");
  const img = packageImage(pkg);

  return (
    <article
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-2xl border border-brand-border bg-brand-surface shadow-soft transition-all duration-300 hover:-translate-y-[3px] hover:border-brand-green/35 hover:shadow-soft-lg",
        className
      )}
    >
      <Link href={`/packages/${pkg.slug}`} className="relative aspect-[4/5] w-full overflow-hidden rounded-t-2xl bg-brand-ivory">
        <Image
          src={img.src}
          alt={img.alt}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 300px"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
        <div className="absolute left-3 top-3 flex items-center gap-1.5">
          <span className="rounded-pill border border-brand-mint-dark/60 bg-brand-mint px-2.5 py-0.5 font-mono text-[11px] font-semibold text-brand-on-mint shadow-soft">
            #{formattedNumber}
          </span>
          <span className="inline-flex items-center gap-1 rounded-pill border border-brand-border bg-brand-surface/95 px-2.5 py-0.5 text-[11px] font-medium text-brand-text">
            <Package className="h-3 w-3 text-brand-gold-dark" />
            {pkg.itemCount} items
          </span>
        </div>
      </Link>

      <div className="flex flex-1 flex-col justify-between gap-3 p-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <Badge variant="mint" className="text-[11px]">
              <span aria-hidden>{traditionMeta.symbol}</span>
              {traditionMeta.label}
            </Badge>
            <span className="truncate text-[11px] text-brand-muted">{pkg.collection}</span>
          </div>

          <Link href={`/packages/${pkg.slug}`} className="block">
            <h3 className="line-clamp-2 font-serif text-lg font-semibold leading-snug text-brand-text transition-colors group-hover:text-brand-green">
              {pkg.name}
            </h3>
          </Link>

          <p className="line-clamp-2 text-xs leading-relaxed text-brand-muted">
            {pkg.shortDesc}
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-brand-border/70 pt-3">
          <Price paise={pkg.pricePaise} compareAtPaise={pkg.compareAtPaise} size="sm" />
          <Link
            href={`/packages/${pkg.slug}`}
            className="inline-flex min-h-6 items-center gap-1 text-xs font-medium text-brand-muted transition-colors hover:text-brand-green hover:underline"
          >
            View
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export function PackageCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-brand-border bg-brand-surface shadow-soft">
      <Skeleton className="aspect-[4/5] w-full rounded-none" />
      <div className="space-y-3 p-4">
        <div className="flex items-center justify-between">
          <Skeleton className="h-5 w-20 rounded-pill" />
          <Skeleton className="h-4 w-24" />
        </div>
        <Skeleton className="h-5 w-4/5" />
        <Skeleton className="h-4 w-full" />
        <div className="flex items-center justify-between pt-2">
          <Skeleton className="h-5 w-28" />
          <Skeleton className="h-4 w-12" />
        </div>
      </div>
    </div>
  );
}
