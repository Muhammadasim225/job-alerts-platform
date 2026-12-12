import type { Metadata } from "next";
import { OG_IMAGE, OG_IMAGE_URL } from "@/lib/seo";
import { getListings } from "@/lib/api/client";
import { PoliceHubView } from "@/components/police/PoliceHubView";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://lastbell.pk";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Police Jobs 2026 – Punjab, Sindh, Balochistan",
  description:
    "Police Constable (BPS-07), Lady Constable, Traffic Warden (BPS-11), SPU and Wireless Operator vacancies and online apply links.",
  alternates: { canonical: `${SITE_URL}/police` },
  openGraph: {
    title: "Police Jobs 2026 – Punjab, Sindh, Balochistan",
    description: "Official Police & Law Enforcement recruitment forms and deadline alerts on DeadlineBell.",
    url: `${SITE_URL}/police`,
    type: "website",
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    images: [OG_IMAGE_URL],
    title: "Police Jobs 2026 – Punjab, Sindh, Balochistan",
    description: "Punjab Police, Sindh Police SPU, Balochistan & KP Police vacancies and running test alerts.",
  },
};

export default async function PoliceHubPage() {
  const page = await getListings({ q: "police", sort: "closing_soon", limit: 30 });
  return <PoliceHubView listings={page.items} total={page.total} />;
}
