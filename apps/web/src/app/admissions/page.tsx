import type { Metadata } from "next";
import { OG_IMAGE, OG_IMAGE_URL } from "@/lib/seo";
import Link from "next/link";
import { Suspense } from "react";
import {
  BellRing,
  BookOpen,
  Calendar,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Home,
  Hospital,
  Info,
  ShieldCheck,
} from "lucide-react";
import { getListings } from "@/lib/api/client";
import { ListingCard } from "@/components/listing/ListingCard";
import { AlertTriggerButton } from "@/components/alerts/AlertTriggerButton";
import { AdmissionFilterBar } from "@/components/admissions/AdmissionFilterBar";
import { AdmissionEligibilityWidget } from "@/components/admissions/AdmissionEligibilityWidget";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://lastbell.pk";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Admissions 2026 – Last Dates & Online Apply",
  description:
    "AIOU, Generic BSN Nursing, and Medical & Allied Health admissions 2026 — last dates, entry tests and official apply links.",
  alternates: { canonical: `${SITE_URL}/admissions` },
  openGraph: {
    title: "Admissions 2026 – Last Dates & Online Apply",
    description: "AIOU, Generic BSN Nursing, and Medical & Allied Health admissions 2026 — last dates, entry tests and official apply links.",
    url: `${SITE_URL}/admissions`,
    type: "website",
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    images: [OG_IMAGE_URL],
    title: "Admissions 2026 – Last Dates & Online Apply",
    description: "AIOU, Generic BSN Nursing, and Medical & Allied Health admissions 2026 — last dates, entry tests and official apply links.",
  },
};

const FAQS = [
  {
    q: "AIOU admission form ki aakhri tareekh kya hoti hai?",
    a: "Allama Iqbal Open University (AIOU) har semester (Spring/Autumn) ke dakhlay phased schedule ke mutabiq open karta hai. Har program ki exact last date official AIOU CMS portal aur DeadlineBell par update hoti hai.",
  },
  {
    q: "BSN nursing admission ke liye minimum marks aur entry test ki shart kya hoti hai?",
    a: "Har nursing college ki merit policy aur entry test ki shart mukhtalif hoti hai. Minimum marks aur test ki tafseel us college ke official prospectus mein darj hoti hai. Apply karne se pehle wahan se confirm karein.",
  },
  {
    q: "AIOU ki fees JazzCash ya Easypaisa se kaise jama hoti hai?",
    a: 'App khol kar "Education Fee" mein AIOU muntakhab karein, challan par likha Consumer Number darj karein aur PIN se adaigi karein. Receipt mehfooz rakhein aur payment status CMS portal par check karein.',
  },
  {
    q: "Kya government nursing schools mein hostel milta hai?",
    a: "Hostel ki sahulat har college mein mukhtalif hoti hai. Tafseelat har college ke official prospectus mein darj hoti hain.",
  },
];

const OFFICIAL_PORTALS = [
  { name: "AIOU Official CMS", domain: "aiou.edu.pk/admission", href: "https://www.aiou.edu.pk" },
  { name: "PNC Portal (Nursing)", domain: "pnc.org.pk", href: "https://www.pnc.org.pk" },
  { name: "NTS Application Desk", domain: "nts.org.pk", href: "https://www.nts.org.pk" },
  { name: "DUHS Admissions", domain: "duhs.edu.pk", href: "https://www.duhs.edu.pk" },
];

export default async function AdmissionsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const track = typeof sp.track === "string" ? sp.track : "";
  const q = typeof sp.q === "string" ? sp.q.trim() : "";

  const queryParams =
    track === "aiou"
      ? { q: q || "AIOU" }
      : track === "bsn"
        ? { program_level: "BSN", q: q || undefined }
        : track === "medical"
          ? { q: q || "Medical" }
          : track === "postgrad"
            ? { program_level: "MPhil", q: q || undefined }
            : { q: q || undefined };

  const page = await getListings({
    kind: "admission",
    sort: "closing_soon",
    limit: 30,
    ...queryParams,
  });

  const closingSoon = page.items.filter(
    (item) => item.days_left !== null && item.days_left <= 7
  ).length;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Admissions", item: `${SITE_URL}/admissions` },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: FAQS.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };

  return (
    <div className="w-full max-w-[1140px] mx-auto flex flex-col pb-12">
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        type="application/ld+json"
      />

      {/* Breadcrumbs & Telemetry Header */}
      <div className="px-4 md:px-8 pt-4 pb-3 flex flex-col gap-2">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-on-surface-variant text-[14px] font-semibold"
        >
          <Link className="hover:text-primary flex items-center gap-1" href="/">
            <Home className="w-3.5 h-3.5" />
            <span>Home</span>
          </Link>
          <span className="text-on-surface-variant">›</span>
          <span className="text-primary font-bold">Admissions</span>
        </nav>

        <div className="flex flex-col md:flex-row md:items-baseline md:justify-between gap-2">
          <h1 className="text-[24px] md:text-[30px] font-bold text-ink tracking-tight leading-tight">
            University &amp; Nursing Admissions 2026 – Last Dates, Entry Tests &amp; Online Apply
          </h1>
        </div>

        <p className="tabular-nums text-[14px] font-semibold text-on-surface-variant mt-1">
          <span className="text-on-surface">{page.total} open programs</span>
          {closingSoon > 0 && (
            <span>
              {" "}·{" "}
              <span className="text-on-error-container">{closingSoon} closing this week</span>
            </span>
          )}
        </p>
      </div>

      {/* Hero Alert Banner */}
      <div className="px-4 md:px-8 my-2">
        <div className="bg-surface-container-low rounded-lg p-4 md:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <BellRing className="w-6 h-6 text-primary shrink-0 mt-1" />
            <div className="min-w-0">
              <h2 className="text-[20px] text-on-surface font-bold leading-snug">
                AIOU, Nursing &amp; Medical Admissions ki Last Date ka Free Alert
              </h2>
              <p className="text-[14px] md:text-[14px] text-on-surface-variant mt-1 leading-relaxed max-w-[75ch]">
                Admission form aate hi alert aur aakhri tareekh se pehle email reminder paayein. Bilkul muft.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <AlertTriggerButton label="Free Admission Alert" variant="secondary" />
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <Suspense fallback={null}>
        <AdmissionFilterBar total={page.total} />
      </Suspense>

      {/* Main 2-Column Layout on Desktop (8 cols content + 4 cols sticky sidebar) */}
      <div className="px-4 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-6 min-w-0">
          {/* Session Banner */}
          <div className="w-full rounded-lg p-4 md:p-5 bg-surface-container-lowest border border-outline-variant">
            <span className="text-[14px] font-semibold text-primary">
              Session 2026
            </span>
            <h2 className="text-[18px] md:text-[20px] font-bold leading-tight mt-1 text-on-surface">
              Admissions 2026. Last Dates &amp; Official Links
            </h2>
            <p className="text-[14px] text-on-surface-variant mt-1">
              Challan codes, entry tests aur official last dates. Har listing ke sath source link
            </p>
          </div>

          {/* Admissions Feed */}
          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[20px] font-bold text-on-surface">
                Open Admissions ({page.total})
              </h2>
              <span className="text-[14px] font-semibold text-primary">Sort: Closing Soon</span>
            </div>

            {page.items.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 border-t border-outline-variant">
                {page.items.map((item) => (
                  <ListingCard key={item.id} item={item} />
                ))}
              </div>
            ) : (
              <div className="p-4 bg-surface-container-lowest rounded-lg text-[14px] text-on-surface-variant">
                Is waqt is category mein koi open admission listing database mein mojood nahi. Nayi announcement aate hi yahan nazar aayegi.
              </div>
            )}
          </section>

          {/* Mobile-only Eligibility Widget (Desktop shows it in sticky sidebar) */}
          <div className="lg:hidden">
            <AdmissionEligibilityWidget />
          </div>

          {/* 4-Step Online Apply Guide */}
          <section className="bg-surface-container-lowest p-4 md:p-5 rounded-lg border border-outline-variant flex flex-col gap-3">
            <div>
              <h2 className="text-[20px] font-bold text-on-surface">
                Online Apply Kaise Karein? (4 Aasan Marahil)
              </h2>
              <p className="text-[14px] text-on-surface-variant">
                Kisi agent ko extra fees mat dein. Mobile ya computer se asani se apply karein:
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                {
                  n: "01",
                  t: "Challan Generation",
                  d: "University portal par profile banayein aur fee challan form generate karein.",
                },
                {
                  n: "02",
                  t: "Portal Registration",
                  d: "Apne CNIC / B-Form aur active email/phone ke zariye verification hasil karein.",
                },
                {
                  n: "03",
                  t: "Documents Upload",
                  d: "Matric/FSc result card, domicile aur tasweer ki saaf scan copy upload karein.",
                },
                {
                  n: "04",
                  t: "Tracking ID Mehfooz",
                  d: "Fee adaigi ke baad confirmation slip aur Tracking ID print ya save karein.",
                },
              ].map((s) => (
                <div
                  key={s.n}
                  className="border-t border-outline-variant pt-3 flex flex-col gap-1"
                >
                  <span className="tabular-nums text-[14px] font-bold text-primary-container bg-surface-container px-2 py-1 rounded self-start">
                    {s.n}
                  </span>
                  <h3 className="text-[18px] font-semibold text-on-surface">{s.t}</h3>
                  <p className="text-[14px] text-on-surface-variant leading-relaxed">{s.d}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Specialized Portals Grid */}
          <section className="flex flex-col gap-3">
            <h2 className="text-[20px] font-bold text-on-surface">
              Admissions Directory &amp; Schedules
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                {
                  href: "/org/aiou",
                  icon: BookOpen,
                  title: "AIOU Programs Catalog 2026",
                  sub: "Matric, FA, BS, B.Ed & MPhil schedules",
                },
                {
                  href: "/admissions?track=bsn",
                  icon: Hospital,
                  title: "Nursing Colleges (BSN)",
                  sub: "Punjab, Sindh & KPK government colleges",
                },
                {
                  href: "/nts",
                  icon: Calendar,
                  title: "Entry Tests (NTS NAT)",
                  sub: "NTS NAT, GAT & university screening tests",
                },
              ].map((dir) => {
                const Icon = dir.icon;
                return (
                  <Link
                    key={dir.title}
                    href={dir.href}
                    className="bg-surface-container-lowest p-4 rounded-lg border border-outline-variant flex flex-col justify-between group"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <Icon className="w-5 h-5 text-primary shrink-0" />
                        <h3 className="text-[18px] text-on-surface font-bold">{dir.title}</h3>
                      </div>
                      <p className="text-[14px] text-on-surface-variant mt-1">{dir.sub}</p>
                    </div>
                    <span className="mt-3 text-[14px] text-primary font-semibold inline-flex items-center gap-1">
                      <span>Explore</span>
                      <ChevronRight className="w-4 h-4" />
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>

          {/* FAQ Accordion */}
          <section className="flex flex-col gap-3">
            <h2 className="text-[20px] font-bold text-on-surface">
              Admissions FAQs
            </h2>
            <div className="flex flex-col gap-2 max-w-[65ch]">
              {FAQS.map((f, idx) => (
                <details
                  key={f.q}
                  open={idx === 0}
                  className="group bg-surface-container-lowest rounded-lg overflow-hidden border border-outline-variant"
                >
                  <summary className="p-4 flex items-center justify-between cursor-pointer list-none select-none text-[14px] font-bold text-on-surface">
                    <span className="pr-2">{f.q}</span>
                    <ChevronDown className="w-5 h-5 text-primary group-open:rotate-180 transition-transform flex-shrink-0" />
                  </summary>
                  <div className="px-4 pb-4 text-[14px] text-on-surface-variant leading-relaxed">
                    {f.a}
                  </div>
                </details>
              ))}
            </div>
          </section>
        </div>

        {/* RIGHT STICKY SIDEBAR (4 cols on desktop) */}
        <aside className="lg:col-span-4 flex flex-col gap-4 min-w-0 lg:sticky lg:top-20">
          <div className="hidden lg:block">
            <AdmissionEligibilityWidget />
          </div>

          <div className="bg-surface-container-lowest p-4 rounded-lg border border-outline-variant flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <h3 className="text-[14px] font-bold text-on-surface">
                Official Portals
              </h3>
            </div>
            <div className="divide-y divide-outline-variant">
              {OFFICIAL_PORTALS.map((p) => (
                <a
                  key={p.name}
                  href={p.href}
                  rel="noopener"
                  target="_blank"
                  className="flex items-center justify-between py-3 hover:text-primary transition-colors"
                >
                  <div>
                    <div className="text-[14px] font-semibold text-on-surface">{p.name}</div>
                    <div className="text-[14px] text-on-surface-variant">{p.domain}</div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-primary-container flex-shrink-0" />
                </a>
              ))}
            </div>
          </div>

          <div className="bg-surface-container-low p-4 rounded-lg flex flex-col gap-2">
            <div className="flex items-center gap-2 text-[14px] font-bold text-on-surface">
              <ShieldCheck className="w-4 h-4 text-primary-container" />
              <span>Ahem Note</span>
            </div>
            <p className="text-[14px] text-on-surface-variant leading-relaxed">
              Har listing ke sath official source link diya gaya hai. Apply karne se pehle hamesha official notice aur prospectus se tasdeeq karein.
            </p>
          </div>
        </aside>
      </div>

      {/* Disclaimer. All viewports */}
      <div className="px-4 md:px-8 mt-6">
        <div className="bg-surface-container-low p-4 rounded-lg flex items-start gap-2">
          <Info className="w-4 h-4 text-on-surface-variant shrink-0 mt-1" />
          <p className="text-[14px] text-on-surface-variant leading-relaxed">
            DeadlineBell ek independent website hai, kisi sarkari idare se taaluq nahi. Hamesha official advert se confirm karein.
          </p>
        </div>
      </div>
    </div>
  );
}
