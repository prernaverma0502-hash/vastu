import type { Metadata } from "next";
import { AccountSupportClient } from "@/components/account/support-client";

export const metadata: Metadata = {
  title: "Help & Support",
};

export default function Page() {
  return <AccountSupportClient />;
}