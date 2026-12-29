import couponsData from "@/data/coupons.json";

export type CartItemType = "PRODUCT" | "PACKAGE" | "KIT" | "DIGITAL" | "SUBSCRIPTION";
export type BoxType = "STANDARD" | "PREMIUM" | "LUXURY";
export type ShippingZone = "IN" | "US" | "UK" | "EU" | "UAE" | "ROW";

export interface CouponDefinition {
  code: string;
  type: "PERCENT" | "FLAT";
  value: number;
  minOrderPaise: number;
  description: string;
}

export interface CartSubItem {
  name: string;
  qty: number;
}

export interface CartLineItem {
  lineKey: string;
  id: string;
  type: CartItemType;
  slug: string;
  name: string;
  variantName?: string;
  boxType?: BoxType;
  giftMessage?: string;
  subItems?: CartSubItem[];
  pricePaise: number;
  qty: number;
  image: string;
}

export const FREE_SHIPPING_THRESHOLD_PAISE = 149900; // ₹1,499
export const INDIA_FLAT_SHIPPING_PAISE = 9900; // ₹99

export const SHIPPING_ZONE_LABELS: Record<ShippingZone, string> = {
  IN: "India (Standard)",
  US: "United States",
  UK: "United Kingdom",
  EU: "Europe",
  UAE: "United Arab Emirates",
  ROW: "Rest of World",
};

export const INTERNATIONAL_SHIPPING_PAISE: Record<Exclude<ShippingZone, "IN">, number> = {
  US: 149900,
  UK: 129900,
  EU: 139900,
  UAE: 89900,
  ROW: 169900,
};

export function getCoupons(): CouponDefinition[] {
  return couponsData as CouponDefinition[];
}

export interface CouponValidationResult {
  valid: boolean;
  coupon?: CouponDefinition;
  discountPaise: number;
  message: string;
}

export function validateCoupon(
  rawCode: string,
  subtotalPaise: number,
  coupons: CouponDefinition[] = getCoupons()
): CouponValidationResult {
  const code = rawCode.trim().toUpperCase();
  if (!code) {
    return { valid: false, discountPaise: 0, message: "Enter a coupon code." };
  }

  const found = coupons.find((c) => c.code.toUpperCase() === code);
  if (!found) {
    return { valid: false, discountPaise: 0, message: `Coupon "${code}" is not valid.` };
  }

  if (subtotalPaise < found.minOrderPaise) {
    const minRupees = Math.round(found.minOrderPaise / 100);
    return {
      valid: false,
      discountPaise: 0,
      message: `Minimum order of ₹${minRupees.toLocaleString("en-IN")} required for ${found.code}.`,
    };
  }

  const discountPaise =
    found.type === "PERCENT"
      ? Math.round((subtotalPaise * found.value) / 100)
      : Math.min(found.value, subtotalPaise);

  return {
    valid: true,
    coupon: found,
    discountPaise,
    message: `${found.code} applied — ${found.description}.`,
  };
}

export interface CartTotals {
  subtotalPaise: number;
  discountPaise: number;
  shippingPaise: number;
  totalPaise: number;
  freeShippingRemainingPaise: number;
  freeShippingProgressPct: number;
  hasPhysicalItems: boolean;
}

export function calculateCartTotals(
  items: Pick<CartLineItem, "pricePaise" | "qty" | "type">[],
  options: {
    couponCode?: string | null;
    shippingZone?: ShippingZone;
    coupons?: CouponDefinition[];
  } = {}
): CartTotals {
  const subtotalPaise = items.reduce(
    (sum, item) => sum + Math.trunc(item.pricePaise) * Math.max(1, Math.trunc(item.qty)),
    0
  );

  const hasPhysicalItems = items.some((i) => i.type !== "DIGITAL");
  const zone: ShippingZone = options.shippingZone ?? "IN";

  let discountPaise = 0;
  if (options.couponCode && subtotalPaise > 0) {
    const check = validateCoupon(options.couponCode, subtotalPaise, options.coupons);
    if (check.valid) {
      discountPaise = check.discountPaise;
    }
  }

  const afterDiscount = Math.max(0, subtotalPaise - discountPaise);

  let shippingPaise = 0;
  if (hasPhysicalItems && items.length > 0) {
    if (zone === "IN") {
      shippingPaise =
        afterDiscount >= FREE_SHIPPING_THRESHOLD_PAISE ? 0 : INDIA_FLAT_SHIPPING_PAISE;
    } else {
      shippingPaise = INTERNATIONAL_SHIPPING_PAISE[zone];
    }
  }

  const freeShippingRemainingPaise =
    zone === "IN" ? Math.max(0, FREE_SHIPPING_THRESHOLD_PAISE - afterDiscount) : 0;
  const freeShippingProgressPct =
    zone === "IN"
      ? Math.min(100, Math.round((afterDiscount / FREE_SHIPPING_THRESHOLD_PAISE) * 100))
      : 100;

  return {
    subtotalPaise,
    discountPaise,
    shippingPaise,
    totalPaise: afterDiscount + shippingPaise,
    freeShippingRemainingPaise,
    freeShippingProgressPct,
    hasPhysicalItems,
  };
}
