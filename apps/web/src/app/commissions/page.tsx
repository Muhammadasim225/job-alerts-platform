import type { Metadata } from "next";
import { getListings } from "@/lib/api/client";
import { CommissionHubView } from "@/components/commission/CommissionHubView";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "PPSC, NTS & FPSC Commissions Hub 2026",
  description:
    "Pakistan ke tamaam public service commissions aur testing services (NTS, PPSC, FPSC, SPSC, KPPSC) ek jagah.",
  alternates: { canonical: "/commissions" },
};

export default async function CommissionsHubPage() {
  const page = await getListings({ sort: "closing_soon", limit: 30 });
  return (
    <CommissionHubView
      config={{
        slug: "commissions",
        shortName: "PPSC & NTS",
        fullName: "Pakistan Public Commissions & Testing Bodies",
        officialUrl: "https://www.nts.org.pk",
        applyDomain: "nts.org.pk / ppsc.gop.pk",
        description:
          "Pakistan ki central testing agencies aur public service commissions ki tasdeeq shuda vacancies aur apply guides.",
      }}
      listings={page.items}
      total={page.total}
    />
  );
}
