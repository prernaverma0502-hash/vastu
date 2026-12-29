"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ArrowRight, ChevronDown, LayoutGrid, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import type { NavMenuItem } from "@/lib/types/navigation";
import { Container } from "@/components/common/container";

interface MegaMenuProps {
  items: NavMenuItem[];
  onOpenAllCategories?: () => void;
}

const QUICK_LINKS = [{ label: "Home", href: "/" }];

export function MegaMenu({ items, onOpenAllCategories }: MegaMenuProps) {
  const pathname = usePathname();
  const [openId, setOpenId] = React.useState<string | null>(null);
  const openTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const triggerRefs = React.useRef<Array<HTMLAnchorElement | null>>([]);
  const navRef = React.useRef<HTMLElement | null>(null);

  const clearTimers = React.useCallback(() => {
    if (openTimerRef.current) clearTimeout(openTimerRef.current);
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
  }, []);

  React.useEffect(() => {
    clearTimers();
    setOpenId(null);
  }, [pathname, clearTimers]);

  React.useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && openId) {
        setOpenId(null);
        const idx = items.findIndex((item) => item.id === openId);
        if (idx >= 0) triggerRefs.current[idx]?.focus();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [openId, items]);

  const handleMouseEnterItem = (item: NavMenuItem) => {
    clearTimers();
    if (!item.columns?.length) {
      closeTimerRef.current = setTimeout(() => setOpenId(null), 120);
      return;
    }
    openTimerRef.current = setTimeout(() => setOpenId(item.id), 120);
  };

  const handleMouseLeaveNav = () => {
    clearTimers();
    closeTimerRef.current = setTimeout(() => setOpenId(null), 180);
  };

  const handleTriggerKeyDown = (
    e: React.KeyboardEvent<HTMLAnchorElement>,
    idx: number,
    item: NavMenuItem
  ) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      const nextIdx = (idx + 1) % items.length;
      triggerRefs.current[nextIdx]?.focus();
      const nextItem = items[nextIdx];
      if (nextItem?.columns?.length && openId) setOpenId(nextItem.id);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      const prevIdx = (idx - 1 + items.length) % items.length;
      triggerRefs.current[prevIdx]?.focus();
      const prevItem = items[prevIdx];
      if (prevItem?.columns?.length && openId) setOpenId(prevItem.id);
    } else if (e.key === "ArrowDown" && item.columns?.length) {
      e.preventDefault();
      setOpenId(item.id);
    }
  };

  const activeItem = items.find((i) => i.id === openId);

  return (
    <nav
      ref={navRef}
      aria-label="Main navigation"
      onMouseLeave={handleMouseLeaveNav}
      className="relative hidden border-t border-white/10 bg-brand-green-dark text-brand-cream lg:block"
    >
      <Container>
        <div className="flex items-center justify-between gap-2">
          <ul className="flex flex-nowrap items-center gap-0.5 xl:gap-1">
            {/* All Categories */}
            <li>
              <button
                type="button"
                onClick={onOpenAllCategories}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
              >
                <LayoutGrid className="h-3.5 w-3.5 text-brand-gold" aria-hidden />
                <span>All Categories</span>
              </button>
            </li>

            {/* Quick Shopping Links */}
            {QUICK_LINKS.map((q) => {
              const isActive = q.href === "/" ? pathname === "/" : false;
              return (
                <li key={q.label}>
                  <Link
                    href={q.href}
                    className={cn(
                      "inline-flex items-center whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-white/10 hover:text-brand-gold-light",
                      isActive ? "font-semibold text-brand-gold-light" : "text-brand-cream/90"
                    )}
                  >
                    {q.label}
                  </Link>
                </li>
              );
            })}

            {/* Mega Menu Items from navigation.json */}
            {items
              .filter((item) => item.id !== "kit-builder")
              .map((item, idx) => {
                const hasSubmenu = Boolean(item.columns?.length);
                const isOpen = openId === item.id;
                const isActive =
                  pathname === item.href ||
                  (item.href !== "/" && pathname.startsWith(`${item.href}/`));
                const isPackages = item.id === "packages" || item.href === "/packages";

                return (
                  <li
                    key={item.id}
                    onMouseEnter={() => handleMouseEnterItem(item)}
                    className="relative"
                  >
                    <Link
                      ref={(el) => {
                        triggerRefs.current[idx] = el;
                      }}
                      href={item.href}
                      onFocus={() => {
                        if (hasSubmenu) setOpenId(item.id);
                        else setOpenId(null);
                      }}
                      onKeyDown={(e) => handleTriggerKeyDown(e, idx, item)}
                      aria-expanded={hasSubmenu ? isOpen : undefined}
                      className={cn(
                        "relative inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2 py-1.5 text-xs font-medium transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold",
                        isOpen || isActive
                          ? "font-semibold text-brand-gold-light"
                          : "text-brand-cream/90 hover:text-brand-gold-light"
                      )}
                    >
                      <span>{item.label}</span>
                      {isPackages && (
                        <span className="rounded bg-[#D83B2D] px-1.5 py-0.5 text-[9px] font-bold uppercase leading-none text-white">
                          Hot
                        </span>
                      )}
                      {hasSubmenu && (
                        <ChevronDown
                          className={cn(
                            "h-3 w-3 text-brand-cream/70 transition-transform duration-150",
                            isOpen && "rotate-180 text-brand-gold-light"
                          )}
                          aria-hidden
                        />
                      )}
                    </Link>
                  </li>
                );
              })}
          </ul>

          {/* Right Highlight CTA */}
          <Link
            href="/consultation"
            className="hidden shrink-0 items-center gap-1.5 rounded-pill bg-brand-gold px-3 py-1 text-[11px] font-semibold text-brand-text shadow-sm transition-colors hover:bg-brand-gold-light lg:inline-flex"
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden />
            <span className="hidden xl:inline">Get Personalized</span>
            <span>Vastu Guidance</span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden />
          </Link>
        </div>
      </Container>

      {activeItem && activeItem.columns && (
        <div
          onMouseEnter={clearTimers}
          className="absolute left-0 right-0 top-full z-40 mx-auto max-w-5xl rounded-b-xl border-x border-b border-brand-border bg-brand-surface text-brand-text shadow-soft-lg"
        >
          <div className="px-6 py-4">
            <div className="grid grid-cols-12 gap-6">
              <div
                className={cn(
                  "grid gap-5",
                  activeItem.featured ? "col-span-9" : "col-span-12",
                  activeItem.columns.length === 1 && "grid-cols-1",
                  activeItem.columns.length === 2 && "grid-cols-2",
                  activeItem.columns.length >= 3 && "grid-cols-3"
                )}
              >
                {activeItem.columns.map((col) => (
                  <div key={col.heading} className="space-y-2">
                    <p className="border-b border-brand-border pb-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-gold-dark">
                      {col.heading}
                    </p>
                    <ul className="space-y-1.5">
                      {col.links.map((link) => (
                        <li key={`${col.heading}-${link.href}-${link.label}`}>
                          <Link
                            href={link.href}
                            className="flex items-center gap-2 text-xs text-brand-text transition-colors hover:text-brand-green focus-visible:outline-none focus-visible:underline"
                          >
                            {link.image && (
                              <span className="relative h-5 w-5 shrink-0 overflow-hidden rounded bg-brand-ivory">
                                <Image
                                  src={link.image}
                                  alt={link.imageAlt ?? link.label}
                                  fill
                                  sizes="20px"
                                  className="object-cover"
                                />
                              </span>
                            )}
                            <span>{link.label}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              {activeItem.featured && (
                <div className="col-span-3">
                  <Link
                    href={activeItem.featured.href}
                    className="group block overflow-hidden rounded-lg border border-brand-border bg-brand-ivory/60 p-2.5 transition-all hover:border-brand-gold hover:shadow-soft"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden rounded bg-brand-ivory">
                      <Image
                        src={activeItem.featured.image}
                        alt={activeItem.featured.imageAlt}
                        fill
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate font-serif text-sm font-semibold text-brand-text">
                          {activeItem.featured.title}
                        </p>
                        <p className="line-clamp-1 text-[11px] text-brand-muted">
                          {activeItem.featured.subtitle}
                        </p>
                      </div>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-brand-gold-dark transition-transform group-hover:translate-x-1" />
                    </div>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
