import type { Metadata } from "next";
import { Container } from "@/components/common/container";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { KitResultClient } from "@/components/kit-builder/kit-result-client";
import { STATIC_ID_PLACEHOLDER } from "@/lib/hooks/static-id";

// Pre-render one placeholder page for the static export; the real id is read from the URL.
export function generateStaticParams() {
  return [{ id: STATIC_ID_PLACEHOLDER }];
}

export const metadata: Metadata = {
  title: "Your Personalized Kit",
};

export default async function KitResultPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <main className="py-10 sm:py-14">
      <Container className="space-y-8">
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: "Kit Builder", href: "/kit-builder" },
            { label: "Your Kit" },
          ]}
        />
        <KitResultClient kitId={id} />
      </Container>
    </main>
  );
}
