export const SUPPORTED_CURRENCIES = [
  "INR",
  "USD",
  "GBP",
  "EUR",
  "AED",
  "CAD",
  "AUD",
  "SGD",
] as const;

export type CurrencyCode = (typeof SUPPORTED_CURRENCIES)[number];

/**
 * Fixed demo FX table: 1 INR expressed in target currency.
 * Used only for display conversion; base prices are always integer paise (INR).
 */
export const DEMO_FX_RATES: Record<CurrencyCode, number> = {
  INR: 1,
  USD: 0.012,
  GBP: 0.0095,
  EUR: 0.011,
  AED: 0.044,
  CAD: 0.0165,
  AUD: 0.0185,
  SGD: 0.016,
};

const CURRENCY_LOCALES: Record<CurrencyCode, string> = {
  INR: "en-IN",
  USD: "en-US",
  GBP: "en-GB",
  EUR: "de-DE",
  AED: "en-AE",
  CAD: "en-CA",
  AUD: "en-AU",
  SGD: "en-SG",
};

/**
 * Rounds a converted major-unit amount to a clean retail price point.
 * - INR: integer rupees (no decimal paise clutter for display).
 * - Other currencies:
 *   - >= 10: whole unit (e.g. 24.00) or .99 when close; we round to nearest integer for calm luxury pricing.
 *   - < 10: round to 2 decimals (minimum 0.99 if positive).
 */
export function niceRound(amountMajor: number, currency: CurrencyCode): number {
  if (amountMajor <= 0) return 0;

  if (currency === "INR") {
    return Math.round(amountMajor);
  }

  if (amountMajor >= 10) {
    return Math.round(amountMajor);
  }

  const rounded = Math.round(amountMajor * 100) / 100;
  return Math.max(0.99, rounded);
}

/**
 * Converts integer paise (INR) to display major units in the target currency.
 */
export function convertFromPaise(
  paise: number,
  currency: CurrencyCode = "INR",
  options?: { round?: boolean }
): number {
  const safePaise = Math.trunc(paise);
  const inrMajor = safePaise / 100;
  if (currency === "INR") {
    return options?.round === false ? inrMajor : Math.round(inrMajor);
  }
  const converted = inrMajor * DEMO_FX_RATES[currency];
  return options?.round === false ? converted : niceRound(converted, currency);
}

/**
 * Formats an integer paise (INR) amount into a localized currency string.
 */
export function formatMoney(
  paise: number,
  currency: CurrencyCode = "INR",
  options?: { showDecimals?: boolean }
): string {
  const amount = convertFromPaise(paise, currency, { round: true });
  const isWhole = Number.isInteger(amount);
  const showDecimals = options?.showDecimals ?? (currency !== "INR" && !isWhole);

  return new Intl.NumberFormat(CURRENCY_LOCALES[currency], {
    style: "currency",
    currency,
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(amount);
}
