import { describe, expect, it } from "vitest";
import {
  calculateCartTotals,
  FREE_SHIPPING_THRESHOLD_PAISE,
  INDIA_FLAT_SHIPPING_PAISE,
  INTERNATIONAL_SHIPPING_PAISE,
  validateCoupon,
} from "./cart-totals";

describe("validateCoupon", () => {
  it("applies WELCOME10 (10%) when subtotal >= ₹999", () => {
    const res = validateCoupon("welcome10", 200000);
    expect(res.valid).toBe(true);
    expect(res.discountPaise).toBe(20000);
  });

  it("applies HARMONY500 (₹500 flat) when subtotal >= ₹2,999", () => {
    const res = validateCoupon("HARMONY500", 350000);
    expect(res.valid).toBe(true);
    expect(res.discountPaise).toBe(50000);
  });

  it("rejects coupon below minimum order threshold", () => {
    const res = validateCoupon("HARMONY500", 150000);
    expect(res.valid).toBe(false);
    expect(res.discountPaise).toBe(0);
    expect(res.message).toContain("Minimum order");
  });

  it("rejects unknown coupon codes", () => {
    const res = validateCoupon("INVALID99", 500000);
    expect(res.valid).toBe(false);
  });
});

describe("calculateCartTotals", () => {
  it("charges ₹99 India shipping below ₹1,499 threshold", () => {
    const totals = calculateCartTotals(
      [{ pricePaise: 100000, qty: 1, type: "PRODUCT" }],
      { shippingZone: "IN" }
    );
    expect(totals.shippingPaise).toBe(INDIA_FLAT_SHIPPING_PAISE);
    expect(totals.freeShippingRemainingPaise).toBe(FREE_SHIPPING_THRESHOLD_PAISE - 100000);
    expect(totals.totalPaise).toBe(109900);
  });

  it("gives free India shipping at or above ₹1,499", () => {
    const totals = calculateCartTotals(
      [{ pricePaise: 150000, qty: 1, type: "PACKAGE" }],
      { shippingZone: "IN" }
    );
    expect(totals.shippingPaise).toBe(0);
    expect(totals.freeShippingRemainingPaise).toBe(0);
    expect(totals.freeShippingProgressPct).toBe(100);
  });

  it("charges zero shipping for DIGITAL-only carts", () => {
    const totals = calculateCartTotals(
      [{ pricePaise: 49900, qty: 1, type: "DIGITAL" }],
      { shippingZone: "US" }
    );
    expect(totals.hasPhysicalItems).toBe(false);
    expect(totals.shippingPaise).toBe(0);
    expect(totals.totalPaise).toBe(49900);
  });

  it("applies international zone shipping rates", () => {
    const totals = calculateCartTotals(
      [{ pricePaise: 300000, qty: 1, type: "KIT" }],
      { shippingZone: "US", couponCode: "WELCOME10" }
    );
    expect(totals.discountPaise).toBe(30000);
    expect(totals.shippingPaise).toBe(INTERNATIONAL_SHIPPING_PAISE.US);
    expect(totals.totalPaise).toBe(300000 - 30000 + INTERNATIONAL_SHIPPING_PAISE.US);
  });
});
