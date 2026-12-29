import { describe, expect, it } from "vitest";
import {
  convertFromPaise,
  DEMO_FX_RATES,
  formatMoney,
  niceRound,
  SUPPORTED_CURRENCIES,
} from "./money";

describe("DEMO_FX_RATES", () => {
  it("contains all 8 supported currencies with INR = 1", () => {
    expect(SUPPORTED_CURRENCIES).toHaveLength(8);
    expect(DEMO_FX_RATES.INR).toBe(1);
    for (const c of SUPPORTED_CURRENCIES) {
      expect(DEMO_FX_RATES[c]).toBeGreaterThan(0);
    }
  });
});

describe("niceRound", () => {
  it("returns 0 for non-positive amounts", () => {
    expect(niceRound(0, "USD")).toBe(0);
    expect(niceRound(-5, "INR")).toBe(0);
  });

  it("rounds INR to nearest whole rupee", () => {
    expect(niceRound(1499.4, "INR")).toBe(1499);
    expect(niceRound(1499.6, "INR")).toBe(1500);
  });

  it("rounds >= 10 in foreign currencies to nearest whole unit", () => {
    expect(niceRound(23.87, "USD")).toBe(24);
    expect(niceRound(19.2, "EUR")).toBe(19);
  });

  it("keeps 2 decimals for amounts < 10 in foreign currencies with 0.99 floor", () => {
    expect(niceRound(5.432, "USD")).toBe(5.43);
    expect(niceRound(0.2, "GBP")).toBe(0.99);
  });
});

describe("convertFromPaise", () => {
  it("converts paise to INR rupees", () => {
    expect(convertFromPaise(149900, "INR")).toBe(1499);
  });

  it("converts paise to USD using FX table and niceRound", () => {
    // 100000 paise = 1000 INR * 0.012 = 12 USD
    expect(convertFromPaise(100000, "USD")).toBe(12);
  });

  it("supports unrounded conversion when requested", () => {
    expect(convertFromPaise(100000, "GBP", { round: false })).toBeCloseTo(9.5, 4);
  });
});

describe("formatMoney", () => {
  it("formats INR with rupee symbol and Indian grouping", () => {
    const formatted = formatMoney(149900, "INR");
    expect(formatted).toContain("₹");
    expect(formatted).toContain("1,499");
  });

  it("formats USD with dollar sign", () => {
    const formatted = formatMoney(250000, "USD");
    expect(formatted).toContain("$");
    expect(formatted).toContain("30");
  });

  it("formats GBP, EUR, AED, CAD, AUD, SGD without throwing", () => {
    for (const c of SUPPORTED_CURRENCIES) {
      const out = formatMoney(199900, c);
      expect(typeof out).toBe("string");
      expect(out.length).toBeGreaterThan(1);
    }
  });
});
