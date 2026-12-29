"use client";

import * as React from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Bookmark, Download, Heart, Package } from "lucide-react";
import { useAuthStore } from "@/lib/stores/auth-store";
import { useOrdersStore } from "@/lib/stores/orders-store";
import { useKitStore } from "@/lib/stores/kit-store";
import { useWishlistStore } from "@/lib/stores/wishlist-store";
import { SectionHeading } from "@/components/common/section-heading";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { TRADITIONS, TRADITION_META } from "@/lib/types/tradition";

export function AccountDashboardClient() {
  const { user, updateProfile } = useAuthStore();
  const ordersByNumber = useOrdersStore((s) => s.ordersByNumber);
  const orders = React.useMemo(() => Object.values(ordersByNumber), [ordersByNumber]);
  const savedPlanIds = useKitStore((s) => s.savedPlanIds);
  const wishlistIds = useWishlistStore((s) => s.productIds);

  const [name, setName] = React.useState(user?.name ?? "");
  const [phone, setPhone] = React.useState(user?.phone ?? "");
  const [preferredTradition, setPreferredTradition] = React.useState(
    user?.preferredTradition ?? "VASTU"
  );

  React.useEffect(() => {
    if (user) {
      setName(user.name);
      setPhone(user.phone);
      setPreferredTradition(user.preferredTradition ?? "VASTU");
    }
  }, [user]);

  const digitalCount = orders.reduce(
    (sum, ord) =>
      sum +
      ord.items.filter((i) => i.type === "DIGITAL" || i.type === "KIT").length,
    0
  );

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Name cannot be empty.");
      return;
    }
    updateProfile({
      name: name.trim(),
      phone: phone.trim(),
      preferredTradition,
    });
    toast.success("Profile updated");
  };

  const STATS = [
    { label: "Orders", value: orders.length, href: "/account/orders", icon: Package },
    { label: "Saved Kits", value: savedPlanIds.length, href: "/account/plans", icon: Bookmark },
    { label: "Wishlist", value: wishlistIds.length, href: "/account/wishlist", icon: Heart },
    { label: "Digital Items", value: digitalCount, href: "/account/library", icon: Download },
  ];

  return (
    <div className="space-y-8">
      <SectionHeading
        eyebrow="Account Overview"
        title={`Namaste, ${user?.name ?? "Guest"}`}
        subtitle="Manage your orders, saved kit plans, digital downloads, and preferences."
      />

      {/* Dashboard Cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {STATS.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.label}
              href={stat.href}
              className="rounded-card border border-brand-border bg-brand-surface p-5 shadow-soft transition-all hover:border-brand-gold hover:shadow-soft-lg"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-brand-muted">{stat.label}</span>
                <Icon className="h-4 w-4 text-brand-green" aria-hidden />
              </div>
              <p className="mt-2 font-serif text-3xl font-semibold text-brand-text">
                {stat.value}
              </p>
            </Link>
          );
        })}
      </div>

      {/* Profile Edit */}
      <form
        onSubmit={handleSaveProfile}
        className="space-y-4 rounded-card border border-brand-border bg-brand-surface p-6 shadow-soft"
      >
        <h2 className="font-serif text-2xl font-semibold text-brand-text">Profile Details</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <label htmlFor="prof-name" className="text-xs font-medium text-brand-text">
              Full Name
            </label>
            <Input id="prof-name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-1">
            <label htmlFor="prof-email" className="text-xs font-medium text-brand-text">
              Email Address
            </label>
            <Input id="prof-email" value={user?.email ?? ""} disabled />
          </div>
          <div className="space-y-1">
            <label htmlFor="prof-phone" className="text-xs font-medium text-brand-text">
              Phone / WhatsApp
            </label>
            <Input
              id="prof-phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="prof-trad" className="text-xs font-medium text-brand-text">
              Preferred Tradition
            </label>
            <select
              id="prof-trad"
              value={preferredTradition}
              onChange={(e) => setPreferredTradition(e.target.value)}
              className="flex h-10 w-full rounded-lg border border-brand-border bg-brand-surface px-3.5 text-sm text-brand-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green"
            >
              {TRADITIONS.map((t) => (
                <option key={t} value={t}>
                  {TRADITION_META[t].label}
                </option>
              ))}
            </select>
          </div>
        </div>
        <Button type="submit" variant="primary">
          Save Profile
        </Button>
      </form>
    </div>
  );
}
