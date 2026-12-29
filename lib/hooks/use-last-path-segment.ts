"use client";

import * as React from "react";

export function useLastPathSegment(fallback: string): string {
  const [value, setValue] = React.useState(fallback);
  React.useEffect(() => {
    const parts = window.location.pathname.replace(/\/+$/, "").split("/");
    const last = decodeURIComponent(parts[parts.length - 1] ?? "");
    if (last && last !== value) setValue(last);
    // Read once on mount: the URL is the source of truth for these pages.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return value;
}
