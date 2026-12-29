import type { Metadata } from "next";
import { AccountSubscriptionsClient } from "@/components/account/subscriptions-client";

export const metadata: Metadata = {
  title: "My Subscriptions",
};

export default function Page() {
  return <AccountSubscriptionsClient />;
}