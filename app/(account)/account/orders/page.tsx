import type { Metadata } from "next";
import { AccountOrdersClient } from "@/components/account/orders-client";

export const metadata: Metadata = {
  title: "My Orders",
};

export default function Page() {
  return <AccountOrdersClient />;
}