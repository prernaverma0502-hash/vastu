import { z } from "zod";

export const PAYMENT_METHODS = [
  "UPI",
  "CARD",
  "NETBANKING",
  "WALLET",
  "COD",
  "APPLE_PAY",
  "GOOGLE_PAY",
] as const;

export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export function createCheckoutSchema(hasPhysicalItems: boolean) {
  return z
    .object({
      email: z.string().trim().email("Enter a valid email address."),
      phone: z
        .string()
        .trim()
        .min(8, "Enter a valid phone number (at least 8 digits)."),
      fullName: z.string().trim().min(2, "Enter your full name."),
      country: z.string().min(2),
      line1: z.string().trim().optional(),
      line2: z.string().trim().optional(),
      city: z.string().trim().optional(),
      state: z.string().trim().optional(),
      pincode: z.string().trim().optional(),
      billingSame: z.boolean(),
      gstin: z
        .string()
        .trim()
        .optional()
        .refine(
          (v) => !v || /^[0-9A-Z]{15}$/i.test(v),
          "GSTIN must be 15 alphanumeric characters."
        ),
      deliverySpeed: z.enum(["STANDARD", "EXPRESS"]),
      paymentMethod: z.enum(PAYMENT_METHODS),
    })
    .superRefine((data, ctx) => {
      if (!hasPhysicalItems) return;

      if (!data.line1 || data.line1.length < 4) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["line1"],
          message: "Street address is required.",
        });
      }
      if (!data.city || data.city.length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["city"],
          message: "City is required.",
        });
      }
      if (!data.state || data.state.length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["state"],
          message: "State / Region is required.",
        });
      }
      if (data.country === "IN") {
        if (!data.pincode || !/^\d{6}$/.test(data.pincode)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["pincode"],
            message: "Enter a valid 6-digit Indian pincode.",
          });
        }
      } else if (!data.pincode || data.pincode.length < 3) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["pincode"],
          message: "Postal / ZIP code is required.",
        });
      }
    });
}

export type CheckoutFormValues = z.infer<ReturnType<typeof createCheckoutSchema>>;
