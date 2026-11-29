import type { Metadata } from "next";
import { getListings } from "@/lib/api/client";
import { CommissionHubView } from "@/components/commission/CommissionHubView";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "FPSC Jobs 2026 – Online Apply, Admission Certificate & Results",
  description:
    "Federal Public Service Commission (FPSC) jobs, CSS/General Recruitment updates aur official apply guide.",
  alternates: { canonical: "/fpsc" },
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
