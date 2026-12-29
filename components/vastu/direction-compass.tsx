"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Price } from "@/components/common/price";
import { productImage } from "@/lib/images";
import { cn } from "@/lib/utils/cn";
import type { DirectionWithProducts } from "@/lib/data/vastu";

interface DirectionCompassProps {
  directions: DirectionWithProducts[];
  initial?: DirectionWithProducts["id"];
}

// Positions on a 240x240 viewBox, clockwise from North.
const POS: Record<DirectionWithProducts["id"], { x: number; y: number }> = {
  N: { x: 120, y: 30 },
  NE: { x: 184, y: 56 },
  E: { x: 210, y: 120 },
  SE: { x: 184, y: 184 },
  S: { x: 120, y: 210 },
  SW: { x: 56, y: 184 },
  W: { x: 30, y: 120 },
  NW: { x: 56, y: 56 },
};

/** Interactive 8-direction Vastu compass. Arrow keys move between directions (radio-group pattern). */
export function DirectionCompass({ directions, initial = "NE" }: DirectionCompassProps) {
  const [activeId, setActiveId] = React.useState(initial);
  const buttonRefs = React.useRef<Record<string, SVGGElement | null>>({});
  const reduceMotion = useReducedMotion();
  const active = directions.find((d) => d.id === activeId) ?? directions[0]!;

  const move = (delta: number) => {
    const idx = directions.findIndex((d) => d.id === activeId);
    const next = directions[(idx + delta + directions.length) % directions.length]!;
    setActiveId(next.id);
    buttonRefs.current[next.id]?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      move(1);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      move(-1);
    }
  };

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12">
      <div className="mx-auto w-full max-w-[320px] sm:max-w-[360px]">
        <svg
          viewBox="0 0 240 240"
          className="h-auto w-full touch-manipulation"
          role="radiogroup"
          aria-label="Choose a direction"
          onKeyDown={onKeyDown}
        >
          <circle cx="120" cy="120" r="112" fill="rgb(var(--brand-bg))" stroke="rgb(var(--brand-border))" strokeWidth="1.5" />
          <circle cx="120" cy="120" r="72" fill="none" stroke="rgb(var(--brand-accent))" strokeWidth="1" strokeDasharray="3 4" />
          <line x1="120" y1="20" x2="120" y2="220" stroke="rgb(var(--brand-border))" />
          <line x1="20" y1="120" x2="220" y2="120" stroke="rgb(var(--brand-border))" />
          <line x1="49" y1="49" x2="191" y2="191" stroke="rgb(var(--brand-border))" opacity="0.6" />
          <line x1="191" y1="49" x2="49" y2="191" stroke="rgb(var(--brand-border))" opacity="0.6" />
          <circle cx="120" cy="120" r="24" fill="rgb(var(--brand-ivory))" stroke="rgb(var(--brand-accent))" />
          <text x="120" y="117" textAnchor="middle" fontSize="8" fill="rgb(var(--brand-muted))">
            Brahma-
          </text>
          <text x="120" y="127" textAnchor="middle" fontSize="8" fill="rgb(var(--brand-muted))">
            sthan
          </text>

          {directions.map((d) => {
            const p = POS[d.id];
            const isActive = d.id === activeId;
            return (
              <g
                key={d.id}
                ref={(el) => {
                  buttonRefs.current[d.id] = el;
                }}
                role="radio"
                aria-checked={isActive}
                aria-label={`${d.name}: ${d.element}`}
                tabIndex={isActive ? 0 : -1}
                onClick={() => setActiveId(d.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setActiveId(d.id);
                  }
                }}
                className="cursor-pointer outline-none [&:focus-visible>circle:first-child]:stroke-brand-green [&:focus-visible>circle:first-child]:[stroke-width:3]"
              >
                {/* 44px+ invisible touch target */}
                <circle cx={p.x} cy={p.y} r="24" fill="transparent" stroke="transparent" />
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={isActive ? 20 : 16}
                  fill={isActive ? "rgb(var(--brand-primary))" : "rgb(var(--brand-surface))"}
                  stroke={isActive ? "rgb(var(--brand-accent))" : "rgb(var(--brand-border))"}
                  strokeWidth={isActive ? 2 : 1}
                  style={{ transition: reduceMotion ? undefined : "r 200ms ease, fill 200ms ease" }}
                />
                <text
                  x={p.x}
                  y={p.y + 4}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight={isActive ? 700 : 500}
                  fill={isActive ? "rgb(var(--brand-bg))" : "rgb(var(--brand-text))"}
                  pointerEvents="none"
                >
                  {d.id}
                </text>
              </g>
            );
          })}
        </svg>
        <p className="mt-3 text-center text-xs text-brand-muted">
          Tap a direction, or use the arrow keys.
        </p>
      </div>

      <div aria-live="polite" className="min-w-0">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active.id}
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="space-y-5 rounded-card border border-brand-border bg-brand-surface p-5 shadow-soft sm:p-6"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-serif text-[clamp(1.25rem,1rem+1vw,1.625rem)] font-semibold text-brand-text">
                {active.name} <span className="text-brand-muted">({active.sanskrit})</span>
              </h3>
              <span className="rounded-pill bg-brand-ivory px-3 py-1 text-xs font-medium text-brand-green">
                Element: {active.element}
              </span>
            </div>
            <p className="text-sm font-medium text-brand-gold-dark">{active.theme}</p>
            <p className="max-w-[70ch] text-sm leading-relaxed text-brand-muted sm:text-base">
              {active.tip}
            </p>

            {active.products.length > 0 && (
              <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {active.products.map((p) => (
                  <li key={p.id}>
                    <Link
                      href={`/product/${p.slug}`}
                      className="flex min-h-[64px] items-center gap-3 rounded-lg border border-brand-border p-2 transition-colors hover:border-brand-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green"
                    >
                      <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md bg-brand-ivory">
                        <Image src={productImage(p, 0).src} alt="" fill sizes="48px" className="object-cover" />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium text-brand-text">{p.name}</span>
                        <Price paise={p.pricePaise} size="sm" />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </motion.div>
        </AnimatePresence>
        <p className={cn("mt-3 text-xs text-brand-muted")}>
          Direction associations vary between Vastu schools. These are traditional, symbolic suggestions.
        </p>
      </div>
    </div>
  );
}
