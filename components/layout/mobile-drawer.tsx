"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { User, Heart, MessageCircle, Home } from "lucide-react";
import type { NavMenuItem } from "@/lib/types/navigation";
import { SUPPORTED_CURRENCIES, type CurrencyCode } from "@/lib/utils/money";
import { useCurrencyStore } from "@/lib/stores/currency-store";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";

interface MobileDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: NavMenuItem[];
  whatsappUrl: string;
}

export function MobileDrawer({
  open,
  onOpenChange,
  items,
  whatsappUrl,
}: MobileDrawerProps) {
  const pathname = usePathname();
  const { currency, setCurrency } = useCurrencyStore();

  React.useEffect(() => {
    onOpenChange(false);
  }, [pathname, onOpenChange]);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="flex w-full max-w-sm flex-col overflow-y-auto p-0">
        <SheetHeader className="border-b border-brand-border bg-brand-ivory/60 px-6 py-5">
          <SheetTitle className="font-serif text-xl tracking-wide text-brand-green">
            SOUL &amp; HARMONY
          </SheetTitle>
          <SheetDescription className="text-xs">
            One World. Many Beliefs. Positive Living.
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          <div className="border-b border-brand-border pb-3.5">
            <Link
              href="/"
              onClick={() => onOpenChange(false)}
              aria-current={pathname === "/" ? "page" : undefined}
              className="flex min-h-[44px] items-center gap-2.5 font-serif text-lg font-medium text-brand-green hover:underline"
            >
              <Home className="h-4 w-4" aria-hidden />
              <span>Home</span>
            </Link>
          </div>
          <Accordion type="multiple" className="w-full">
            {items.map((item) => {
              if (!item.columns?.length) {
                return (
                  <div key={item.id} className="border-b border-brand-border py-3.5">
                    <Link
                      href={item.href}
                      className="block font-serif text-lg font-medium text-brand-green hover:underline"
                    >
                      {item.label}
                    </Link>
                  </div>
                );
              }

              return (
                <AccordionItem key={item.id} value={item.id}>
                  <AccordionTrigger className="py-3.5 text-lg">{item.label}</AccordionTrigger>
                  <AccordionContent className="space-y-4 pb-4">
                    <Link
                      href={item.href}
                      className="inline-block text-xs font-semibold uppercase tracking-wider text-brand-green underline"
                    >
                      Explore all {item.label} →
                    </Link>
                    {item.columns.map((col) => (
                      <div key={col.heading} className="space-y-1.5">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-gold-dark">
                          {col.heading}
                        </p>
                        <ul className="space-y-1.5 pl-1">
                          {col.links.map((link) => (
                            <li key={`${col.heading}-${link.href}-${link.label}`}>
                              <Link
                                href={link.href}
                                className="block py-0.5 text-sm text-brand-text hover:text-brand-green"
                              >
                                {link.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </AccordionContent>
                </AccordionItem>
              );
            })}
          </Accordion>
        </div>

        <div className="space-y-3 border-t border-brand-border bg-brand-ivory/40 px-6 py-5">
          <div className="grid grid-cols-2 gap-2">
            <Button asChild variant="secondary" size="sm" className="justify-start">
              <Link href="/account">
                <User className="h-4 w-4" />
                Account
              </Link>
            </Button>
            <Button asChild variant="secondary" size="sm" className="justify-start">
              <Link href="/account/wishlist">
                <Heart className="h-4 w-4" />
                Wishlist
              </Link>
            </Button>
          </div>

          <div className="flex items-center justify-between gap-2 rounded-lg border border-brand-border bg-brand-surface px-3 py-2">
            <label htmlFor="mobile-currency" className="text-xs font-medium text-brand-muted">
              Currency
            </label>
            <select
              id="mobile-currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="bg-transparent text-xs font-semibold text-brand-text outline-none"
            >
              {SUPPORTED_CURRENCIES.map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
            </select>
          </div>

          <Button asChild variant="primary" className="w-full">
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
              <MessageCircle className="h-4 w-4" />
              WhatsApp Guidance &amp; Help
            </a>
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
