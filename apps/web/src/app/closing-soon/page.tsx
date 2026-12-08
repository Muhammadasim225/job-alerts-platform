import type { Metadata } from "next";
import { getListings, getStats } from "@/lib/api/client";
import { ClosingSoonView } from "@/components/closing/ClosingSoonView";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Closing Soon – Govt Jobs & Admissions Deadlines (Agly 7 Din)",
  description:
    "Pakistan mein agly 7 din mein band hone wali government jobs, commissions, bank challan aur university admissions ki aakhri tareekhein aur free deadline reminders.",
  alternates: { canonical: "/closing-soon" },
};

export default async function ClosingSoonPage() {
  const [data, stats] = await Promise.all([
    getListings({ sort: "closing_soon", limit: 50 }),
    getStats(),
  ]);
  return <ClosingSoonView listings={data.items} lastChecked={stats.last_scraped_at} />;
}
