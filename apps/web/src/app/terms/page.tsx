import type { Metadata } from "next";
import { OG_IMAGE, OG_IMAGE_URL } from "@/lib/seo";
import Link from "next/link";
import { FileText, Home } from "lucide-react";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://lastbell.pk";

export const metadata: Metadata = {
  title: "Terms of Use",
  description:
    "Terms of using DeadlineBell: free service, verification against the official advert, and limits of responsibility.",
  alternates: { canonical: `${SITE_URL}/terms` },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Terms of Use",
    description: "Terms of using DeadlineBell: free service, verification against the official advert, and limits of responsibility.",
    url: `${SITE_URL}/terms`,
    type: "website",
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    images: [OG_IMAGE_URL],
    title: "Terms of Use",
    description: "Terms of using DeadlineBell: free service, verification against the official advert, and limits of responsibility.",
  },
};

export default function TermsPage() {
  return (
    <div className="w-full max-w-[1140px] mx-auto px-4 md:px-8 py-5 flex flex-col gap-6">
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-2 text-[14px] font-semibold text-on-surface-variant"
      >
        <Link href="/" className="hover:text-primary flex items-center gap-1">
          <Home className="w-3.5 h-3.5" />
          <span>Home</span>
        </Link>
        <span className="text-on-surface-variant">›</span>
        <span className="text-primary font-bold">Terms of Use</span>
      </nav>

      <header className="flex flex-col gap-2 max-w-[65ch]">
        <div className="flex items-center gap-2">
          <FileText className="w-6 h-6 text-primary" />
          <h1 className="text-[24px] md:text-[30px] font-bold text-ink tracking-tight leading-tight">
            Terms of Use
          </h1>
        </div>
        <p className="text-[14px] text-on-surface-variant">
          Aakhri update: 7 December 2026. DeadlineBell istemal kar ke aap in sharaait se ittefaq
          karte hain.
        </p>
      </header>

      <div className="flex flex-col gap-6 max-w-[65ch] text-[14px] leading-relaxed text-on-surface-variant">
        <section className="flex flex-col gap-2">
          <h2 className="text-[20px] font-bold text-on-surface">Muft service</h2>
          <p>
            DeadlineBell ki listings aur alerts muft hain. Kisi listing ya alert ke liye koi fee nahi
            hai, aur DeadlineBell aap se kabhi payment, CNIC ya password nahi mangta.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-[20px] font-bold text-on-surface">Official advert se tasdeeq karein</h2>
          <p>
            Har listing ke sath official source ka link diya jata hai. Apply karne ya koi fee
            dene se pehle hamesha official advert se confirm karein. DeadlineBell ek independent
            website hai, kisi sarkari idare se taaluq nahi.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-[20px] font-bold text-on-surface">Koi guarantee nahi</h2>
          <p>
            DeadlineBell selection, employment ya result ki koi guarantee nahi deta. Tareekhein aur
            tafseel official sources se li jati hain aur badal sakti hain. Teesri party ki
            websites (official portals) ki maloomat ki zimmedari un ki apni hai.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-[20px] font-bold text-on-surface">Munasib istemal</h2>
          <p>
            Website ko munasib tareeqe se istemal karein. Aggressive scraping, report form ka
            ghalat istemal ya doosron ko nuqsan pohonchane wali harkatein mana hain.
          </p>
        </section>
      </div>

      <p className="text-[14px] leading-relaxed text-on-surface-variant max-w-[65ch]">
        DeadlineBell ek independent website hai, kisi sarkari idare se taaluq nahi. Hamesha official
        advert se confirm karein.
      </p>
    </div>
  );
}
