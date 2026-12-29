import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getConsultantsForService,
  getConsultationServiceBySlug,
  getConsultationServices,
} from "@/lib/data/services";
import { Container } from "@/components/common/container";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { BookingWizard } from "@/components/consultation/booking-wizard";

export const metadata: Metadata = {
  title: "Book Consultation",
};

export async function generateStaticParams() {
  const all = await getConsultationServices();
  return all.map((s) => ({ service: s.slug }));
}

export default async function BookConsultationPage({
  params,
}: {
  params: Promise<{ service: string }>;
}) {
  const { service } = await params;
  const svc = await getConsultationServiceBySlug(service);
  if (!svc) notFound();

  const consultants = await getConsultantsForService(svc.slug);

  return (
    <main className="py-10 sm:py-14">
      <Container className="space-y-8">
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: "Consultations", href: "/consultation" },
            { label: svc.name, href: `/consultation/${svc.slug}` },
            { label: "Book" },
          ]}
        />
        <BookingWizard service={svc} consultants={consultants} />
      </Container>
    </main>
  );
}
