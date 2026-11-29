import type { Metadata } from "next";
import { getListings } from "@/lib/api/client";
import { CommissionHubView } from "@/components/commission/CommissionHubView";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "NTS Jobs 2026 – Online Apply, Roll Number Slip & Results",
  description:
    "National Testing Service (NTS) ki tamaam open sarkari jobs, test dates, roll number slip aur result updates LastBell par.",
  alternates: { canonical: "/nts" },
};

export default async function NtsHubPage() {
  const page = await getListings({ source: "nts", sort: "closing_soon", limit: 30 });
  return (
    <CommissionHubView
      config={{
        slug: "nts",
        shortName: "NTS",
        fullName: "National Testing Service",
        officialUrl: "https://www.nts.org.pk",
        applyDomain: "nts.org.pk",
        description:
          "National Testing Service (NTS) federal aur provincial departments ke liye tests conduct karta hai. Har open advert aur last date yahan mojood hai.",
      }}
      listings={page.items}
      total={page.total}
    />
  );
}
