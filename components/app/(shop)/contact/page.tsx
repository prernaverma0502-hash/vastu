import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/data/navigation";
import { Container } from "@/components/common/container";
import { SectionHeading } from "@/components/common/section-heading";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { ContactClient } from "@/components/contact/contact-client";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Reach the Soul & Harmony care team for orders, Vastu guidance, or corporate gifting.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const settings = await getSiteSettings();

  return (
    <main className="py-10 sm:py-14">
      <Container className="space-y-10">
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Contact" }]} />
        <SectionHeading
          eyebrow="Get in Touch"
          title="Contact Soul & Harmony"
          subtitle="Questions about orders, Vastu placement, or corporate gifting? We are here to help."
        />
        <ContactClient settings={settings} />
      </Container>
    </main>
  );
}
