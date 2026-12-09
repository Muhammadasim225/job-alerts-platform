import type { Metadata } from "next";
import { getListings } from "@/lib/api/client";
import { AlertWizard } from "@/components/alerts/AlertWizard";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://lastbell.pk";

export const metadata: Metadata = {
  title: "Free Job Alert Setup",
  description: "Choose your city and education and get a free alert for every new public sector job.",
  alternates: { canonical: `${SITE_URL}/alerts/new` },
  robots: { index: false, follow: false },
};

export default async function NewAlertPage() {
  const page = await getListings({ sort: "closing_soon", limit: 3 });
  return <AlertWizard initialCount={page.total} initialListings={page.items} />;
}
