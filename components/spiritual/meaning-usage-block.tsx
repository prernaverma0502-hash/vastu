"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";

export function MeaningUsageBlock({
  traditionName,
  paragraphs,
}: {
  traditionName: string;
  paragraphs: string[];
}) {
  const [expanded, setExpanded] = React.useState(false);
  const first = paragraphs[0];
  const rest = paragraphs.slice(1);

  return (
    <div className="rounded-card border border-brand-border bg-brand-surface p-6 shadow-soft sm:p-8">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-brand-gold-dark">
        Cultural Context
      </p>
      <h2 className="mt-1 font-serif text-2xl font-semibold text-brand-text sm:text-3xl">
        Meaning &amp; Usage in {traditionName} Homes
      </h2>
      <div className="my-4 h-px w-16 bg-brand-gold" aria-hidden />

      <div className="max-w-[70ch] space-y-3 text-sm leading-relaxed text-brand-muted sm:text-base">
        {first && <p>{first}</p>}
        {expanded && rest.map((p, idx) => <p key={idx}>{p}</p>)}
      </div>

      {rest.length > 0 && (
        <Button
          variant="link"
          onClick={() => setExpanded((e) => !e)}
          aria-expanded={expanded}
          className="mt-2 gap-1.5"
        >
          <span>{expanded ? "Read less" : "Read more"}</span>
          <ChevronDown
            className={`h-4 w-4 transition-transform ${expanded ? "rotate-180" : ""}`}
          />
        </Button>
      )}
    </div>
  );
}
