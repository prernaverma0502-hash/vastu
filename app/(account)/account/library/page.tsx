import type { Metadata } from "next";
import { AccountLibraryClient } from "@/components/account/library-client";

export const metadata: Metadata = {
  title: "My Digital Library",
};

export default function Page() {
  return <AccountLibraryClient />;
}