import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  BadgeCheck,
  BellRing,
  BookOpen,
  Calendar,
  ChevronDown,
  ChevronRight,
  Home,
  Hospital,
  Info,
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

export default async function AdmissionsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const track = typeof sp.track === "string" ? sp.track : "";

  const queryParams =
    track === "aiou"
      ? { q: "AIOU" }
      : track === "bsn"
        ? { program_level: "BSN" }
        : track === "medical"
          ? { q: "Medical" }
          : track === "postgrad"
            ? { program_level: "MPhil" }
            : {};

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
    <div className="w-full max-w-5xl mx-auto flex flex-col pb-12">
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        type="application/ld+json"
      />

      {/* Breadcrumbs & Verified Status */}
      <div className="px-4 md:px-8 pt-4 pb-2 flex flex-col gap-1.5">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-on-surface-variant text-[12px] font-semibold"
        >
          <Link className="hover:text-primary flex items-center gap-1" href="/">
            <Home className="w-3.5 h-3.5" />
            <span>Home</span>
          </Link>
          <span className="text-outline">›</span>
          <span className="text-primary font-bold">Admissions Tracker</span>
        </nav>

        <h1 className="text-[24px] md:text-[32px] font-bold text-on-surface tracking-tight leading-tight">
          University &amp; Nursing Admissions 2026 – Last Dates, Entry Tests &amp; Online Apply
        </h1>

        <div className="flex items-center gap-2.5 flex-wrap mt-1">
          <div className="inline-flex items-center gap-1 bg-surface-container-high px-2.5 py-1 rounded-full text-primary text-[11px] font-semibold">
            <BadgeCheck className="w-4 h-4 text-primary" />
            <span>{page.total} Open Programs</span>
          </div>
          {closingSoon > 0 && (
            <>
              <span className="inline-block w-1 h-1 rounded-full bg-outline" />
              <span className="text-[11px] text-error font-semibold">
                {closingSoon} Closing This Week
              </span>
            </>
          )}
          <span className="inline-block w-1 h-1 rounded-full bg-outline" />
          <span className="text-[11px] text-on-surface-variant">Official Commission &amp; University Portals</span>
        </div>
      </div>

      {/* Branded Hand-Bell Admission Alert Card */}
      <div className="px-4 md:px-8 my-3">
        <div className="bg-tertiary-fixed rounded-xl p-4 shadow-sm flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-tertiary-container flex items-center justify-center flex-shrink-0 text-on-tertiary shadow-sm">
            <BellRing className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-[15px] text-on-tertiary-fixed font-bold leading-snug">
              AIOU, Nursing &amp; Medical Admissions ki Last Date ka Free Alert
            </h2>
            <p className="text-[13px] text-on-tertiary-fixed-variant mt-1 leading-relaxed">
              Admission form aate hi alert aur aakhri tareekh se 2 din pehle reminder paayein. Zero fees.
            </p>
            <div className="mt-3 flex items-center gap-3">
              <AlertTriggerButton label="Free Admission Alert" variant="secondary" />
              <span className="font-mono text-[11px] text-on-tertiary-fixed-variant font-medium">
                Hamesha Muft
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Horizontal Filter Pills */}
      <Suspense fallback={null}>
        <AdmissionFilterBar total={page.total} />
      </Suspense>

      {/* Visual Session Banner (0 KB image cost) */}
      <div className="px-4 md:px-8 mb-4">
        <div className="w-full rounded-xl p-4 md:p-5 bg-gradient-to-r from-primary via-primary-container to-secondary text-on-primary shadow-sm flex flex-col justify-end">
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
      </div>

      {/* Admissions Listings */}
      <section className="px-4 md:px-8 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[18px] font-bold text-on-surface">
            Open Admissions ({page.total})
          </h2>
          <span className="text-[12px] font-semibold text-primary">Sort: Closing Soon</span>
        </div>

        {page.items.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {page.items.map((item) => (
              <ListingCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <div className="p-4 bg-surface-container-lowest rounded-xl text-[14px] text-on-surface-variant">
            Is waqt is category mein koi open admission listing database mein mojood nahi. Nayi announcement aate hi yahan nazar aayegi.
          </div>
        )}
      </section>

      {/* Interactive Eligibility Checker */}
      <div className="px-4 md:px-8 mt-6">
        <AdmissionEligibilityWidget />
      </div>

      {/* 4-Step Online Apply Guide */}
      <section className="px-4 md:px-8 mt-6">
        <div className="mb-2">
          <h2 className="text-[18px] font-bold text-on-surface">Online Apply Kaise Karein?</h2>
          <p className="text-[13px] text-on-surface-variant">
            4 aasan marahil mein apna admission form submit karein
          </p>
        </div>
        <div className="bg-surface-container-lowest rounded-xl p-4 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            {
              n: "1",
              t: "Prospectus & Challan Generation",
              d: "University portal par profile banayein aur challan download karein. Fees JazzCash, Easypaisa ya bank counter par jama hoti hai.",
            },
            {
              n: "2",
              t: "Portal Registration (OAS / PNC)",
              d: "Apna CNIC/B-Form number aur active email/phone darj kar ke verification hasil karein.",
            },
            {
              n: "3",
              t: "Document & Domicile Upload",
              d: "Matric/FSc result card, tasweer aur domicile certificate ki saaf scan copy upload karein.",
            },
            {
              n: "4",
              t: "Challan Confirmation & Tracking ID",
              d: "Fee adaigi ke baad transaction ID verify kar ke application confirmation form save kar lein.",
            },
          ].map((s) => (
            <div key={s.n} className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-primary-container text-on-primary font-bold font-mono text-[13px] flex items-center justify-center flex-shrink-0">
                {s.n}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-[14px] text-on-surface font-bold">{s.t}</h3>
                <p className="text-[13px] text-on-surface-variant mt-0.5 leading-relaxed">{s.d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Admissions Directory */}
      <section className="px-4 md:px-8 mt-6">
        <h2 className="text-[18px] font-bold text-on-surface mb-2">
          Admissions Directory &amp; Schedules
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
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
                className="bg-surface-container-lowest p-3.5 rounded-xl shadow-sm flex items-center justify-between hover:bg-surface-container transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-surface-container-high flex items-center justify-center text-primary flex-shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-[14px] text-on-surface font-bold">{dir.title}</h3>
                    <p className="text-[12px] text-on-surface-variant">{dir.sub}</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-outline flex-shrink-0" />
              </Link>
            );
          })}
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="px-4 md:px-8 mt-6">
        <h2 className="text-[18px] font-bold text-on-surface mb-2">
          Frequently Asked Questions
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

      {/* Civic Utility Disclaimer */}
      <div className="px-4 md:px-8 mt-6">
        <div className="bg-surface-container-low p-4 rounded-xl text-center flex flex-col items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-outline-variant flex items-center justify-center text-on-surface-variant">
            <Info className="w-4 h-4" />
          </div>
          <p className="text-[12px] text-on-surface-variant leading-relaxed max-w-2xl">
            <strong>LastBell Admissions Tracker</strong> ek ghair-sarkari maloomati utility hai. Hum AIOU, PNC ya kisi university se munsalik nahi hain. Admissions details aur challan verification direct official websites se tasdeeq karein.
          </p>
        </div>
      </div>
    </div>
  );
}
