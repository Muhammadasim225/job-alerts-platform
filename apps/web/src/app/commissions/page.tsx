import type { Metadata } from "next";
import { OG_IMAGE, OG_IMAGE_URL } from "@/lib/seo";
import { getListings } from "@/lib/api/client";
import { CommissionHubView } from "@/components/commission/CommissionHubView";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://lastbell.pk";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "PPSC, NTS & FPSC Commissions Hub 2026",
  description:
    "All Pakistan public service commissions and testing services (NTS, PPSC, FPSC, SPSC, KPPSC) in one place.",
  alternates: { canonical: `${SITE_URL}/commissions` },
  openGraph: {
    title: "PPSC, NTS & FPSC Commissions Hub 2026",
    description: "All Pakistan public service commissions and testing services (NTS, PPSC, FPSC, SPSC, KPPSC) in one place.",
    url: `${SITE_URL}/commissions`,
    type: "website",
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    images: [OG_IMAGE_URL],
    title: "PPSC, NTS & FPSC Commissions Hub 2026",
    description: "All Pakistan public service commissions and testing services (NTS, PPSC, FPSC, SPSC, KPPSC) in one place.",
  },
};

export default async function CommissionsHubPage() {
  const page = await getListings({ sort: "closing_soon", limit: 30 });
  return (
    <CommissionHubView
      config={{
        slug: "commissions",
        shortName: "Commissions",
        fullName: "Pakistan Public Commissions & Testing Bodies",
        officialUrl: "",
        applyDomain: "",
        description:
          "Pakistan ki public service commissions aur testing agencies ki vacancies aur apply guides.",
      }}
      listings={page.items}
      total={page.total}
    />
  );
}
