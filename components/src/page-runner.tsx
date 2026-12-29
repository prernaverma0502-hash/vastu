/**
 * Runs a page written as a Next.js App Router page inside React Router:
 * - async pages (`export default async function Page({ params })`) are awaited and their JSX shown
 * - `metadata` / `generateMetadata` set the document title, description and canonical link
 * - `notFound()` shows the 404 page
 */
import * as React from "react";
import { useLocation, useParams, useSearchParams } from "react-router-dom";
import type { Metadata } from "@/src/shims/next";
import { NotFoundSignal } from "@/src/shims/navigation";
import NotFound from "@/app/not-found";

type PageProps = {
  params: Promise<Record<string, string>>;
  searchParams: Promise<Record<string, string>>;
};

export interface PageModule {
  default: (props: PageProps) => React.ReactNode | Promise<React.ReactNode>;
  metadata?: Metadata;
  generateMetadata?: (props: PageProps) => Promise<Metadata> | Metadata;
}

const SITE = "Soul & Harmony";
const DEFAULT_TITLE = "Soul & Harmony — One World. Many Beliefs. Positive Living.";
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://soulandharmony.com";

function setMeta(name: string, content: string | undefined, attr: "name" | "property" = "name") {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${name}"]`);
  if (!content) return;
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, name);
    document.head.appendChild(el);
  }
  el.content = content;
}

function applyMetadata(meta: Metadata | undefined, pathname: string) {
  const t = meta?.title;
  let title = DEFAULT_TITLE;
  if (typeof t === "string") title = t.includes(SITE) ? t : `${t} | ${SITE}`;
  else if (t?.absolute) title = t.absolute;
  else if (t?.default) title = t.default;
  document.title = title;
  setMeta("description", meta?.description);
  setMeta("og:title", title, "property");
  setMeta("og:description", meta?.description, "property");
  const canonical = meta?.alternates?.canonical ?? pathname;
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.rel = "canonical";
    document.head.appendChild(link);
  }
  link.href = new URL(canonical, SITE_URL).toString();
}

const isAsync = (fn: unknown) =>
  typeof fn === "function" && fn.constructor?.name === "AsyncFunction";

type State =
  | { key: string; status: "ready"; node: React.ReactNode }
  | { key: string; status: "not-found" }
  | { key: string; status: "error"; error: unknown };

export function RoutePage({ load }: { load: () => Promise<PageModule> }) {
  const params = useParams() as Record<string, string>;
  const [searchParams] = useSearchParams();
  const { pathname } = useLocation();
  const key = pathname;
  const [state, setState] = React.useState<State | null>(null);

  React.useEffect(() => {
    let cancelled = false;
    const props: PageProps = {
      params: Promise.resolve(params),
      searchParams: Promise.resolve(Object.fromEntries(searchParams)),
    };
    (async () => {
      try {
        const mod = await load();
        const meta = mod.generateMetadata ? await mod.generateMetadata(props) : mod.metadata;
        let node: React.ReactNode;
        if (isAsync(mod.default)) {
          node = await mod.default(props);
        } else {
          const Page = mod.default as React.ComponentType<PageProps>;
          node = <Page {...props} />;
        }
        if (cancelled) return;
        applyMetadata(meta, pathname);
        setState({ key, status: "ready", node });
      } catch (error) {
        if (cancelled) return;
        if (error instanceof NotFoundSignal) {
          document.title = `Page not found | ${SITE}`;
          setState({ key, status: "not-found" });
        } else {
          setState({ key, status: "error", error });
        }
      }
    })();
    return () => {
      cancelled = true;
    };
    // Re-run when the path changes; query changes are handled inside the pages' client components.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, load]);

  if (!state) return <div aria-busy="true" className="min-h-[60vh]" />;
  if (state.status === "error") throw state.error;
  if (state.status === "not-found") return <NotFound />;
  return <React.Fragment key={state.key}>{state.node}</React.Fragment>;
}
