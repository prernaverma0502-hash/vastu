"use client";

import type { ProductFaq } from "@/lib/types/catalog";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

interface ProductFaqsSectionProps {
  faqs: ProductFaq[];
}

export function ProductFaqsSection({ faqs }: ProductFaqsSectionProps) {
  if (faqs.length === 0) return null;

  return (
    <section
      aria-labelledby="product-faqs-heading"
      className="space-y-4 border-t border-brand-border pt-8"
    >
      <div className="max-w-2xl space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold-dark">
          Common Questions
        </p>
        <h2
          id="product-faqs-heading"
          className="font-serif text-2xl font-semibold text-brand-text sm:text-3xl"
        >
          Frequently Asked Questions
        </h2>
      </div>

      <div className="rounded-card border border-brand-border bg-brand-surface px-5 py-2 shadow-soft sm:px-6">
        <Accordion type="single" collapsible defaultValue="faq-0" className="w-full">
          {faqs.map((faq, idx) => (
            <AccordionItem
              key={`${faq.question}-${idx}`}
              value={`faq-${idx}`}
              className={idx === faqs.length - 1 ? "border-b-0" : undefined}
            >
              <AccordionTrigger className="text-left font-serif text-base font-semibold text-brand-text hover:no-underline sm:text-lg">
                {faq.question}
              </AccordionTrigger>
              <AccordionContent className="text-sm leading-relaxed text-brand-muted">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
