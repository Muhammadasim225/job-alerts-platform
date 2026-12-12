import type { Metadata } from "next";
import { OG_IMAGE, OG_IMAGE_URL } from "@/lib/seo";
import { getListings, getStats } from "@/lib/api/client";
import { ClosingSoonView } from "@/components/closing/ClosingSoonView";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://lastbell.pk";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Closing Soon – Govt Jobs & Admissions",
  description:
    "Government jobs, commissions and university admissions closing in the next 7 days in Pakistan — last dates and free deadline reminders.",
  alternates: { canonical: `${SITE_URL}/closing-soon` },
  openGraph: {
    title: "Closing Soon – Govt Jobs & Admissions",
    description: "Government jobs, commissions and university admissions closing in the next 7 days in Pakistan — last dates and free deadline reminders.",
    url: `${SITE_URL}/closing-soon`,
    type: "website",
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    images: [OG_IMAGE_URL],
    title: "Closing Soon – Govt Jobs & Admissions",
    description: "Government jobs, commissions and university admissions closing in the next 7 days in Pakistan — last dates and free deadline reminders.",
  },
};

export default async function ClosingSoonPage() {
  const [data, stats] = await Promise.all([
    getListings({ sort: "closing_soon", limit: 50 }),
    getStats(),
  ]);
  return <ClosingSoonView listings={data.items} lastChecked={stats.last_scraped_at} />;
}
