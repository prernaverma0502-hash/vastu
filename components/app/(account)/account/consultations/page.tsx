import type { Metadata } from "next";
import { AccountConsultationsClient } from "@/components/account/consultations-client";

export const metadata: Metadata = {
  title: "My Consultations",
};

export default function Page() {
  return <AccountConsultationsClient />;
}