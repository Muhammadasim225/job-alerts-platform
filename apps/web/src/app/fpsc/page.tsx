import type { Metadata } from "next";
import { OG_IMAGE, OG_IMAGE_URL } from "@/lib/seo";
import { getListings } from "@/lib/api/client";
import { CommissionHubView } from "@/components/commission/CommissionHubView";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://lastbell.pk";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "FPSC Jobs 2026 – Online Apply & Results",
  description:
    "Federal Public Service Commission (FPSC) jobs, CSS and General Recruitment updates and official apply guide.",
  alternates: { canonical: `${SITE_URL}/fpsc` },
  openGraph: {
    title: "FPSC Jobs 2026 – Online Apply & Results",
    description: "Federal Public Service Commission (FPSC) jobs, CSS and General Recruitment updates and official apply guide.",
    url: `${SITE_URL}/fpsc`,
    type: "website",
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    images: [OG_IMAGE_URL],
    title: "FPSC Jobs 2026 – Online Apply & Results",
    description: "Federal Public Service Commission (FPSC) jobs, CSS and General Recruitment updates and official apply guide.",
  },
};

export default async function FpscHubPage() {
  const page = await getListings({ source: "fpsc", sort: "closing_soon", limit: 30 });
  return (
    <CommissionHubView
      config={{
        slug: "fpsc",
        shortName: "FPSC",
        fullName: "Federal Public Service Commission",
        officialUrl: "https://www.fpsc.gov.pk",
        applyDomain: "fpsc.gov.pk",
        description:
          "Federal Public Service Commission (FPSC) BPS-16 se upar federal posts ki bhartiyan aur admission certificate updates.",
      }}
      listings={page.items}
      total={page.total}
    />
  );
}
