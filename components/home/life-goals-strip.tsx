import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  Coins,
  Flame,
  Gem,
  Gift,
  Heart,
  Home,
  Leaf,
  Shield,
  Sparkles,
} from "lucide-react";
import { Container } from "@/components/common/container";

const SHOP_BY_GOALS = [
  { label: "Vastu Home", href: "/goals/home-harmony", icon: Home, accent: "text-amber-700 bg-amber-50" },
  { label: "Office & Business", href: "/goals/business", icon: Briefcase, accent: "text-stone-700 bg-stone-100" },
  { label: "Wealth & Prosperity", href: "/goals/wealth", icon: Coins, accent: "text-yellow-700 bg-yellow-50" },
  { label: "Protection", href: "/goals/peace", icon: Shield, accent: "text-blue-700 bg-blue-50" },
  { label: "Health & Wellness", href: "/wellness", icon: Leaf, accent: "text-emerald-700 bg-emerald-50" },
  { label: "Relationships", href: "/goals/love", icon: Heart, accent: "text-rose-700 bg-rose-50" },
  { label: "Spiritual Growth", href: "/goals/spiritual-growth", icon: Sparkles, accent: "text-amber-800 bg-orange-50" },
  { label: "Puja Kits", href: "/shop/puja-essentials", icon: Flame, accent: "text-orange-700 bg-orange-50" },
  { label: "Energy & Healing", href: "/shop/crystals", icon: Gem, accent: "text-purple-700 bg-purple-50" },
  { label: "All Packages", href: "/packages", icon: Gift, accent: "text-brand-green bg-brand-ivory" },
];

export function LifeGoalsStrip() {
  return (
    <section className="py-10 sm:py-12">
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

        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
          {SHOP_BY_GOALS.map((goal) => {
            const Icon = goal.icon;
            return (
              <Link
                key={goal.label}
                href={goal.href}
                className="group flex flex-col items-center justify-center gap-3 rounded-2xl border border-brand-border bg-brand-surface p-5 text-center shadow-soft transition-all hover:-translate-y-0.5 hover:border-brand-gold hover:shadow-soft-lg sm:p-6"
              >
                <span
                  className={`flex h-16 w-16 items-center justify-center rounded-2xl transition-transform group-hover:scale-105 ${goal.accent}`}
                >
                  <Icon className="h-7 w-7" aria-hidden />
                </span>
                <span className="line-clamp-2 text-sm font-semibold leading-snug text-brand-text group-hover:text-brand-green">
                  {goal.label}
                </span>
              </Link>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
