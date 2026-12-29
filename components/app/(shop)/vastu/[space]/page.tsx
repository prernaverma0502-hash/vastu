import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProducts } from "@/lib/data/products";
import { getAllSpaceSlugs, getSpaceBySlug, getSpacePackages, getVastuDisclaimer } from "@/lib/data/vastu";
import { ProductListing } from "@/components/product/product-listing";
import { SectionHeading } from "@/components/common/section-heading";
import { LandingHero } from "@/components/vastu/landing-hero";
import {
  BreadcrumbJsonLd,
  ConsultationBanner,
  Disclaimer,
  DoDontLists,
  FaqSection,
  PackageRow,
  Section,
} from "@/components/vastu/sections";

export async function generateStaticParams() {
  const slugs = await getAllSpaceSlugs();
  return slugs.map((space) => ({ space }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ space: string }>;
}): Promise<Metadata> {
  const { space } = await params;
  const info = await getSpaceBySlug(space);
  if (!info) return { title: "Vastu" };
  return {
    title: `${info.title}: Tips, Products & Packages`,
    description: info.intro,
    alternates: { canonical: `/vastu/${space}` },
  };
}

export default async function VastuSpacePage({
  params,
}: {
  params: Promise<{ space: string }>;
}) {
  const { space } = await params;
  const info = await getSpaceBySlug(space);
  if (!info) notFound();

  const [result, packages] = await Promise.all([
    getProducts({ space, pageSize: 9 }),
    getSpacePackages(info),
  ]);
  const consultHref = ["office", "shop", "factory"].includes(space)
    ? "/consultation/book/office-vastu"
    : "/consultation/book/home-vastu";

  return (
    <main>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", path: "/" },
          { name: "Vastu", path: "/vastu" },
          { name: info.title, path: `/vastu/${space}` },
        ]}
      />
      <LandingHero
        eyebrow="Vastu by space"
        title={info.title}
        subtitle={info.intro}
        image={info.image}
        imageAlt={`${info.title} inspiration`}
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Vastu", href: "/vastu" },
          { label: info.title },
        ]}
        primary={{ label: "Shop this space", href: "#products" }}
        secondary={{ label: "Book Consultation", href: consultHref }}
      />

      <Section>
        <SectionHeading
          eyebrow="Simple guidance"
          title={`Do's & Don'ts for Your ${info.name}`}
          subtitle="Non-structural, practical ideas you can start with today."
        />
        <DoDontLists dos={info.dos} donts={info.donts} spaceName={info.name} />
      </Section>

      {packages.length > 0 && (
        <Section muted>
          <SectionHeading eyebrow="Ready-made" title={`Packages for Your ${info.name}`} />
          <PackageRow packages={packages} />
        </Section>
      )}

      <div id="products" className="scroll-mt-28">
        <Suspense fallback={null}>
          <ProductListing
            products={result.data}
            meta={result.meta}
            facets={result.facets}
            basePath={`/vastu/${space}`}
            lockedFilters={{ space }}
            eyebrow="Vastu by Space"
            title={`${info.title} Collection`}
            description={`Curated non-structural Vastu and universal harmony pieces suited for your ${info.name.toLowerCase()}.`}
            breadcrumbs={[]}
          />
        </Suspense>
      </div>

      <Section>
        <ConsultationBanner
          title={`Need advice for your ${info.name.toLowerCase()}?`}
          text="Share your floor plan with an experienced consultant and get personal, practical recommendations."
          href={consultHref}
        />
      </Section>

      <Section muted>
        <FaqSection faqs={info.faqs} title={`${info.title} FAQs`} />
        <Disclaimer text={getVastuDisclaimer()} />
      </Section>
    </main>
  );
}
