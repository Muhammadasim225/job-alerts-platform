import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  AlarmClock,
  BadgeCheck,
  BellRing,
  BookOpen,
  Calendar,
  ChevronDown,
  ChevronRight,
  Clock,
  ExternalLink,
  GraduationCap,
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

export const revalidate = 300;

export const metadata: Metadata = {
  title: "University & Nursing Admissions 2026 – Last Dates & Online Apply",
  description:
    "AIOU, Generic BSN Nursing, aur Medical & Allied Health admissions 2026 ki tasdeeq shuda last dates, entry tests aur official apply links.",
  alternates: { canonical: "/admissions" },
};

const FAQS = [
  {
    q: "AIOU admission form ki aakhri tareekh kya hoti hai?",
    a: "Allama Iqbal Open University (AIOU) har semester (Spring/Autumn) ke dakhlay phased schedule ke mutabiq open karta hai. Har program ki exact last date official AIOU CMS portal aur LastBell par update hoti hai.",
  },
  {
    q: "Nursing BSN mein monthly stipend kitna milta hai?",
    a: "Punjab aur Sindh government ke PNC-recognized Generic BSN colleges mein selected students ko mahana stipend diya jata hai (aam taur par F.Sc Pre-Medical 50%+ aur NTS/entry test shart hoti hai).",
  },
  {
    q: "AIOU ki fees JazzCash ya Easypaisa se kaise jama hoti hai?",
    a: 'App khol kar "Education Fee" mein AIOU muntakhab karein, challan par likha Consumer Number darj karein aur PIN se adaigi karein. Receipt automatically CMS portal par link ho jati hai.',
  },
  {
    q: "Kya government nursing schools mein hostel milta hai?",
    a: "Aksar government nursing institutes mein female students ke liye hostel ki sahulat mojood hoti hai; tafseelat har college ke official prospectus mein darj hoti hain.",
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
          { "@type": "ListItem", position: 1, name: "Home", item: "/" },
          { "@type": "ListItem", position: 2, name: "Admissions", item: "/admissions" },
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
    <div className="w-full max-w-[1120px] mx-auto flex flex-col pb-12">
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        type="application/ld+json"
      />

      {/* Breadcrumbs & Telemetry Header */}
      <div className="px-4 md:px-8 pt-4 pb-3 flex flex-col gap-2">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-on-surface-variant text-[12px] font-semibold"
        >
          <Link className="hover:text-primary flex items-center gap-1" href="/">
            <Home className="w-3.5 h-3.5" />
            <span>Home</span>
          </Link>
          <span className="text-outline">›</span>
          <span className="text-primary font-bold">Admissions</span>
        </nav>

        <div className="flex flex-col md:flex-row md:items-baseline md:justify-between gap-2">
          <h1 className="text-[24px] md:text-[30px] font-bold text-primary-container tracking-tight leading-tight">
            University &amp; Nursing Admissions 2026 – Last Dates, Entry Tests &amp; Online Apply
          </h1>
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-on-surface-variant bg-surface-container px-2.5 py-1 rounded-full shrink-0 self-start">
            <span className="w-2 h-2 rounded-full bg-primary" />
            Official Portals Synced
          </span>
        </div>

        {/* 4-Card Desktop / 2x2 Mobile Telemetry Strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 p-2.5 bg-surface-container-low rounded-xl mt-1">
          <div className="flex items-center gap-2 px-2">
            <GraduationCap className="w-5 h-5 text-primary-container flex-shrink-0" />
            <div>
              <div className="text-[18px] font-semibold text-primary-container leading-none">
                {page.total}
              </div>
              <div className="text-[12px] text-on-surface-variant">Open Programs</div>
            </div>
          </div>
          <div className="flex items-center gap-2 px-2">
            <AlarmClock className="w-5 h-5 text-error flex-shrink-0" />
            <div>
              <div className="text-[18px] font-semibold text-error leading-none">
                {closingSoon}
              </div>
              <div className="text-[12px] text-on-surface-variant">Closing This Week</div>
            </div>
          </div>
          <div className="flex items-center gap-2 px-2">
            <BadgeCheck className="w-5 h-5 text-secondary flex-shrink-0" />
            <div>
              <div className="text-[13px] font-semibold text-on-surface leading-none">
                PNC &amp; HEC
              </div>
              <div className="text-[12px] text-on-surface-variant">Verified Institutes</div>
            </div>
          </div>
          <div className="flex items-center gap-2 px-2">
            <Clock className="w-5 h-5 text-outline flex-shrink-0" />
            <div>
              <div className="font-mono text-[12px] font-semibold text-on-surface leading-none">
                Daily Feed
              </div>
              <div className="text-[12px] text-on-surface-variant">Official Notices</div>
            </div>
          </div>
        </div>
      </div>

      {/* Hero Alert Banner */}
      <div className="px-4 md:px-8 my-2">
        <div className="bg-tertiary-fixed md:bg-surface-container-low rounded-xl p-4 md:p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-tertiary-container md:bg-tertiary-fixed flex items-center justify-center flex-shrink-0 text-on-tertiary md:text-tertiary-container shadow-sm">
              <BellRing className="w-5 h-5 md:w-6 md:h-6" />
            </div>
            <div className="min-w-0">
              <h2 className="text-[16px] md:text-[18px] text-on-surface font-bold leading-snug">
                AIOU, Nursing &amp; Medical Admissions ki Last Date ka Free Alert
              </h2>
              <p className="text-[13px] md:text-[14px] text-on-surface-variant mt-0.5 leading-relaxed max-w-2xl">
                Admission form aate hi alert aur aakhri tareekh se 2 din pehle email &amp; push reminder paayein. Zero charges.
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
          {/* Visual Session Banner (0 KB image cost) */}
          <div className="w-full rounded-xl p-4 md:p-5 bg-gradient-to-r from-primary via-primary-container to-secondary text-on-primary shadow-sm">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-secondary-fixed">
              Session 2026
            </span>
            <h2 className="text-[18px] md:text-[20px] font-bold leading-tight mt-0.5">
              Government &amp; PNC Certified Admissions
            </h2>
            <p className="text-[13px] text-on-primary-container mt-0.5">
              Verify challan codes, entry tests, and official last dates
            </p>
          </div>

          {/* Admissions Feed */}
          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[18px] md:text-[20px] font-bold text-on-surface">
                Open Admissions ({page.total})
              </h2>
              <span className="text-[12px] font-semibold text-primary">Sort: Closing Soon</span>
            </div>

            {page.items.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {page.items.map((item) => (
                  <ListingCard key={item.id} item={item} />
                ))}
              </div>
            ) : (
              <div className="p-4 bg-surface-container-lowest rounded-xl text-[14px] text-on-surface-variant shadow-sm">
                Is waqt is category mein koi open admission listing database mein mojood nahi. Nayi announcement aate hi yahan nazar aayegi.
              </div>
            )}
          </section>

          {/* Mobile-only Eligibility Widget (Desktop shows it in sticky sidebar) */}
          <div className="lg:hidden">
            <AdmissionEligibilityWidget />
          </div>

          {/* 4-Step Online Apply Guide */}
          <section className="bg-surface-container-low p-4 md:p-5 rounded-xl shadow-sm flex flex-col gap-3">
            <div>
              <h2 className="text-[18px] md:text-[20px] font-bold text-on-surface">
                Online Apply Kaise Karein? (4 Aasan Marahil)
              </h2>
              <p className="text-[13px] text-on-surface-variant">
                Kisi agent ko extra fees mat dein — mobile ya computer se asani se apply karein:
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
                  className="bg-surface-container-lowest p-3.5 rounded-lg shadow-sm flex flex-col gap-1"
                >
                  <span className="font-mono text-[12px] font-bold text-primary-container bg-surface-container px-2 py-0.5 rounded self-start">
                    {s.n}
                  </span>
                  <h3 className="text-[15px] font-semibold text-on-surface">{s.t}</h3>
                  <p className="text-[13px] text-on-surface-variant leading-relaxed">{s.d}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Specialized Portals Grid */}
          <section className="flex flex-col gap-3">
            <h2 className="text-[18px] md:text-[20px] font-bold text-on-surface">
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
                    className="bg-surface-container-lowest p-4 rounded-xl shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow group"
                  >
                    <div>
                      <div className="w-10 h-10 rounded-lg bg-surface-container flex items-center justify-center mb-2 text-primary-container group-hover:bg-primary-container group-hover:text-on-primary transition-colors">
                        <Icon className="w-5 h-5" />
                      </div>
                      <h3 className="text-[15px] text-on-surface font-bold">{dir.title}</h3>
                      <p className="text-[13px] text-on-surface-variant mt-1">{dir.sub}</p>
                    </div>
                    <span className="mt-3 text-[12px] text-primary-container font-semibold inline-flex items-center gap-1">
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
            <h2 className="text-[18px] md:text-[20px] font-bold text-on-surface">
              Admissions FAQs
            </h2>
            <div className="flex flex-col gap-2">
              {FAQS.map((f, idx) => (
                <details
                  key={f.q}
                  open={idx === 0}
                  className="group bg-surface-container-lowest rounded-xl overflow-hidden shadow-sm"
                >
                  <summary className="p-3.5 flex items-center justify-between cursor-pointer list-none select-none text-[14px] font-bold text-on-surface">
                    <span className="pr-2">{f.q}</span>
                    <ChevronDown className="w-5 h-5 text-primary group-open:rotate-180 transition-transform flex-shrink-0" />
                  </summary>
                  <div className="px-3.5 pb-3.5 text-[13px] text-on-surface-variant leading-relaxed">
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

          <div className="bg-surface-container-lowest p-4 rounded-xl shadow-sm flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <h3 className="text-[14px] font-bold uppercase tracking-wider text-on-surface">
                Official Portals
              </h3>
              <span className="font-mono text-[11px] text-secondary font-semibold">
                Verified
              </span>
            </div>
            <div className="divide-y divide-surface-container">
              {OFFICIAL_PORTALS.map((p) => (
                <a
                  key={p.name}
                  href={p.href}
                  rel="noopener"
                  target="_blank"
                  className="flex items-center justify-between py-2.5 hover:text-primary transition-colors"
                >
                  <div>
                    <div className="text-[14px] font-semibold text-on-surface">{p.name}</div>
                    <div className="text-[12px] text-on-surface-variant">{p.domain}</div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-primary-container flex-shrink-0" />
                </a>
              ))}
            </div>
          </div>

          <div className="bg-surface-container-high p-4 rounded-xl flex flex-col gap-1.5">
            <div className="flex items-center gap-1.5 text-[14px] font-bold text-on-surface">
              <ShieldCheck className="w-4 h-4 text-primary-container" />
              <span>LastBell Civic Verification</span>
            </div>
            <p className="text-[13px] text-on-surface-variant leading-relaxed">
              Tamam dakhla updates direct official notices aur university websites se verify ki jati hain. Kisi unverified source ko portal par jagah nahi di jati.
            </p>
          </div>
        </aside>
      </div>

      {/* Mobile Disclaimer */}
      <div className="lg:hidden px-4 mt-6">
        <div className="bg-surface-container-low p-4 rounded-xl text-center flex flex-col items-center gap-1.5">
          <Info className="w-4 h-4 text-outline" />
          <p className="text-[12px] text-on-surface-variant leading-relaxed">
            <strong>LastBell Admissions Tracker</strong> ek independent maloomati utility hai. Hamesha official university website se tasdeeq karein.
          </p>
        </div>
      </div>
    </div>
  );
}
