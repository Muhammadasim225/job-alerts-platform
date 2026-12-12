import type { Metadata } from "next";
import { OG_IMAGE, OG_IMAGE_URL } from "@/lib/seo";
import { getListings } from "@/lib/api/client";
import { CommissionHubView } from "@/components/commission/CommissionHubView";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://lastbell.pk";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "NTS Jobs 2026 – Online Apply & Results",
  description:
    "National Testing Service (NTS) open government jobs, test dates, roll number slips and result updates on DeadlineBell.",
  alternates: { canonical: `${SITE_URL}/nts` },
  openGraph: {
    title: "NTS Jobs 2026 – Online Apply & Results",
    description: "National Testing Service (NTS) open government jobs, test dates, roll number slips and result updates on DeadlineBell.",
    url: `${SITE_URL}/nts`,
    type: "website",
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    images: [OG_IMAGE_URL],
    title: "NTS Jobs 2026 – Online Apply & Results",
    description: "National Testing Service (NTS) open government jobs, test dates, roll number slips and result updates on DeadlineBell.",
  },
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
