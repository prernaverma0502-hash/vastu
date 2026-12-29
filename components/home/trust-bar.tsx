import { Headphones, PackageCheck, RefreshCw, ShieldCheck, Truck } from "lucide-react";
import { Container } from "@/components/common/container";

const TRUST_ITEMS = [
  {
    icon: Truck,
    title: "Free Shipping",
    subtitle: "on orders above ₹999",
  },
  {
    icon: ShieldCheck,
    title: "Authentic & Certified",
    subtitle: "Vastu Products",
  },
  {
    icon: PackageCheck,
    title: "Secure Packaging",
    subtitle: "Safe & Damage Free",
  },
  {
    icon: RefreshCw,
    title: "Easy Returns",
    subtitle: "7-Day Return Policy",
  },
  {
    icon: Headphones,
    title: "Expert Support",
    subtitle: "Consult with Vastu Experts",
  },
];

export function TrustBar() {
  return (
    <section
      aria-label="Shopping benefits"
      className="border-b border-brand-border bg-brand-surface py-2.5 shadow-sm"
    >
      <Container>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 lg:gap-4">
          {TRUST_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-ivory text-brand-green">
                  <Icon className="h-4 w-4" aria-hidden />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-brand-text">{item.title}</p>
                  <p className="truncate text-[11px] text-brand-muted">{item.subtitle}</p>
                </div>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
