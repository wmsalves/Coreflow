import type { Metadata } from "next";
import { CreditsPage } from "@/features/landing/components/credits-page";

export const metadata: Metadata = { title: "Credits | Coreflow" };

export default function Page() {
  return <CreditsPage />;
}
