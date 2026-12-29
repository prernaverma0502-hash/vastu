/**
 * Drop-in replacement for `next/link` built on React Router.
 * External links (http, mailto, tel, #hash, target=_blank) render a plain <a>.
 */
import * as React from "react";
import { Link as RouterLink } from "react-router-dom";
import { preloadRoute } from "@/src/router";

type Href = string | { pathname?: string; query?: Record<string, string | number | undefined>; hash?: string };

export interface LinkProps extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  href: Href;
  prefetch?: boolean | null;
  scroll?: boolean;
  replace?: boolean;
  children?: React.ReactNode;
}

function toPath(href: Href): string {
  if (typeof href === "string") return href;
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(href.query ?? {})) if (v !== undefined) qs.set(k, String(v));
  const q = qs.toString();
  return `${href.pathname ?? ""}${q ? `?${q}` : ""}${href.hash ? `#${href.hash}` : ""}`;
}

const Link = React.forwardRef<HTMLAnchorElement, LinkProps>(function Link(
  { href, prefetch: _prefetch, scroll, replace, onMouseEnter, onTouchStart, onFocus, ...rest },
  ref
) {
  const to = toPath(href);
  if (/^(https?:|mailto:|tel:|#)/.test(to) || rest.target === "_blank" || rest.download !== undefined) {
    return (
      <a
        ref={ref}
        href={to}
        onMouseEnter={onMouseEnter}
        onTouchStart={onTouchStart}
        onFocus={onFocus}
        {...rest}
      />
    );
  }
  return (
    <RouterLink
      ref={ref}
      to={to}
      replace={replace}
      preventScrollReset={scroll === false}
      onMouseEnter={(e) => {
        preloadRoute(to);
        onMouseEnter?.(e);
      }}
      onTouchStart={(e) => {
        preloadRoute(to);
        onTouchStart?.(e);
      }}
      onFocus={(e) => {
        preloadRoute(to);
        onFocus?.(e);
      }}
      {...rest}
    />
  );
});

export default Link;
