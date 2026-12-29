import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { CheckCircle2, Clock, Video } from "lucide-react";
import { getConsultationServices } from "@/lib/data/services";
import { consultationImage } from "@/lib/images";
import { Container } from "@/components/common/container";
import { SectionHeading } from "@/components/common/section-heading";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Price } from "@/components/common/price";

export const metadata: Metadata = {
  title: "Expert Consultations",
  description:
    "Book 1-on-1 Vastu, Feng Shui, and Numerology consultations for your home or workspace.",
  alternates: { canonical: "/consultation" },
};

export default async function ConsultationPage() {
  const services = await getConsultationServices();

  return (
    <main className="py-10 sm:py-14">
      <Container className="space-y-10">
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Consultations" }]} />
        <SectionHeading
          eyebrow="1-on-1 Guidance"
          title="Personal Guidance for Your Space"
          subtitle="Practical, non-structural recommendations tailored to your floor plan and goals."
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {services.map((svc) => {
            const img = consultationImage(svc.slug, svc.name);
            return (
            <article
              key={svc.slug}
              className="group flex flex-col justify-between rounded-2xl border border-brand-border bg-brand-surface p-3.5 shadow-soft transition-all hover:border-brand-gold hover:shadow-soft-lg"
            >
              <div className="space-y-2.5">
                <Link
                  href={`/consultation/${svc.slug}`}
                  className="relative block aspect-[16/10] w-full overflow-hidden rounded-xl bg-brand-ivory"
                >
                  <Image
                    src={img.src}
                    alt={img.alt}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </Link>
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <Badge variant="gold" className="text-[10px]">{svc.mode}</Badge>
                  <span className="inline-flex items-center gap-1 text-[11px] text-brand-muted">
                    <Clock className="h-3 w-3 text-brand-green" />
                    {svc.durationMin} mins
                  </span>
                </div>

                <div>
                  <h2 className="line-clamp-1 font-serif text-lg font-semibold text-brand-text">
                    {svc.name}
                  </h2>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-brand-muted">
                    {svc.shortDesc}
                  </p>
                </div>

                <ul className="space-y-1 border-t border-brand-border pt-2.5 text-[11px] text-brand-text">
                  {svc.whatYouGet.slice(0, 3).map((item) => (
                    <li key={item} className="flex items-center gap-1.5">
                      <CheckCircle2 className="h-3 w-3 shrink-0 text-brand-green" />
                      <span className="truncate">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-brand-border pt-3">
                <Price paise={svc.pricePaise} size="sm" />
                <div className="flex gap-2">
                  <Button asChild variant="secondary" size="sm">
                    <Link href={`/consultation/${svc.slug}`}>Details</Link>
                  </Button>
                  <Button asChild variant="primary" size="sm">
                    <Link href={`/consultation/book/${svc.slug}`}>
                      <Video className="h-3.5 w-3.5" />
                      Book Now
                    </Link>
                  </Button>
                </div>
              </div>
            </article>
            );
          })}
        </div>
      </Container>
    </main>
  );
}
