import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Gift, Sparkles, Tag } from "lucide-react";
import { Container } from "@/components/common/container";

const OFFER_AND_GIFT_CARDS = [
  {
    id: "offer-25",
    badge: "Festive Offer · 25% OFF",
    title: "Up to 25% OFF Gift Sets",
    subtitle: "Ready-to-gift Vastu & spiritual bundles at special festive savings.",
    cta: "Explore Offers",
    href: "/packages?sort=discount-desc",
    image: "/images/packages/curated-gift-packages.webp",
    icon: Tag,
  },
  {
    id: "offer-under-2999",
    badge: "Best Value",
    title: "Harmonic Combos Under ₹2,999",
    subtitle: "Curated home, office, and meditation starter gift boxes.",
    cta: "Shop Under ₹2,999",
    href: "/packages?budget=300000",
    image: "/images/packages/home-shanti-package.webp",
    icon: Sparkles,
  },
  {
    id: "gift-voucher",
    badge: "Gift Voucher",
    title: "Soul & Harmony Gift Sets",
    subtitle: "Thoughtful blessings & curated hampers for weddings and housewarmings.",
    cta: "Explore Gift Sets",
    href: "/packages/collection/relationships-family",
    image: "/images/packages/box-luxury.webp",
    icon: Gift,
  },
  {
    id: "custom-gift-box",
    badge: "Custom Gifting",
    title: "Build Your Own Gift Box",
    subtitle: "Choose items by tradition & life goal — save up to 20%.",
    cta: "Build a Kit",
    href: "/kit-builder",
    image: "/images/packages/birthday-blessing-package.webp",
    icon: Sparkles,
  },
] as const;

export function OfferGiftCards() {
  return (
    <section className="border-b border-brand-border bg-brand-bg py-8 sm:py-10">
      <Container>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-1">
            <h2 className="font-serif text-2xl font-semibold text-brand-text sm:text-3xl">
              Offers &amp; Gift Collections
            </h2>
            <p className="text-xs text-brand-muted sm:text-sm">
              Festive deals, value combos, and ready-to-gift harmony hampers.
            </p>
          </div>
          <Link
            href="/packages"
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand-green hover:underline sm:text-sm"
          >
            View All Offers
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {OFFER_AND_GIFT_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.id}
                href={card.href}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-brand-border bg-brand-surface shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-gold/70 hover:shadow-soft-lg"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-brand-ivory">
                  <Image
                    src={card.image}
                    alt={card.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />
                  <span className="pointer-events-none absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-md bg-brand-green px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-white shadow-sm">
                    <Icon className="h-3 w-3 text-brand-gold-light" aria-hidden />
                    {card.badge}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between gap-3 p-4 sm:p-5">
                  <div className="space-y-1.5">
                    <h3 className="font-serif text-lg font-semibold leading-snug text-brand-text transition-colors group-hover:text-brand-green">
                      {card.title}
                    </h3>
                    <p className="line-clamp-2 text-xs leading-relaxed text-brand-muted">
                      {card.subtitle}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-brand-border/70 pt-3 text-xs font-semibold text-brand-green">
                    <span>{card.cta}</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </Container>
    </section>
  );
}

