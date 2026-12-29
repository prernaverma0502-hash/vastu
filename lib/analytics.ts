export type AnalyticsEventName =
  | "view_item"
  | "add_to_cart"
  | "begin_checkout"
  | "purchase"
  | "kit_step"
  | "kit_generated";

function isAnalyticsAllowed(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const raw = localStorage.getItem("sh-cookie-consent");
    if (!raw) return true; // default until explicitly rejected
    const parsed = JSON.parse(raw) as { analytics?: boolean };
    return parsed.analytics !== false;
  } catch {
    return true;
  }
}

export function trackEvent(
  event: AnalyticsEventName,
  payload?: Record<string, unknown>
): void {
  if (!isAnalyticsAllowed()) return;
  console.info(`[Analytics] ${event}`, payload ?? {});
}
