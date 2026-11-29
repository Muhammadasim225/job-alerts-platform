import type { Metadata } from "next";
import { getListings } from "@/lib/api/client";
import { CommissionHubView } from "@/components/commission/CommissionHubView";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "PPSC Jobs 2026 – Online Apply, Roll Number Slip & Results",
  description:
    "Punjab Public Service Commission (PPSC) jobs, online apply guide, challan PSID aur test updates LastBell par.",
  alternates: { canonical: "/ppsc" },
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
