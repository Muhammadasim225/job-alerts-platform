import type { Metadata } from "next";
import { OG_IMAGE, OG_IMAGE_URL } from "@/lib/seo";
import { getListings } from "@/lib/api/client";
import { CommissionHubView } from "@/components/commission/CommissionHubView";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://lastbell.pk";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "PPSC Jobs 2026 – Online Apply & Results",
  description:
    "Punjab Public Service Commission (PPSC) jobs, online apply guide, challan PSID and test updates on DeadlineBell.",
  alternates: { canonical: `${SITE_URL}/ppsc` },
  openGraph: {
    title: "PPSC Jobs 2026 – Online Apply & Results",
    description: "Punjab Public Service Commission (PPSC) jobs, online apply guide, challan PSID and test updates on DeadlineBell.",
    url: `${SITE_URL}/ppsc`,
    type: "website",
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    images: [OG_IMAGE_URL],
    title: "PPSC Jobs 2026 – Online Apply & Results",
    description: "Punjab Public Service Commission (PPSC) jobs, online apply guide, challan PSID and test updates on DeadlineBell.",
  },
};

export default async function PpscHubPage() {
  const page = await getListings({ source: "ppsc", sort: "closing_soon", limit: 30 });
  return (
    <CommissionHubView
      config={{
        slug: "ppsc",
        shortName: "PPSC",
        fullName: "Punjab Public Service Commission",
        officialUrl: "https://www.ppsc.gop.pk",
        applyDomain: "ppsc.gop.pk",
        description:
          "Punjab Public Service Commission (PPSC) ki bhartiyan, PSID challan fee aur official portal apply guide.",
      }}
      listings={page.items}
      total={page.total}
    />
  );
}
