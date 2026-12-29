/**
 * Builds the React Router routes from the app/ folder, the same way Next.js did:
 *   app/(shop)/product/[slug]/page.tsx  →  /product/:slug
 * Route groups "(name)" are dropped; folders with a layout.tsx wrap their pages.
 * Every page is its own lazily loaded chunk.
 */
import * as React from "react";
import { createBrowserRouter, Outlet, useRouteError, type RouteObject } from "react-router-dom";
import { RootLayout } from "@/src/root-layout";
import { RoutePage, type PageModule } from "@/src/page-runner";

import NotFound from "@/app/not-found";
const GlobalError = React.lazy(() => import("@/app/error"));

const pages = import.meta.glob<PageModule>("/app/**/page.tsx");
const layouts = import.meta.glob<{ default: React.ComponentType<{ children: React.ReactNode }> }>(
  ["/app/**/layout.tsx", "!/app/layout.tsx"],
  { eager: true }
);

function toRoutePath(file: string, suffix: string): string {
  const segments = file
    .replace(/^\/app/, "")
    .replace(new RegExp(`/${suffix}$`), "")
    .split("/")
    .filter((s) => s && !/^\(.*\)$/.test(s))
    .map((s) => s.replace(/^\[(.+)\]$/, ":$1"));
  return "/" + segments.join("/");
}

function RouteError() {
  const error = useRouteError();
  return (
    <RootLayout>
      <React.Suspense fallback={null}>
        <GlobalError error={error as Error} reset={() => window.location.reload()} />
      </React.Suspense>
    </RootLayout>
  );
}

const layoutRoutes = Object.entries(layouts).map(([file, mod]) => ({
  prefix: toRoutePath(file, "layout.tsx"),
  Layout: mod.default,
  children: [] as RouteObject[],
}));
// Longest prefix first so the most specific layout wins.
layoutRoutes.sort((a, b) => b.prefix.length - a.prefix.length);

const topLevel: RouteObject[] = [];
const routeLoaders: Array<{ pattern: RegExp; load: () => Promise<PageModule> }> = [];

for (const [file, load] of Object.entries(pages)) {
  const path = toRoutePath(file, "page.tsx");
  const regexStr =
    "^" +
    path
      .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
      .replace(/:[^/]+/g, "[^/]+") +
    "/?$";
  routeLoaders.push({ pattern: new RegExp(regexStr), load });
  const route: RouteObject = { path, element: <RoutePage key={path} load={load} /> };
  const layout = layoutRoutes.find((l) => path === l.prefix || path.startsWith(l.prefix + "/"));
  if (layout) layout.children.push(route);
  else topLevel.push(route);
}

const preloaded = new Set<string>();
export function preloadRoute(rawPath: string) {
  const clean = rawPath.split("?")[0]?.split("#")[0] || "/";
  if (preloaded.has(clean)) return;
  const hit = routeLoaders.find((r) => r.pattern.test(clean));
  if (hit) {
    preloaded.add(clean);
    void hit.load().catch(() => {});
  }
}

for (const { Layout, children } of layoutRoutes) {
  topLevel.push({
    element: (
      <Layout>
        <Outlet />
      </Layout>
    ),
    children,
  });
}

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <RouteError />,
    children: [
      ...topLevel,
      {
        path: "*",
        element: <NotFound />,
      },
    ],
  },
]);
