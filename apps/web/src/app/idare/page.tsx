import type { Metadata } from "next";
import { OG_IMAGE, OG_IMAGE_URL } from "@/lib/seo";
import { getListings, getStats } from "@/lib/api/client";
import type { ListingSummary } from "@/lib/api/types";
import { FederalOrgsHubView } from "@/components/idare/FederalOrgsHubView";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://lastbell.pk";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Jobs 2026 – NADRA, FIA, Pak Army, WAPDA",
  description:
    "NADRA, Pak Army, FIA and WAPDA latest job listings and official portal links on DeadlineBell.",
  alternates: { canonical: `${SITE_URL}/idare` },
  openGraph: {
    title: "Jobs 2026 – NADRA, FIA, Pak Army, WAPDA",
    description: "NADRA, Pak Army, FIA and WAPDA latest job listings and official portal links on DeadlineBell.",
    url: `${SITE_URL}/idare`,
    type: "website",
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    images: [OG_IMAGE_URL],
    title: "Jobs 2026 – NADRA, FIA, Pak Army, WAPDA",
    description: "NADRA, Pak Army, FIA and WAPDA latest job listings and official portal links on DeadlineBell.",
  },
};

async function getFederalOrgListings(): Promise<{ items: ListingSummary[]; total: number }> {
  const [nadra, army, fia, wapda] = await Promise.all([
    getListings({ q: "nadra", sort: "closing_soon", limit: 15 }),
    getListings({ q: "army", sort: "closing_soon", limit: 15 }),
    getListings({ q: "fia", sort: "closing_soon", limit: 15 }),
    getListings({ q: "wapda", sort: "closing_soon", limit: 15 }),
  ]);

  const seen = new Set<number>();
  const merged: ListingSummary[] = [];
  for (const page of [nadra, army, fia, wapda]) {
    for (const item of page.items) {
      if (!seen.has(item.id)) {
        seen.add(item.id);
        merged.push(item);
      }
    }
  }

  return { items: merged, total: merged.length };
}

export default async function FederalOrgsPage() {
  const [data, stats] = await Promise.all([getFederalOrgListings(), getStats()]);
  return (
    <FederalOrgsHubView
      listings={data.items}
      total={data.total}
      lastChecked={stats.last_scraped_at}
    />
  );
}
