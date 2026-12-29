"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Container } from "@/components/common/container";
import { ErrorState } from "@/components/common/error-state";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-[75vh] items-center py-20">
      <Container size="narrow">
        <ErrorState
          title="An unexpected pause occurred"
          description="We encountered an error while loading this page. You can try again or return to the home page."
          onRetry={reset}
          action={
            <div className="flex flex-wrap items-center justify-center gap-2">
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
          }
        />
      </Container>
    </main>
  );
}
