import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/common/container";

type GoalIconProps = { className?: string };

const VastuHomeIcon = ({ className }: GoalIconProps) => (
  <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden>
    <path
      d="M4.5 13L14 5L23.5 13"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M7 11.5V22H21V11.5"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M14 11.5L18.2 19H9.8L14 11.5Z"
      fill="#F2BF30"
      fillOpacity="0.25"
      stroke="#FFE6A3"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
    <circle cx="14" cy="16.2" r="1" fill="#FFE6A3" />
  </svg>
);

const OfficeBusinessIcon = ({ className }: GoalIconProps) => (
  <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden>
    <rect
      x="4.5"
      y="9.5"
      width="19"
      height="13"
      rx="2.5"
      stroke="currentColor"
      strokeWidth="1.6"
    />
    <path
      d="M10.5 9.5V7.5C10.5 6.4 11.4 5.5 12.5 5.5H15.5C16.6 5.5 17.5 6.4 17.5 7.5V9.5"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <path
      d="M4.5 14.5C8.5 16.2 19.5 16.2 23.5 14.5"
      stroke="#FFE6A3"
      strokeWidth="1.4"
      strokeLinecap="round"
    />
    <rect
      x="12.2"
      y="13.5"
      width="3.6"
      height="3"
      rx="0.8"
      fill="#F2BF30"
      fillOpacity="0.35"
      stroke="#FFE6A3"
      strokeWidth="1.3"
    />
  </svg>
);

const WealthProsperityIcon = ({ className }: GoalIconProps) => (
  <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden>
    <circle
      cx="11.5"
      cy="12.5"
      r="5.5"
      fill="#F2BF30"
      fillOpacity="0.18"
      stroke="currentColor"
      strokeWidth="1.6"
    />
    <circle
      cx="17.2"
      cy="16.5"
      r="5.2"
      fill="#54091C"
      stroke="#FFE6A3"
      strokeWidth="1.5"
    />
    <path
      d="M17.2 13.8V19.2M15.6 15.2H18.4C18.9 15.2 19.2 15.5 19.2 16C19.2 16.5 18.8 16.8 18.2 16.8H16.2"
      stroke="#FFE6A3"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="11.5" cy="12.5" r="1.5" stroke="currentColor" strokeWidth="1.3" />
  </svg>
);

const ProtectionIcon = ({ className }: GoalIconProps) => (
  <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden>
    <path
      d="M14 4.5L21.5 7.5V13.8C21.5 18.6 18.2 21.8 14 23.5C9.8 21.8 6.5 18.6 6.5 13.8V7.5L14 4.5Z"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path
      d="M14 9.2L15.4 12.6L18.8 14L15.4 15.4L14 18.8L12.6 15.4L9.2 14L12.6 12.6L14 9.2Z"
      fill="#F2BF30"
      fillOpacity="0.32"
      stroke="#FFE6A3"
      strokeWidth="1.35"
      strokeLinejoin="round"
    />
  </svg>
);

const HealthWellnessIcon = ({ className }: GoalIconProps) => (
  <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden>
    <path
      d="M14 6.5C11.2 10 10.5 13.5 14 18.5C17.5 13.5 16.8 10 14 6.5Z"
      fill="#F2BF30"
      fillOpacity="0.24"
      stroke="currentColor"
      strokeWidth="1.55"
      strokeLinejoin="round"
    />
    <path
      d="M14 18.5C10.2 17.8 7 15.2 5.5 11.5C9.2 11.5 12 13.6 14 18.5Z"
      stroke="currentColor"
      strokeWidth="1.55"
      strokeLinejoin="round"
    />
    <path
      d="M14 18.5C17.8 17.8 21 15.2 22.5 11.5C18.8 11.5 16 13.6 14 18.5Z"
      stroke="currentColor"
      strokeWidth="1.55"
      strokeLinejoin="round"
    />
    <path
      d="M8.5 21.5H19.5"
      stroke="#FFE6A3"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);

const RelationshipsIcon = ({ className }: GoalIconProps) => (
  <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden>
    <path
      d="M14 22.2C14 22.2 5.5 17 5.5 11.2C5.5 8.3 7.7 6.2 10.3 6.2C12 6.2 13.3 7.1 14 8.3C14.7 7.1 16 6.2 17.7 6.2C20.3 6.2 22.5 8.3 22.5 11.2C22.5 17 14 22.2 14 22.2Z"
      fill="#F2BF30"
      fillOpacity="0.2"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path
      d="M14 11.2L14.9 13.1L16.8 14L14.9 14.9L14 16.8L13.1 14.9L11.2 14L13.1 13.1L14 11.2Z"
      fill="#FFE6A3"
    />
  </svg>
);

const SpiritualGrowthIcon = ({ className }: GoalIconProps) => (
  <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden>
    <path
      d="M14 4.5L16.1 11.9L23.5 14L16.1 16.1L14 23.5L11.9 16.1L4.5 14L11.9 11.9L14 4.5Z"
      fill="#F2BF30"
      fillOpacity="0.25"
      stroke="currentColor"
      strokeWidth="1.55"
      strokeLinejoin="round"
    />
    <circle cx="14" cy="14" r="2.2" stroke="#FFE6A3" strokeWidth="1.4" />
    <circle cx="20.5" cy="7.5" r="1.1" fill="#FFE6A3" />
    <circle cx="7.5" cy="20.5" r="1.1" fill="#FFE6A3" />
  </svg>
);

const PujaKitsIcon = ({ className }: GoalIconProps) => (
  <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden>
    <path
      d="M14 5.5C15.8 7.8 16.8 9.6 16.8 11.2C16.8 12.8 15.5 14 14 14C12.5 14 11.2 12.8 11.2 11.2C11.2 9.6 12.2 7.8 14 5.5Z"
      fill="#F2BF30"
      fillOpacity="0.4"
      stroke="#FFE6A3"
      strokeWidth="1.45"
      strokeLinejoin="round"
    />
    <path
      d="M5.5 16.2C7 20 10 21.8 14 21.8C18 21.8 21 20 22.5 16.2C19.8 17.2 17 17.6 14 17.6C11 17.6 8.2 17.2 5.5 16.2Z"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path
      d="M10.5 21.8H17.5"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
  </svg>
);

const EnergyHealingIcon = ({ className }: GoalIconProps) => (
  <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden>
    <path
      d="M14 4.5L20 10.5L18.2 22.5H9.8L8 10.5L14 4.5Z"
      fill="#F2BF30"
      fillOpacity="0.22"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path
      d="M14 4.5V22.5M8 10.5H20"
      stroke="#FFE6A3"
      strokeWidth="1.35"
      strokeLinejoin="round"
    />
  </svg>
);

const AllPackagesIcon = ({ className }: GoalIconProps) => (
  <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden>
    <rect
      x="5.5"
      y="11"
      width="17"
      height="11.5"
      rx="2"
      stroke="currentColor"
      strokeWidth="1.6"
    />
    <rect
      x="4.5"
      y="8.5"
      width="19"
      height="3.5"
      rx="1"
      fill="#F2BF30"
      fillOpacity="0.25"
      stroke="currentColor"
      strokeWidth="1.5"
    />
    <path d="M14 8.5V22.5" stroke="#FFE6A3" strokeWidth="1.5" />
    <path
      d="M14 8.5C12.8 5.8 9.8 5.2 9.5 7C9.3 8.1 11.2 8.5 14 8.5ZM14 8.5C15.2 5.8 18.2 5.2 18.5 7C18.7 8.1 16.8 8.5 14 8.5Z"
      stroke="#FFE6A3"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
  </svg>
);

const SHOP_BY_GOALS = [
  {
    label: "Vastu Home",
    subtitle: "Pyramids & Balance",
    href: "/goals/home-harmony",
    icon: VastuHomeIcon,
  },
  {
    label: "Office & Business",
    subtitle: "Desk & Growth",
    href: "/goals/business",
    icon: OfficeBusinessIcon,
  },
  {
    label: "Wealth & Prosperity",
    subtitle: "Abundance & Flow",
    href: "/goals/wealth",
    icon: WealthProsperityIcon,
  },
  {
    label: "Protection",
    subtitle: "Shield & Calm",
    href: "/goals/peace",
    icon: ProtectionIcon,
  },
  {
    label: "Health & Wellness",
    subtitle: "Mindful Living",
    href: "/wellness",
    icon: HealthWellnessIcon,
  },
  {
    label: "Relationships",
    subtitle: "Love & Harmony",
    href: "/goals/love",
    icon: RelationshipsIcon,
  },
  {
    label: "Spiritual Growth",
    subtitle: "Sacred Practice",
    href: "/goals/spiritual-growth",
    icon: SpiritualGrowthIcon,
  },
  {
    label: "Puja Kits",
    subtitle: "Ritual Essentials",
    href: "/shop/puja-essentials",
    icon: PujaKitsIcon,
  },
  {
    label: "Energy & Healing",
    subtitle: "Crystals & Energy",
    href: "/shop/crystals",
    icon: EnergyHealingIcon,
  },
  {
    label: "All Packages",
    subtitle: "Curated Sets",
    href: "/packages",
    icon: AllPackagesIcon,
  },
];

export function LifeGoalsStrip() {
  return (
    <section className="py-6 sm:py-8">
      <Container>
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <h2 className="font-serif text-2xl font-semibold text-brand-text sm:text-3xl">
              Shop by Goal
            </h2>
            <span className="hidden h-px w-16 bg-brand-gold/60 sm:inline-block" aria-hidden />
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand-green hover:underline sm:text-sm"
          >
            View All Categories
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-3.5 lg:grid-cols-5">
          {SHOP_BY_GOALS.map((goal) => {
            const Icon = goal.icon;
            return (
              <Link
                key={goal.label}
                href={goal.href}
                className="group flex h-full min-w-0 flex-col items-center justify-center gap-2.5 rounded-2xl border border-brand-border/90 bg-gradient-to-b from-white to-[#FFFBF4] p-3.5 text-center shadow-soft transition-[transform,border-color,box-shadow] duration-300 ease-luxury hover:-translate-y-0.5 hover:border-brand-gold hover:shadow-warm-hover sm:p-4"
              >
                <span className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-brand-gold/75 bg-gradient-to-br from-[#6D1128] via-[#54091C] to-[#3B0412] text-[#F8D666] shadow-[0_6px_16px_-4px_rgba(68,5,21,0.38),inset_0_1px_0_rgba(248,214,102,0.35)] ring-4 ring-brand-ivory transition-[transform,border-color,box-shadow] duration-300 ease-luxury group-hover:scale-105 group-hover:border-brand-gold-light group-hover:shadow-[0_8px_20px_-4px_rgba(168,118,18,0.45),inset_0_1px_0_rgba(248,214,102,0.5)] sm:h-14 sm:w-14">
                  <Icon className="h-7 w-7 sm:h-8 sm:w-8" />
                </span>
                <div className="min-w-0 space-y-0.5">
                  <span className="block line-clamp-1 font-serif text-sm font-semibold leading-snug text-[#2B0C14] transition-colors group-hover:text-brand-green sm:text-[15px]">
                    {goal.label}
                  </span>
                  <span className="block truncate text-[11px] font-medium text-brand-muted">
                    {goal.subtitle}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
