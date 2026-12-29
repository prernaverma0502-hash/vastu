/**
 * Drop-in replacement for `next/navigation` built on React Router.
 */
import * as React from "react";
import {
  useLocation,
  useNavigate,
  useParams as useRouterParams,
  useSearchParams as useRouterSearchParams,
} from "react-router-dom";

export function usePathname(): string {
  return useLocation().pathname;
}

export function useSearchParams(): URLSearchParams {
  const [params] = useRouterSearchParams();
  return params;
}

export function useParams<T extends Record<string, string> = Record<string, string>>(): T {
  return useRouterParams() as T;
}

interface NavigateOptions {
  scroll?: boolean;
}

export function useRouter() {
  const navigate = useNavigate();
  return React.useMemo(
    () => ({
      push: (href: string, opts?: NavigateOptions) =>
        void navigate(href, { preventScrollReset: opts?.scroll === false }),
      replace: (href: string, opts?: NavigateOptions) =>
        void navigate(href, { replace: true, preventScrollReset: opts?.scroll === false }),
      back: () => void navigate(-1),
      forward: () => void navigate(1),
      refresh: () => window.location.reload(),
      prefetch: (_href: string) => undefined,
    }),
    [navigate]
  );
}

/** Thrown by notFound(); the page runner shows the 404 page. */
export class NotFoundSignal extends Error {
  constructor() {
    super("NEXT_NOT_FOUND");
    this.name = "NotFoundSignal";
  }
}

export function notFound(): never {
  throw new NotFoundSignal();
}

export function redirect(href: string): never {
  window.location.replace(href);
  throw new Error(`Redirecting to ${href}`);
}
