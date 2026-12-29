import type { Metadata } from "next";
import { AccountAddressesClient } from "@/components/account/addresses-client";

export const metadata: Metadata = {
  title: "Saved Addresses",
};

export default function Page() {
  return <AccountAddressesClient />;
}