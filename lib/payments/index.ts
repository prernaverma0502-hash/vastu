import type { CurrencyCode } from "@/lib/utils/money";
import type { PaymentMethod } from "@/lib/schemas/checkout";

export interface ProcessPaymentInput {
  amountPaise: number;
  currency: CurrencyCode;
  method: PaymentMethod;
  customerEmail: string;
}

export interface ProcessPaymentResult {
  success: boolean;
  paymentId: string;
  provider: "RAZORPAY_DEMO" | "STRIPE_DEMO";
}

/**
 * Payment gateway adapter.
 * Currently runs a 2-second demo simulation; replace with Razorpay (INR)
 * and Stripe (international) SDKs when backend APIs are connected.
 */
export async function processPayment(
  input: ProcessPaymentInput
): Promise<ProcessPaymentResult> {
  await new Promise((resolve) => setTimeout(resolve, 1800));

  const provider = input.currency === "INR" ? "RAZORPAY_DEMO" : "STRIPE_DEMO";
  const paymentId = `demo_${provider.toLowerCase()}_${Date.now().toString(36)}`;

  return {
    success: true,
    paymentId,
    provider,
  };
}
