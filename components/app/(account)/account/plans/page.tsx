import type { Metadata } from "next";
import { AccountPlansClient } from "@/components/account/plans-client";

export const metadata: Metadata = {
  title: "Saved Kits & Plans",
};

export default function Page() {
  return <AccountPlansClient />;
}