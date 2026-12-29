import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/common/container";
import { Breadcrumb, type BreadcrumbItem } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";

interface HeroAction {
  label: string;
  href: string;
}

interface LandingHeroProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  image: string;
  imageAlt: string;
  breadcrumbs: BreadcrumbItem[];
  primary?: HeroAction;
  secondary?: HeroAction;
}

/** Shared hero for Vastu / Feng Shui / space landing pages. */
export function LandingHero({
  eyebrow,
  title,
  subtitle,
  image,
  imageAlt,
  breadcrumbs,
  primary,
  secondary,
}: LandingHeroProps) {
  return (
    <section className="border-b border-brand-border bg-gradient-to-r from-brand-ivory via-brand-cream to-[#F2DFC4]">
      <Container className="space-y-5 py-7 sm:py-10 lg:py-12">
        <Breadcrumb items={breadcrumbs} />
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="min-w-0 space-y-4 lg:col-span-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-green">
              {eyebrow}
            </p>
            <h1 className="break-words font-serif text-3xl font-semibold leading-[1.12] tracking-tight text-brand-text sm:text-4xl lg:text-[42px]">
              {title}
            </h1>
            <p className="max-w-[60ch] text-sm leading-relaxed text-brand-muted sm:text-base">
              {subtitle}
            </p>
            {(primary || secondary) && (
              <div className="flex flex-col gap-3 pt-1 min-[420px]:flex-row min-[420px]:flex-wrap">
                {primary && (
                  <Button
                    asChild
                    size="lg"
                    className="rounded-pill bg-brand-gold font-semibold text-brand-text shadow-sm hover:bg-brand-gold-light"
                  >
                    <Link href={primary.href}>
                      {primary.label}
                      <ArrowRight aria-hidden className="ml-1.5 h-4 w-4" />
                    </Link>
                  </Button>
                )}
                {secondary && (
                  <Button asChild size="lg" variant="secondary" className="rounded-pill">
                    <Link href={secondary.href}>{secondary.label}</Link>
                  </Button>
                )}
              </div>
            )}
          </div>
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-brand-border bg-brand-ivory shadow-soft-lg lg:col-span-6">
            <Image
              src={image}
              alt={imageAlt}
              fill
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover object-center"
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
