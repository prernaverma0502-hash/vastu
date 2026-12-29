/**
 * Formats a URL slug (e.g. "home-harmony") into a title-cased label ("Home Harmony").
 */
export function formatSlugTitle(slug: string): string {
  return slug
    .split("-")
    .map((part) => (part ? part[0]!.toUpperCase() + part.slice(1) : ""))
    .join(" ");
}
