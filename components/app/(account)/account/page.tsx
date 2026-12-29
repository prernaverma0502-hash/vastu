import type { Metadata } from "next";
import { AccountDashboardClient } from "@/components/account/dashboard-client";

export const metadata: Metadata = {
  title: "My Account",
};

export default function Page() {
  return <AccountDashboardClient />;
}