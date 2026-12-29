import type { Metadata } from "next";
import { getSubscriptionPlans } from "@/lib/data/services";
import { Container } from "@/components/common/container";
import { SectionHeading } from "@/components/common/section-heading";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { SubscriptionsClient } from "@/components/subscriptions/subscriptions-client";

export const metadata: Metadata = {
  title: "Positive Living Subscriptions",
  description:
    "Compare 6 monthly, quarterly, and yearly ritual subscription plans tailored to your tradition.",
  alternates: { canonical: "/subscriptions" },
};

export default async function SubscriptionsPage() {
  const plans = await getSubscriptionPlans();

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "Are boxes tailored to my tradition?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes. When you subscribe, you choose your preferred tradition and life goal so we never mix sacred items across traditions.",
        },
      },
      {
        "@type": "Question",
        name: "Can I pause or cancel anytime?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes, you can manage or cancel your plan directly from your Account Subscriptions page.",
        },
      },
    ],
  };

  return (
    <main className="py-10 sm:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <Container className="space-y-10">
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Subscriptions" }]} />
        <SectionHeading
          eyebrow="Monthly Rituals"
          title="Positive Living Subscriptions"
          subtitle="Six curated tiers designed for calm, consistent daily practice — tailored to your tradition."
        />
        <SubscriptionsClient plans={plans} />
      </Container>
    </main>
  );
}
