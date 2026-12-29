import Link from "next/link";
import { Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/common/container";

export default function NotFound() {
  return (
    <main className="flex min-h-[75vh] items-center py-20">
      <Container size="narrow" className="text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-brand-gold/40 bg-brand-ivory text-brand-green shadow-soft">
          <Compass className="h-7 w-7 text-brand-gold-dark" />
        </div>
        <p className="text-xs font-medium uppercase tracking-[0.25em] text-brand-gold-dark">
          404 · Page Not Found
        </p>
        <h1 className="mt-3 font-serif text-4xl font-semibold text-brand-text sm:text-5xl">
          This path leads elsewhere
        </h1>
        <div className="mx-auto my-5 h-px w-16 bg-brand-gold" aria-hidden />
        <p className="mx-auto max-w-md text-sm leading-relaxed text-brand-muted sm:text-base">
          The page you are looking for may have moved or is no longer available. Return home or
          explore our shop and curated packages.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button asChild variant="primary">
            <Link href="/">Back to Home</Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href="/shop">Shop</Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href="/packages">Packages</Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href="/vastu">Vastu</Link>
          </Button>
        </div>
      </Container>
    </main>
  );
}
