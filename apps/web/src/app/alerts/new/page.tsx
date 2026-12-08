import type { Metadata } from "next";
import { getListings } from "@/lib/api/client";
import { AlertWizard } from "@/components/alerts/AlertWizard";

export const metadata: Metadata = {
  title: "Free Job Alert Setup",
  description: "Apna shehar aur taleem chunein aur har nayi public sector job ka muft alert paayein.",
  robots: { index: false, follow: false },
};

export default async function NewAlertPage() {
  const page = await getListings({ sort: "closing_soon", limit: 3 });
  return <AlertWizard initialCount={page.total} initialListings={page.items} />;
}
