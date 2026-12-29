/** Replaces app/layout.tsx: header, footer, cookie banner and toasts around every page. */
import * as React from "react";
import { Outlet, ScrollRestoration } from "react-router-dom";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import navigationData from "@/data/navigation.json";

const Toaster = React.lazy(() =>
  import("@/components/ui/sonner").then((m) => ({ default: m.Toaster }))
);
const CookieBanner = React.lazy(() =>
  import("@/components/layout/cookie-banner").then((m) => ({ default: m.CookieBanner }))
);
import settingsData from "@/data/settings.json";
import type { getNavigation, getSiteSettings } from "@/lib/data/navigation";

type Nav = Awaited<ReturnType<typeof getNavigation>>;
type Settings = Awaited<ReturnType<typeof getSiteSettings>>;
const nav = navigationData as unknown as Nav;
const settings = settingsData as unknown as Settings;

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://soulandharmony.com";
const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Soul & Harmony",
    url: SITE_URL,
    slogan: "One World. Many Beliefs. Positive Living.",
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Soul & Harmony",
    url: SITE_URL,
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_URL}/search?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  },
];

export function RootLayout({ children }: { children?: React.ReactNode }) {
  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-pill focus:bg-brand-green focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-brand-bg focus:shadow-soft-lg"
      >
        Skip to main content
      </a>
      {jsonLd.map((data, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
      ))}
      <SiteHeader menuItems={nav.mainMenu} settings={settings} />
      <div id="main-content" className="flex-1">
        {children ?? <Outlet />}
      </div>
      <SiteFooter columns={nav.footerColumns} settings={settings} />
      <React.Suspense fallback={null}>
        <CookieBanner />
        <Toaster />
      </React.Suspense>
      <ScrollRestoration />
    </>
  );
}
