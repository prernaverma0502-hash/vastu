/** Types the pages import from `next`. Page metadata is applied by src/page-runner.tsx. */
export interface Metadata {
  title?: string | { default?: string; template?: string; absolute?: string };
  description?: string;
  alternates?: { canonical?: string };
  robots?: unknown;
  openGraph?: unknown;
  twitter?: unknown;
  [key: string]: unknown;
}

export type NextConfig = Record<string, unknown>;
