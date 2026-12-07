import type { Metadata } from "next";
import { getListings } from "@/lib/api/client";
import { PoliceHubView } from "@/components/police/PoliceHubView";

export const revalidate = 60;

export const metadata: Metadata = {
  title:
    "Police Jobs 2026 Pakistan – Punjab Police, Sindh Police, Balochistan & KP Recruitment Online Apply",
  description:
    "Verified Police Constable (BPS-07), Lady Constable, Traffic Warden (BPS-11), SPU CPEC Security aur Wireless Operator bhartiyan, physical standards, running test schedule aur online apply links.",
  alternates: { canonical: "/police" },
  openGraph: {
    title:
      "Police Jobs 2026 Pakistan – Punjab, Sindh, Balochistan & KP Police Recruitment",
    description:
      "Official Police & Law Enforcement recruitment forms, height/chest/running standards aur deadline alerts LastBell par.",
    url: "/police",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Police Jobs 2026 Pakistan – Online Apply & Physical Standards",
    description:
      "Punjab Police, Sindh Police SPU, Balochistan & KP Police bhartiyan aur running test alerts.",
  },
};

export default async function PoliceHubPage() {
  const page = await getListings({ q: "police", sort: "closing_soon", limit: 30 });
  return <PoliceHubView listings={page.items} total={page.total} />;
}
