import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Clock } from "lucide-react";
import {
  getConsultantsForService,
  getConsultationServiceBySlug,
  getConsultationServices,
} from "@/lib/data/services";
import { Container } from "@/components/common/container";
import { SectionHeading } from "@/components/common/section-heading";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Price } from "@/components/common/price";
import { RatingStars } from "@/components/common/rating-stars";

export async function generateStaticParams() {
  const all = await getConsultationServices();
  return all.map((s) => ({ service: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ service: string }>;
}): Promise<Metadata> {
  const { service } = await params;
  const svc = await getConsultationServiceBySlug(service);
  if (!svc) return { title: "Consultation Not Found" };
  return {
    title: svc.name,
    description: svc.shortDesc,
    alternates: { canonical: `/consultation/${svc.slug}` },
  };
}

export default async function ConsultationDetailPage({
  params,
}: {
  params: Promise<{ service: string }>;
}) {
  const { service } = await params;
  const svc = await getConsultationServiceBySlug(service);
  if (!svc) notFound();

  const consultants = await getConsultantsForService(svc.slug);

  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: svc.name,
    description: svc.shortDesc,
    provider: { "@type": "Organization", name: "Soul & Harmony" },
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: (svc.pricePaise / 100).toFixed(2),
    },
  };

  return (
    <main className="py-10 sm:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }}
      />
      <Container className="space-y-10">
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: "Consultations", href: "/consultation" },
            { label: svc.name },
          ]}
        />

        <div className="grid gap-8 rounded-card border border-brand-border bg-brand-surface p-6 shadow-soft sm:p-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="gold">{svc.mode}</Badge>
              <span className="inline-flex items-center gap-1 text-xs text-brand-muted">
                <Clock className="h-3.5 w-3.5 text-brand-green" />
                {svc.durationMin} minutes
              </span>
            </div>
            <SectionHeading title={svc.name} subtitle={svc.shortDesc} />
            <ul className="space-y-2 text-sm text-brand-text">
              {svc.whatYouGet.map((item) => (
                <li key={item} className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-green" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col justify-between rounded-card border border-brand-border bg-brand-ivory/50 p-6 lg:col-span-4">
            <div className="space-y-2">
              <p className="text-xs font-medium uppercase tracking-wider text-brand-gold-dark">
                Session Fee
              </p>
              <Price paise={svc.pricePaise} size="lg" />
              <p className="text-xs text-brand-muted">
                Includes written PDF summary &amp; 7-day follow-up.
              </p>
            </div>

            <Button asChild variant="primary" size="lg" className="mt-6 w-full">
              <Link href={`/consultation/book/${svc.slug}`}>Book This Session →</Link>
            </Button>
          </div>
        </div>

        <section className="space-y-5">
          <SectionHeading eyebrow="Specialists" title="Available Consultants" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {consultants.map((c) => (
              <div
                key={c.id}
                className="rounded-card border border-brand-border bg-brand-surface p-5 shadow-soft"
              >
                <RatingStars rating={c.rating} />
                <h3 className="mt-2 font-serif text-xl font-semibold text-brand-text">
                  {c.name}
                </h3>
                <p className="text-xs font-medium text-brand-green">{c.role}</p>
                <p className="mt-2 text-xs text-brand-muted">
                  {c.experience} · {c.languages.join(", ")}
                </p>
              </div>
            ))}
          </div>
        </section>
      </Container>
    </main>
  );
}
