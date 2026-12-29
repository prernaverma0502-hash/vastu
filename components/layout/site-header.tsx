"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  Search,
  Heart,
  User,
  ShoppingCart,
  Menu,
  X,
  MapPin,
  Package,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import type { NavMenuItem, SearchSuggestion, SiteSettings } from "@/lib/types/navigation";
import { useUiStore } from "@/lib/stores/ui-store";
import { useCartStore } from "@/lib/stores/cart-store";
import { useWishlistStore } from "@/lib/stores/wishlist-store";
import { useAuthStore } from "@/lib/stores/auth-store";
import { Container } from "@/components/common/container";
import { PromoStrip } from "@/components/layout/promo-strip";
import { MegaMenu } from "@/components/layout/mega-menu";

const MobileDrawer = React.lazy(() =>
  import("@/components/layout/mobile-drawer").then((m) => ({ default: m.MobileDrawer }))
);
const CartDrawer = React.lazy(() =>
  import("@/components/layout/cart-drawer").then((m) => ({ default: m.CartDrawer }))
);

interface SiteHeaderProps {
  menuItems: NavMenuItem[];
  settings: SiteSettings;
}

const SEARCH_CATEGORIES = [
  { value: "all", label: "All", href: "/shop" },
  { value: "vastu-products", label: "Vastu", href: "/vastu" },
  { value: "spiritual", label: "Spiritual", href: "/spiritual" },
  { value: "packages", label: "Packages", href: "/packages" },
  { value: "crystals", label: "Crystals", href: "/shop/crystals" },
  { value: "meditation", label: "Wellness", href: "/wellness" },
];

export function SiteHeader({ menuItems, settings }: SiteHeaderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const cartDrawerOpen = useUiStore((s) => s.cartDrawerOpen);
  const setCartDrawerOpen = useUiStore((s) => s.setCartDrawerOpen);
  const rawCartCount = useCartStore((s) =>
    s.items.reduce((sum, item) => sum + item.qty, 0)
  );
  const rawWishlistCount = useWishlistStore((s) => s.productIds.length);
  const user = useAuthStore((s) => s.user);

  const [mounted, setMounted] = React.useState(false);
  const [cartEverOpened, setCartEverOpened] = React.useState(false);
  const [mobileEverOpened, setMobileEverOpened] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    if (cartDrawerOpen) setCartEverOpened(true);
  }, [cartDrawerOpen]);

  const cartCount = mounted ? rawCartCount : 0;
  const wishlistCount = mounted ? rawWishlistCount : 0;

  const [scrolled, setScrolled] = React.useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = React.useState(false);

  // Delivery pincode state
  const [pincode, setPincode] = React.useState("452010");
  const [editingPin, setEditingPin] = React.useState(false);
  const [pinDraft, setPinDraft] = React.useState("452010");

  React.useEffect(() => {
    if (mobileMenuOpen) setMobileEverOpened(true);
  }, [mobileMenuOpen]);

  const [query, setQuery] = React.useState("");
  const [searchCat, setSearchCat] = React.useState("all");
  const [suggestions, setSuggestions] = React.useState<SearchSuggestion[]>([]);
  const [dropdownOpen, setDropdownOpen] = React.useState(false);
  const searchBoxRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  React.useEffect(() => {
    setDropdownOpen(false);
    setMobileSearchOpen(false);
  }, [pathname]);

  React.useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  React.useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      const { searchSuggestions } = await import("@/lib/data/search");
      const results = await searchSuggestions(trimmed);
      setSuggestions(results);
      setDropdownOpen(true);
    }, 220);
    return () => clearTimeout(timer);
  }, [query]);

  const handleCategoryChange = (value: string) => {
    setSearchCat(value);
    const trimmed = query.trim();
    if (trimmed) {
      setDropdownOpen(false);
      if (value === "packages") {
        router.push("/packages");
      } else {
        const catQuery =
          value !== "all" && value !== "spiritual"
            ? `&category=${encodeURIComponent(value)}`
            : "";
        router.push(`/search?q=${encodeURIComponent(trimmed)}${catQuery}`);
      }
      return;
    }
    const matched = SEARCH_CATEGORIES.find((c) => c.value === value);
    if (matched) {
      router.push(matched.href);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      const matched = SEARCH_CATEGORIES.find((c) => c.value === searchCat);
      if (matched) router.push(matched.href);
      return;
    }
    setDropdownOpen(false);
    setMobileSearchOpen(false);
    if (searchCat === "packages") {
      router.push("/packages");
      return;
    }
    const catQuery =
      searchCat !== "all" && searchCat !== "spiritual"
        ? `&category=${encodeURIComponent(searchCat)}`
        : "";
    router.push(`/search?q=${encodeURIComponent(trimmed)}${catQuery}`);
  };

  const handlePinSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = pinDraft.trim();
    if (cleaned.length >= 4) {
      setPincode(cleaned);
    }
    setEditingPin(false);
  };

  return (
    <>
      <PromoStrip promoText={settings.promoText} />

      <header
        className={cn(
          "sticky top-0 z-40 border-b border-brand-gold/40 bg-brand-green text-brand-cream transition-[background-color,box-shadow,border-color] duration-300 ease-out",
          scrolled &&
            "border-brand-gold/55 bg-brand-green/95 shadow-soft-lg backdrop-blur-md"
        )}
      >
        <Container>
          <div className="flex items-center justify-between gap-2 py-1.5 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:gap-4">
            {/* Left Zone: Mobile Hamburger + Desktop Boutique Search Pill */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-brand-cream transition-colors hover:bg-brand-green-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>

              {/* Desktop Boutique Search Bar (Translucent Maroon-Gold Pill) */}
              <div ref={searchBoxRef} className="relative hidden w-full max-w-[310px] lg:block">
                <form
                  onSubmit={handleSearchSubmit}
                  role="search"
                  className="flex h-8 w-full items-center overflow-hidden rounded-full border border-brand-gold/40 bg-black/20 pl-2.5 pr-1 transition-colors focus-within:border-brand-gold focus-within:bg-black/30"
                >
                  <Search className="mr-1.5 h-3.5 w-3.5 shrink-0 text-brand-gold-light" aria-hidden />
                  <label htmlFor="header-search-category" className="sr-only">
                    Search category
                  </label>
                  <select
                    id="header-search-category"
                    value={searchCat}
                    onChange={(e) => handleCategoryChange(e.target.value)}
                    className="h-full cursor-pointer border-r border-brand-gold/25 bg-transparent pr-1.5 text-[11px] font-medium text-brand-gold-light outline-none"
                  >
                    {SEARCH_CATEGORIES.map((cat) => (
                      <option key={cat.value} value={cat.value} className="bg-brand-green-dark text-brand-cream">
                        {cat.label}
                      </option>
                    ))}
                  </select>

                  <label htmlFor="header-search-input" className="sr-only">
                    Search products, kits, or guides
                  </label>
                  <div className="relative flex-1">
                    <input
                      id="header-search-input"
                      type="search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      onFocus={() => {
                        if (suggestions.length > 0) setDropdownOpen(true);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Escape") setDropdownOpen(false);
                      }}
                      placeholder="Search Vastu, Kits..."
                      className="h-full w-full bg-transparent px-2 pr-6 text-xs text-white placeholder:text-brand-cream/60 focus:outline-none"
                    />
                    {query && (
                      <button
                        type="button"
                        onClick={() => {
                          setQuery("");
                          setSuggestions([]);
                          setDropdownOpen(false);
                        }}
                        aria-label="Clear search"
                        className="absolute right-1 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-brand-cream/70 hover:text-white"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    )}
                  </div>

                  <button
                    type="submit"
                    aria-label="Search"
                    className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-gold text-brand-text transition-colors hover:bg-brand-gold-light"
                  >
                    <Search className="h-3 w-3" />
                  </button>
                </form>

                {dropdownOpen && query.trim() && (
                  <div
                    role="listbox"
                    aria-label="Search suggestions"
                    className="absolute left-0 top-full z-50 mt-1.5 w-80 overflow-hidden rounded-xl border border-brand-border bg-brand-surface shadow-soft-lg"
                  >
                    {suggestions.length > 0 ? (
                      <ul className="divide-y divide-brand-border/60">
                        {suggestions.map((item) => (
                          <li key={item.id}>
                            <Link
                              href={item.href}
                              onClick={() => setDropdownOpen(false)}
                              className="flex items-center justify-between gap-3 px-3.5 py-2 text-left transition-colors hover:bg-brand-ivory/60"
                            >
                              <div className="flex min-w-0 items-center gap-2.5">
                                {item.image && (
                                  <img
                                    src={item.image}
                                    alt=""
                                    loading="lazy"
                                    decoding="async"
                                    className="h-10 w-10 shrink-0 rounded-lg border border-brand-border/70 bg-brand-ivory object-cover"
                                  />
                                )}
                                <div className="min-w-0">
                                  <p className="truncate text-sm font-medium text-brand-text">
                                    {item.title}
                                  </p>
                                  <p className="truncate text-xs text-brand-muted">
                                    {item.subtitle}
                                  </p>
                                </div>
                              </div>
                              <span className="shrink-0 rounded-pill bg-brand-ivory px-2.5 py-0.5 text-[11px] font-medium text-brand-green">
                                {item.type}
                              </span>
                            </Link>
                          </li>
                        ))}
                        <li>
                          <Link
                            href={`/search?q=${encodeURIComponent(query.trim())}`}
                            onClick={() => setDropdownOpen(false)}
                            className="block bg-brand-ivory/50 px-4 py-2.5 text-center text-xs font-semibold text-brand-green hover:underline"
                          >
                            View all results for &ldquo;{query.trim()}&rdquo; →
                          </Link>
                        </li>
                      </ul>
                    ) : (
                      <div className="px-4 py-4 text-center text-xs text-brand-muted">
                        No quick matches. Press Enter to search all items.
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Center Zone: Centered Luxury Brand Logo + Lotus Mark */}
            <Link
              href="/"
              aria-label="Soul & Harmony – Home"
              className="group flex shrink-0 items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
            >
              <svg
                viewBox="0 0 36 36"
                aria-hidden="true"
                className="hidden h-6 w-6 shrink-0 text-brand-gold sm:block"
                fill="none"
              >
                <path
                  d="M18 5C15.5 10.5 13 14.5 13 19.5C13 23 15.2 25.5 18 26.5C20.8 25.5 23 23 23 19.5C23 14.5 20.5 10.5 18 5Z"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  fill="currentColor"
                  fillOpacity="0.18"
                />
                <path
                  d="M12.5 24C8.5 23 5.5 19.5 5.5 14.5C9.5 15 12 17.5 13.5 21"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <path
                  d="M23.5 24C27.5 23 30.5 19.5 30.5 14.5C26.5 15 24 17.5 22.5 21"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <path
                  d="M8 28.5C12 30 24 30 28 28.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
              <span className="whitespace-nowrap font-serif text-sm font-semibold tracking-[0.1em] text-brand-gold-light sm:text-lg sm:tracking-[0.14em]">
                SOUL &amp; HARMONY
              </span>
            </Link>

            {/* Right Zone: Utility Actions + Gold Pill Cart */}
            <div className="flex shrink-0 items-center justify-end gap-1 sm:gap-2">
              <button
                type="button"
                onClick={() => setMobileSearchOpen((prev) => !prev)}
                aria-label="Toggle search"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-brand-cream transition-colors hover:bg-brand-green-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold lg:hidden"
              >
                <Search className="h-5 w-5" />
              </button>

              {/* Delivery Location (Desktop) */}
              <div className="relative hidden xl:block">
                <button
                  type="button"
                  onClick={() => {
                    setPinDraft(pincode);
                    setEditingPin((prev) => !prev);
                  }}
                  className="flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-left transition-colors hover:bg-white/10"
                >
                  <MapPin className="h-3 w-3 shrink-0 text-brand-gold" aria-hidden />
                  <span className="flex items-center gap-0.5 text-[11px] font-medium text-brand-cream">
                    <span>{pincode}</span>
                    <ChevronDown className="h-2.5 w-2.5 text-brand-cream/70" />
                  </span>
                </button>

                {editingPin && (
                  <form
                    onSubmit={handlePinSave}
                    className="absolute right-0 top-full z-50 mt-2 w-56 rounded-xl border border-brand-border bg-brand-surface p-3 text-brand-text shadow-soft-lg"
                  >
                    <label htmlFor="delivery-pincode" className="block text-xs font-semibold">
                      Enter Delivery Pincode
                    </label>
                    <div className="mt-2 flex gap-1.5">
                      <input
                        id="delivery-pincode"
                        type="text"
                        value={pinDraft}
                        onChange={(e) => setPinDraft(e.target.value)}
                        maxLength={10}
                        className="h-8 w-full rounded-md border border-brand-border bg-brand-bg px-2.5 text-xs text-brand-text focus:outline-none focus:ring-2 focus:ring-brand-green"
                      />
                      <button
                        type="submit"
                        className="rounded-md bg-brand-gold px-3 text-xs font-semibold text-brand-text hover:bg-brand-gold-light"
                      >
                        Apply
                      </button>
                    </div>
                  </form>
                )}
              </div>

              {/* Account & Lists */}
              <Link
                href="/account"
                aria-label="Account & Lists"
                className="hidden items-center gap-1 rounded-full px-2 py-1 text-brand-cream transition-colors hover:bg-white/10 sm:flex"
              >
                <User className="h-3.5 w-3.5 shrink-0 text-brand-gold-light" aria-hidden />
                <span className="hidden text-[11px] font-medium text-white md:inline">
                  {mounted && user ? user.name.split(" ")[0] : "Account"}
                </span>
              </Link>

              {/* Orders */}
              <Link
                href="/account/orders"
                aria-label="My Orders"
                className="hidden items-center gap-1 rounded-full px-2 py-1 text-brand-cream transition-colors hover:bg-white/10 xl:flex"
              >
                <Package className="h-3.5 w-3.5 shrink-0 text-brand-gold-light" aria-hidden />
                <span className="text-[11px] font-medium text-white">Orders</span>
              </Link>

              {/* Wishlist */}
              <Link
                href="/account/wishlist"
                aria-label={`Wishlist (${wishlistCount} saved)`}
                className="relative hidden items-center gap-1 rounded-full px-2 py-1 text-brand-cream transition-colors hover:bg-white/10 sm:inline-flex"
              >
                <Heart className="h-3.5 w-3.5 text-brand-gold-light" aria-hidden />
                {wishlistCount > 0 && (
                  <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand-gold px-1 text-[10px] font-bold text-brand-text">
                    {wishlistCount}
                  </span>
                )}
              </Link>

              {/* Cart Gold Pill */}
              <button
                type="button"
                onClick={() => setCartDrawerOpen(true)}
                aria-label={`Open shopping cart (${cartCount} items)`}
                className="relative inline-flex h-8 items-center justify-center gap-1.5 rounded-full bg-brand-gold px-3 text-brand-text shadow-sm transition-colors hover:bg-brand-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
              >
                <ShoppingCart className="h-3.5 w-3.5 text-brand-text" />
                <span className="hidden text-[11px] font-semibold sm:inline">Cart</span>
                <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand-green-dark px-1 text-[10px] font-bold text-brand-gold-light">
                  {cartCount}
                </span>
              </button>
            </div>
          </div>

          {/* Mobile Expandable Search */}
          {mobileSearchOpen && (
            <div className="pb-3 lg:hidden">
              <form onSubmit={handleSearchSubmit} role="search">
                <div className="flex h-10 overflow-hidden rounded-lg border border-brand-gold/50 bg-white">
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search Vastu products, kits, packages..."
                    className="h-full flex-1 bg-white px-3.5 text-sm text-brand-text placeholder:text-brand-muted/75 focus:outline-none"
                  />
                  <button
                    type="submit"
                    aria-label="Search"
                    className="inline-flex h-full w-11 items-center justify-center bg-brand-gold text-brand-text"
                  >
                    <Search className="h-4 w-4" />
                  </button>
                </div>
              </form>
              {query.trim() && suggestions.length > 0 && (
                <ul className="mt-1.5 divide-y divide-brand-border/60 overflow-hidden rounded-xl border border-brand-border bg-brand-surface text-brand-text shadow-soft-lg">
                  {suggestions.map((item) => (
                    <li key={`mobile-${item.id}`}>
                      <Link
                        href={item.href}
                        onClick={() => setMobileSearchOpen(false)}
                        className="flex items-center justify-between gap-2.5 px-3 py-2 text-left transition-colors hover:bg-brand-ivory/60"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          {item.image && (
                            <img
                              src={item.image}
                              alt=""
                              loading="lazy"
                              decoding="async"
                              className="h-10 w-10 shrink-0 rounded-lg border border-brand-border/70 bg-brand-ivory object-cover"
                            />
                          )}
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-brand-text">
                              {item.title}
                            </p>
                            <p className="truncate text-xs text-brand-muted">
                              {item.subtitle}
                            </p>
                          </div>
                        </div>
                        <span className="shrink-0 rounded-pill bg-brand-ivory px-2 py-0.5 text-[10.5px] font-medium text-brand-green">
                          {item.type}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </Container>

        {/* Secondary Navigation + Mega Menu */}
        <MegaMenu items={menuItems} onOpenAllCategories={() => setMobileMenuOpen(true)} />
      </header>

      {(mobileEverOpened || mobileMenuOpen) && (
        <React.Suspense fallback={null}>
          <MobileDrawer
            open={mobileMenuOpen}
            onOpenChange={setMobileMenuOpen}
            items={menuItems}
            whatsappUrl={settings.whatsappUrl}
          />
        </React.Suspense>
      )}

      {(cartEverOpened || cartDrawerOpen) && (
        <React.Suspense fallback={null}>
          <CartDrawer />
        </React.Suspense>
      )}
    </>
  );
}
