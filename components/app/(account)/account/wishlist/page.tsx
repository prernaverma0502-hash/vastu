import type { Metadata } from "next";
import { Container } from "@/components/common/container";
import { SectionHeading } from "@/components/common/section-heading";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { WishlistClient } from "@/components/account/wishlist-client";

export const metadata: Metadata = {
  title: "My Wishlist",
};

export default function WishlistPage() {
  return (
    <div className="py-10 sm:py-14">
      <Container className="space-y-8">
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: "Account", href: "/account" },
            { label: "Wishlist" },
          ]}
        />
        <SectionHeading
          eyebrow="Saved Items"
          title="My Wishlist"
          subtitle="Your saved Vastu, crystal, and spiritual pieces."
        />
        <WishlistClient />
      </Container>
    </div>
  );
}
