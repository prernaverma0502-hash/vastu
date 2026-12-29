"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bookmark,
  Calendar,
  Download,
  Heart,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  MapPin,
  Package,
  RefreshCw,
  ShoppingBag,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils/cn";
import { useAuthStore } from "@/lib/stores/auth-store";
import { Container } from "@/components/common/container";
import { Breadcrumb, type BreadcrumbItem } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { useLastPathSegment } from "@/lib/hooks/use-last-path-segment";

const ACCOUNT_LINKS = [
  { href: "/account", label: "Dashboard", icon: LayoutDashboard },
  { href: "/account/orders", label: "Orders", icon: Package },
  { href: "/account/plans", label: "Saved Kits", icon: Bookmark },
  { href: "/account/library", label: "Digital Library", icon: Download },
  { href: "/account/consultations", label: "Consultations", icon: Calendar },
  { href: "/account/subscriptions", label: "Subscriptions", icon: RefreshCw },
  { href: "/account/wishlist", label: "Wishlist", icon: Heart },
  { href: "/account/addresses", label: "Addresses", icon: MapPin },
  { href: "/account/support", label: "Support & FAQ", icon: HelpCircle },
];

export function AccountShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    if (mounted && !user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [mounted, user, pathname, router]);

  const orderSegment = useLastPathSegment("");
  const isWishlist = pathname === "/account/wishlist";
  const accountBreadcrumb = React.useMemo<BreadcrumbItem[]>(() => {
    const base: BreadcrumbItem[] = [{ label: "Home", href: "/" }];
    if (pathname === "/account") {
      return [...base, { label: "Account" }];
    }
    if (pathname.startsWith("/account/orders/")) {
      const orderNo = orderSegment || pathname.replace("/account/orders/", "");
      return [
        ...base,
        { label: "Account", href: "/account" },
        { label: "Orders", href: "/account/orders" },
        { label: orderNo },
      ];
    }
    const matched = ACCOUNT_LINKS.find((item) => item.href === pathname);
    return [
      ...base,
      { label: "Account", href: "/account" },
      { label: matched?.label ?? "Details" },
    ];
  }, [pathname, orderSegment]);

  if (!mounted || !user) {
    return (
      <main className="py-16">
        <Container>
          <div className="rounded-card border border-brand-border bg-brand-surface p-10 text-center text-sm text-brand-muted">
            Checking session…
          </div>
        </Container>
      </main>
    );
  }

  const handleLogout = () => {
    logout();
    toast.success("Signed out");
    router.push("/");
  };

  return (
    <main className="py-8 sm:py-12">
      <Container className="space-y-6">
        {!isWishlist && <Breadcrumb items={accountBreadcrumb} />}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <aside className="min-w-0 lg:col-span-3 print:hidden">
            <div className="space-y-4 rounded-card border border-brand-border bg-brand-surface p-4 shadow-soft">
              <div className="border-b border-brand-border px-2 pb-3">
                <p className="font-serif text-xl font-semibold text-brand-text">{user.name}</p>
                <p className="truncate text-xs text-brand-muted">{user.email}</p>
              </div>

              <nav
                aria-label="Account navigation"
                className="flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:gap-1 lg:overflow-visible lg:pb-0"
              >
                {ACCOUNT_LINKS.map((item) => {
                  const Icon = item.icon;
                  const active =
                    item.href === "/account"
                      ? pathname === "/account"
                      : pathname.startsWith(item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "flex shrink-0 items-center gap-2 rounded-pill px-3.5 py-2 text-sm font-medium transition-colors lg:rounded-lg lg:px-3",
                        active
                          ? "bg-brand-green text-brand-bg"
                          : "bg-brand-ivory/50 text-brand-text hover:bg-brand-ivory hover:text-brand-green lg:bg-transparent"
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>

              <div className="space-y-1 border-t border-brand-border pt-3">
                <Link
                  href="/shop"
                  className="flex min-h-[40px] items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-brand-green hover:bg-brand-ivory"
                >
                  <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden />
                  <span>Continue shopping</span>
                </Link>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLogout}
                  className="w-full justify-start text-red-700 hover:bg-red-50 hover:text-red-800"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </Button>
              </div>
            </div>
          </aside>

          <div className="min-w-0 lg:col-span-9">{children}</div>
        </div>
      </Container>
    </main>
  );
}
