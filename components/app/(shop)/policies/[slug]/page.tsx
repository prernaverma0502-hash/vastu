import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { POLICY_PAGES } from "@/lib/data/content";
import { Container } from "@/components/common/container";
import { SectionHeading } from "@/components/common/section-heading";
import { Breadcrumb } from "@/components/ui/breadcrumb";

export async function generateStaticParams() {
  return Object.keys(POLICY_PAGES).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const policy = POLICY_PAGES[slug];
  if (!policy) return { title: "Policy Not Found" };
  return {
    title: policy.title,
    alternates: { canonical: `/policies/${slug}` },
  };
}

export default async function PolicyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const policy = POLICY_PAGES[slug];
  if (!policy) notFound();

  return (
    <main className="py-10 sm:py-14">
      <Container size="narrow" className="space-y-8">
        <Breadcrumb
          items={[{ label: "Home", href: "/" }, { label: policy.title }]}
        />
        <SectionHeading
          eyebrow="Legal & Policies"
          title={policy.title}
          subtitle="Draft policy text — to be reviewed by legal counsel prior to production launch."
        />
        <div className="space-y-6 rounded-card border border-brand-border bg-brand-surface p-6 shadow-soft sm:p-8">
          {policy.sections.map((sec) => (
            <section key={sec.heading} className="space-y-2">
              <h2 className="font-serif text-xl font-semibold text-brand-text">
                {sec.heading}
              </h2>
              <p className="text-sm leading-relaxed text-brand-muted">{sec.body}</p>
            </section>
          ))}
        </div>
      </Container>
    </main>
  );
}
