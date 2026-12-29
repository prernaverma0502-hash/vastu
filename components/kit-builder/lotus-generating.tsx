"use client";

import { motion, useReducedMotion } from "framer-motion";

export function LotusGenerating() {
  const prefersReduced = useReducedMotion();

  return (
    <div className="flex min-h-[380px] flex-col items-center justify-center rounded-card border border-brand-border bg-brand-ivory/50 p-10 text-center shadow-soft">
      <svg
        viewBox="0 0 160 160"
        className="h-32 w-32 text-brand-green"
        fill="none"
        aria-hidden
      >
        <motion.circle
          cx="80"
          cy="80"
          r="66"
          stroke="rgb(var(--brand-accent))"
          strokeWidth="1.5"
          initial={{ pathLength: prefersReduced ? 1 : 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.8, ease: "easeInOut" }}
        />
        <motion.path
          d="M80 28C92 48 96 68 80 88C64 68 68 48 80 28Z"
          stroke="rgb(var(--brand-primary))"
          strokeWidth="2"
          initial={{ pathLength: prefersReduced ? 1 : 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.4, delay: 0.2, ease: "easeInOut" }}
        />
        <motion.path
          d="M80 88C98 76 116 64 124 48C122 68 106 86 80 94"
          stroke="rgb(var(--brand-primary))"
          strokeWidth="1.8"
          initial={{ pathLength: prefersReduced ? 1 : 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.4, delay: 0.4, ease: "easeInOut" }}
        />
        <motion.path
          d="M80 88C62 76 44 64 36 48C38 68 54 86 80 94"
          stroke="rgb(var(--brand-primary))"
          strokeWidth="1.8"
          initial={{ pathLength: prefersReduced ? 1 : 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.4, delay: 0.4, ease: "easeInOut" }}
        />
        <motion.path
          d="M42 106C56 98 104 98 118 106C106 120 54 120 42 106Z"
          stroke="rgb(var(--brand-accent))"
          strokeWidth="1.8"
          initial={{ pathLength: prefersReduced ? 1 : 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.2, delay: 0.6, ease: "easeInOut" }}
        />
      </svg>

      <p className="mt-5 text-xs font-medium uppercase tracking-[0.22em] text-brand-gold-dark">
        Curating Your Collection
      </p>
      <h2 className="mt-2 font-serif text-2xl font-semibold text-brand-text sm:text-3xl">
        Checking tradition compatibility &amp; balance…
      </h2>
      <p className="mt-2 max-w-md text-sm text-brand-muted">
        Selecting 3–7 harmonious items within your budget and preparing your personalized guide.
      </p>
    </div>
  );
}
