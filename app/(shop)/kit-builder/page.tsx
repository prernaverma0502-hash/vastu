import { Suspense } from "react";
import type { Metadata } from "next";
import { Container } from "@/components/common/container";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { KitWizard } from "@/components/kit-builder/kit-wizard";

export const metadata: Metadata = {
  title: "Personal Kit Builder",
  description:
    "Answer 5 quick questions to build a tradition-safe spiritual or Vastu kit within your budget.",
  alternates: {
    canonical: "/kit-builder",
  },
};

export default function KitBuilderPage() {
  return (
    <main className="py-10 sm:py-14">
      <Container className="space-y-8">
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Kit Builder" }]} />
        {/* Reserve space while the wizard loads on the client, so the footer does not jump (CLS). */}
        <Suspense
          fallback={
            <div
              aria-hidden
              className="min-h-[640px] animate-pulse rounded-card border border-brand-border bg-brand-surface/60"
            />
          }
        >
          <KitWizard />
        </Suspense>
      </Container>
    </main>
  );
}
