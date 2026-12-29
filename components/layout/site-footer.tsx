"use client";

import * as React from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Instagram, Youtube, Facebook, Mail } from "lucide-react";
import type { FooterColumn, SiteSettings } from "@/lib/types/navigation";
import { useCurrencyStore } from "@/lib/stores/currency-store";
import { Container } from "@/components/common/container";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

interface SiteFooterProps {
  columns: FooterColumn[];
  settings: SiteSettings;
}

const PAYMENT_BADGES = ["UPI", "Razorpay", "Visa", "Mastercard", "Stripe"];

export function SiteFooter({ columns, settings }: SiteFooterProps) {
  const [email, setEmail] = React.useState("");
  const currency = useCurrencyStore((s) => s.currency);

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes("@")) {
      toast.error("Please enter a valid email address.");
      return;
    }
    toast.success("Welcome to Soul & Harmony", {
      description: `${trimmed} has been subscribed to Positive Living updates.`,
    });
    setEmail("");
  };

  return (
    <footer className="relative overflow-hidden border-t border-brand-gold/30 bg-brand-green-dark text-brand-cream">
      {/* Subtle Mandala Motif */}
      <svg
        viewBox="0 0 240 240"
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 -right-16 h-80 w-80 text-brand-gold-light opacity-[0.06]"
        fill="none"
      >
        <circle cx="120" cy="120" r="108" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="120" cy="120" r="76" stroke="currentColor" strokeWidth="1.2" strokeDasharray="4 4" />
        <circle cx="120" cy="120" r="44" stroke="currentColor" strokeWidth="1.5" />
        <path
          d="M120 12C136 52 188 104 228 120C188 136 136 188 120 228C104 188 52 136 12 120C52 104 104 52 120 12Z"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      </svg>

      {/* Newsletter Strip */}
      <div className="relative border-b border-white/10 bg-brand-green py-6 sm:py-7">
        <Container className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
          <div className="space-y-1">
            <p className="inline-block rounded-pill bg-brand-green-dark/80 px-3 py-0.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-gold-light">
              Newsletter
            </p>
            <h2 className="font-serif text-2xl font-semibold text-white sm:text-3xl">
              Stay Connected With Positive Living
            </h2>
            <p className="text-sm text-brand-cream/85">
              Seasonal rituals, Vastu tips, and early access to curated gift collections.
            </p>
          </div>

          <form
            onSubmit={handleNewsletterSubmit}
            className="flex w-full max-w-md flex-col gap-2.5 sm:flex-row"
          >
            <label htmlFor="footer-newsletter-email" className="sr-only">
              Email address
            </label>
            <Input
              id="footer-newsletter-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="h-11 rounded-lg border-white/25 bg-white text-brand-text placeholder:text-brand-muted"
            />
            <Button
              type="submit"
              size="lg"
              className="h-11 shrink-0 rounded-lg bg-brand-gold font-semibold text-brand-text hover:bg-brand-gold-light"
            >
              Subscribe
            </Button>
          </form>
        </Container>
      </div>

      {/* Link Columns */}
      <Container className="py-7 sm:py-8">
        {/* Mobile Accordions */}
        <Accordion type="multiple" className="md:hidden">
          {columns.map((col) => (
            <AccordionItem key={col.heading} value={col.heading} className="border-brand-cream/15">
              <AccordionTrigger className="py-3 font-serif text-base font-semibold text-brand-gold-light">
                {col.heading}
              </AccordionTrigger>
              <AccordionContent>
                <ul className="space-y-2 pb-2">
                  {col.links.map((link) => (
                    <li key={`${col.heading}-${link.href}`}>
                      <Link
                        href={link.href}
                        className="block py-1 text-sm text-brand-cream/80 hover:text-brand-cream"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>

        {/* Desktop Grid */}
        <div className="hidden grid-cols-3 gap-8 md:grid lg:grid-cols-6">
          {columns.map((col) => (
            <div key={col.heading} className="space-y-3">
              <h3 className="font-serif text-base font-semibold tracking-wide text-brand-gold-light">
                {col.heading}
              </h3>
              <ul className="space-y-2">
                {col.links.map((link) => (
                  <li key={`${col.heading}-${link.href}`}>
                    <Link
                      href={link.href}
                      className="text-sm text-brand-cream/80 transition-colors hover:text-brand-cream focus-visible:outline-none focus-visible:underline"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Container>

      {/* Bottom Bar */}
      <div className="bg-brand-green-dark">
        <Container className="flex flex-col gap-6 border-t border-brand-cream/15 py-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-serif text-lg font-semibold tracking-wider text-brand-cream">
                SOUL &amp; HARMONY
              </span>
              <span className="text-xs text-brand-cream/75">
                · One World. Many Beliefs. Positive Living.
              </span>
            </div>
            <p className="text-xs text-brand-cream/75">
              {settings.copyright} · {settings.disclaimer}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {/* Social */}
            <div className="flex items-center gap-2">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-brand-cream/20 bg-brand-cream/10 text-brand-cream transition-colors hover:border-brand-gold-light hover:text-brand-gold-light"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-brand-cream/20 bg-brand-cream/10 text-brand-cream transition-colors hover:border-brand-gold-light hover:text-brand-gold-light"
              >
                <Youtube className="h-4 w-4" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-brand-cream/20 bg-brand-cream/10 text-brand-cream transition-colors hover:border-brand-gold-light hover:text-brand-gold-light"
              >
                <Facebook className="h-4 w-4" />
              </a>
              <a
                href={`mailto:${settings.supportEmail}`}
                aria-label="Email support"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-brand-cream/20 bg-brand-cream/10 text-brand-cream transition-colors hover:border-brand-gold-light hover:text-brand-gold-light"
              >
                <Mail className="h-4 w-4" />
              </a>
            </div>

            {/* Payment badges */}
            <div className="flex flex-wrap items-center gap-1.5">
              {PAYMENT_BADGES.map((method) => (
                <span
                  key={method}
                  className="rounded-md bg-white px-2.5 py-0.5 text-[11px] font-medium text-brand-text shadow-sm"
                >
                  {method}
                </span>
              ))}
              <span className="rounded-md bg-brand-mint px-2.5 py-0.5 text-[11px] font-semibold text-brand-on-mint">
                {currency}
              </span>
            </div>
          </div>
        </Container>
      </div>
    </footer>
  );
}
