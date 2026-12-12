import type { Metadata } from "next";
import { OG_IMAGE, OG_IMAGE_URL } from "@/lib/seo";
import { AboutReportForm } from "@/components/about/AboutReportForm";
import { Breadcrumb } from "@/components/common/Breadcrumb";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://lastbell.pk";

export const metadata: Metadata = {
  title: "Report an Error",
  description:
    "Report a wrong date, broken link or incorrect detail. The DeadlineBell team will check the listing again.",
  alternates: { canonical: `${SITE_URL}/report-error` },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Report an Error",
    description: "Report a wrong date, broken link or incorrect detail. The DeadlineBell team will check the listing again.",
    url: `${SITE_URL}/report-error`,
    type: "website",
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    images: [OG_IMAGE_URL],
    title: "Report an Error",
    description: "Report a wrong date, broken link or incorrect detail. The DeadlineBell team will check the listing again.",
  },
};

export default function ReportErrorPage() {
  return (
    <div className="w-full max-w-[1140px] mx-auto px-4 md:px-8 py-5 flex flex-col gap-6">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Report an Error" }]} />

      <header className="flex flex-col gap-2 max-w-[65ch]">
        <h1 className="text-[24px] md:text-[30px] font-bold text-ink tracking-tight leading-tight">
          Report an Error
        </h1>
        <p className="text-[14px] text-on-surface-variant leading-relaxed">
          Kisi listing mein ghalat tareekh, band link ya ghalat tafseel nazar aaye to yahan
          nishandahi karein. Vacancy ka ID ya link aur masle ki tafseel likhein.
        </p>
      </header>

      <div className="max-w-[65ch]">
        <AboutReportForm />
      </div>

      <p className="text-[14px] leading-relaxed text-on-surface-variant max-w-[65ch]">
        DeadlineBell ek independent website hai, kisi sarkari idare se taaluq nahi. Hamesha official
        advert se confirm karein.
      </p>
    </div>
  );
}
