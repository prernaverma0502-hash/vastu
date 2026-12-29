import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Droplets,
  Flame,
  Gem,
  Infinity as InfinityIcon,
  Milk,
  Pyramid,
  Sparkles,
  Sun,
  TrendingUp,
  Turtle,
  type LucideIcon,
} from "lucide-react";
import type { ProductTile, SpaceInfo } from "@/lib/data/vastu";

const ICONS: Record<string, LucideIcon> = {
  pyramid: Pyramid,
  shell: Turtle,
  milk: Milk,
  horse: TrendingUp,
  sun: Sun,
  gem: Gem,
  spiral: InfinityIcon,
  flame: Flame,
  droplets: Droplets,
};

export function SpaceTiles({ spaces }: { spaces: SpaceInfo[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {spaces.map((space) => (
        <li key={space.slug}>
          <Link
            href={`/vastu/${space.slug}`}
            className="group block overflow-hidden rounded-xl border border-brand-border bg-brand-surface shadow-soft transition-colors hover:border-brand-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green"
          >
            <div className="relative aspect-[16/10] w-full bg-brand-ivory">
              <Image
                src={space.image}
                alt=""
                fill
                sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
                className="object-cover [@media(hover:hover)]:transition-transform [@media(hover:hover)]:duration-500 [@media(hover:hover)]:group-hover:scale-105"
              />
            </div>
            <div className="flex items-center justify-between gap-2 p-3">
              <span className="min-w-0 break-words font-serif text-sm font-semibold text-brand-text sm:text-base">
                {space.title}
              </span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0 text-brand-gold-dark" aria-hidden />
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function ProductIconTiles({ tiles }: { tiles: ProductTile[] }) {
  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
      {tiles.map((tile) => {
        const Icon = ICONS[tile.icon] ?? Sparkles;
        return (
          <li key={tile.label}>
            <Link
              href={tile.href}
              className="flex h-full min-h-[136px] flex-col items-center justify-center gap-3 rounded-card border border-brand-border bg-brand-surface p-5 text-center shadow-soft transition-all hover:-translate-y-0.5 hover:border-brand-gold hover:bg-brand-ivory/40 hover:shadow-soft-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-ivory text-brand-green">
                <Icon className="h-6 w-6" aria-hidden />
              </span>
              <span className="text-sm font-semibold leading-tight text-brand-text sm:text-[15px]">
                {tile.label}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
