import type { Tradition } from "@/lib/types/tradition";

export interface TraditionValidationResult {
  valid: boolean;
  sacredTraditions: Tradition[];
  error?: string;
}

const ALLOWED_CROSS_PAIRS = new Set<string>([
  "HINDU:VASTU",
  "VASTU:HINDU",
  "CHINESE:FENG_SHUI",
  "FENG_SHUI:CHINESE",
]);

/**
 * Checks whether two traditions may appear together in the same package, kit,
 * recommendation list, or tradition page.
 */
export function isTraditionCompatible(a: Tradition, b: Tradition): boolean {
  if (a === b) return true;
  if (a === "UNIVERSAL" || b === "UNIVERSAL") return true;
  return ALLOWED_CROSS_PAIRS.has(`${a}:${b}`);
}

/**
 * Validates that a set of products/items respects the non-negotiable tradition rule:
 * at most one sacred tradition (or an allowed pair: VASTU+HINDU or FENG_SHUI+CHINESE)
 * plus any number of UNIVERSAL items.
 */
export function validateItemSet(
  items: ReadonlyArray<Tradition | { tradition: Tradition }>
): TraditionValidationResult {
  const distinctNonUniversal = Array.from(
    new Set(
      items
        .map((item) => (typeof item === "string" ? item : item.tradition))
        .filter((t) => t !== "UNIVERSAL")
    )
  );

  if (distinctNonUniversal.length <= 1) {
    return { valid: true, sacredTraditions: distinctNonUniversal };
  }

  if (distinctNonUniversal.length === 2) {
    const [first, second] = distinctNonUniversal as [Tradition, Tradition];
    if (isTraditionCompatible(first, second)) {
      return { valid: true, sacredTraditions: distinctNonUniversal };
    }
  }

  return {
    valid: false,
    sacredTraditions: distinctNonUniversal,
    error: `Incompatible traditions cannot be combined: ${distinctNonUniversal.join(", ")}`,
  };
}
