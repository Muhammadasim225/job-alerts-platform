import type { Metadata } from "next";
import { getListings } from "@/lib/api/client";
import { ClosingSoonView } from "@/components/closing/ClosingSoonView";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Closing Soon – Govt Jobs & Admissions Deadlines (Agly 7 Din)",
  description:
    "Pakistan mein agly 7 din mein band hone wali sarkari jobs, commissions, bank challan aur university admissions ki verified aakhri tareekhein aur 2-day WhatsApp reminders.",
  alternates: { canonical: "/closing-soon" },
};

export default async function ClosingSoonPage() {
  const data = await getListings({ sort: "closing_soon", limit: 50 });
  return <ClosingSoonView listings={data.items} />;
}
