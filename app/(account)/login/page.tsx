import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/common/container";
import { SectionHeading } from "@/components/common/section-heading";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Sign In",
};

export default function LoginPage() {
  return (
    <main className="py-12 sm:py-16">
      <Container size="narrow" className="space-y-6">
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Sign In" }]} />
        <div className="mx-auto max-w-md space-y-6 rounded-card border border-brand-border bg-brand-surface p-6 shadow-soft-lg sm:p-8">
          <SectionHeading
            eyebrow="Account"
            title="Welcome Back"
            subtitle="Sign in with a one-time code to view your orders, saved kits, and digital library."
          />
          <Suspense fallback={null}>
            <LoginForm />
          </Suspense>
          <div className="border-t border-brand-border pt-4 text-center">
            <Link
              href="/"
              className="text-sm font-medium text-brand-green hover:underline"
            >
              ← Back to Home
            </Link>
          </div>
        </div>
      </Container>
    </main>
  );
}
