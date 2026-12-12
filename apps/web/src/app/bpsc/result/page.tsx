import type { Metadata } from "next";
import { OG_IMAGE, OG_IMAGE_URL } from "@/lib/seo";
import Link from "next/link";
import {
  BarChart3,
  BellRing,
  Building2,
  ChevronDown,
  ChevronRight,
  CreditCard,
  ExternalLink,
  FileText,
  HelpCircle,
  Share2,
  ShieldCheck,
} from "lucide-react";
import { getListings } from "@/lib/api/client";
import { AlertTriggerButton } from "@/components/alerts/AlertTriggerButton";
import { CommissionResultFeed } from "@/components/commission/CommissionResultFeed";
import { SidebarAlertBox } from "@/components/listing/SidebarAlertBox";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://lastbell.pk";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "BPSC Results 2026 – Check by Roll No & CNIC",
  description:
    "BPSC BCS and General Recruitment written test results, DMC marks and viva-voce schedules — check by roll number and CNIC.",
  alternates: { canonical: `${SITE_URL}/bpsc/result` },
  openGraph: {
    title: "BPSC Results 2026 – Check by Roll No & CNIC",
    description: "BPSC BCS 2026 & General Recruitment written test results, DMC lookup and Zonal merit schedules on DeadlineBell.",
    url: `${SITE_URL}/bpsc/result`,
    type: "website",
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    images: [OG_IMAGE_URL],
    title: "BPSC Results 2026 – Check by Roll No & CNIC",
    description: "Official BPSC Balochistan results and free callup alerts.",
  },
};

const BPSC_STEPS = [
  { n: "1", title: "Official Portal", body: "Open bpsc.gob.pk official secure server." },
  { n: "2", title: "'Results' Tab", body: "Navigate to competitive or general result index." },
  {
    n: "3",
    title: "13-Digit CNIC",
    body: "Input CNIC without hyphen dashes (e.g. 54400...).",
  },
  {
    n: "4",
    title: "Marks & Cutoff",
    body: "View sectional score & zonal cut-off status.",
  },
  {
    n: "5",
    title: "Save Gazette",
    body: "Download PDF with verifiable notification seal.",
  },
];

const FAQS = [
  {
    q: "BPSC Detailed Marks Certificate (DMC) marksheet kab upload hoti hai?",
    a: "DMC kab upload hoti hai, ye official BPSC portal par check karein. Waqt har notification ke sath mukhtalif ho sakta hai.",
  },
  {
    q: "Interview shortlist ka ratio kya hota hai?",
    a: "Interview shortlist ka ratio har post ke official advert mein diya hota hai. Official BPSC advert se confirm karein.",
  },
  {
    q: "Balochistan Zonal & District quota system kaise apply hota hai?",
    a: "Quota allocation official BPSC advert ke mutabiq hoti hai. Official advert se confirm karein.",
  },
  {
    q: "Agar roll number gazette mein missing ho to kya re-checking possible hai?",
    a: "Paper re-checking ka tareeqa aur fee official BPSC advert aur portal se confirm karein.",
  },
];



export default async function BpscResultPage() {
  const page = await getListings({ source: "bpsc", sort: "newest", limit: 30 });
  const listings = page.items;
  const whatsappUrl =
    "https://api.whatsapp.com/send?text=" +
    encodeURIComponent(
      "BPSC Balochistan Results 2026 Official Gazette & DMC Links: https://lastbell.pk/bpsc/result"
    );

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://lastbell.pk/" },
          {
            "@type": "ListItem",
            position: 2,
            name: "Commissions",
            item: "https://lastbell.pk/commissions",
          },
          { "@type": "ListItem", position: 3, name: "BPSC", item: "https://lastbell.pk/org/bpsc" },
          {
            "@type": "ListItem",
            position: 4,
            name: "Results 2026",
            item: "https://lastbell.pk/bpsc/result",
          },
        ],
      },
      {
        "@type": "HowTo",
        name: "BPSC Result Check Karne Ka Tareeqa",
        step: BPSC_STEPS.map((s) => ({
          "@type": "HowToStep",
          position: Number(s.n),
          name: s.title,
          text: s.body,
        })),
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
    <div className="w-full flex flex-col pb-8 md:pb-14">
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        type="application/ld+json"
      />

      {/* Top Breadcrumb & Live Validation Bar */}
      <section className="w-full bg-surface-container-low border-b border-surface-container">
        <div className="max-w-[1140px] mx-auto px-4 md:px-8 py-3 flex flex-wrap items-center justify-between gap-2">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-[14px] font-semibold text-on-surface-variant overflow-x-auto whitespace-nowrap"
          >
            <Link href="/" className="hover:text-primary transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-on-surface-variant" />
            <Link href="/commissions" className="hover:text-primary transition-colors">
              Commissions (Balochistan)
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-on-surface-variant" />
            <span className="text-primary font-bold">BPSC Results 2026</span>
          </nav>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container-low text-on-surface-variant tabular-nums text-[14px]">
            <span className="w-2 h-2 rounded-full bg-primary" />
            <span>Official portal: bpsc.gob.pk. Result official website se confirm karein</span>
          </div>
        </div>
      </section>

      {/* Editorial Hero Strip & Metric Highlights */}
      <header className="w-full bg-surface-container-lowest border-b border-surface-container">
        <div className="max-w-[1140px] mx-auto px-4 md:px-8 py-7">
          <div className="flex flex-col gap-3 max-w-4xl">
            <h1 className="text-[24px] md:text-[30px] font-bold text-on-surface tracking-tight leading-tight">
              BPSC Balochistan Results 2026 – Check Online by Roll No, CNIC &amp; Merit List
            </h1>
            <p className="text-[16px] text-on-surface-variant leading-relaxed">
              Official Balochistan Public Service Commission BCS (Balochistan Civil Service /
              Executive &amp; Judicial Branch), Assistant Commissioner, Section Officer (BPS-17),
              Tehsildar (BPS-16), Secondary School Teacher (SST), Medical Officer, and General
              Recruitment written test results, qualifiers lists, and viva-voce schedules.
            </p>
          </div>

          {/* 4 Quick Stat Badges */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
            <div className="p-4 rounded-lg bg-surface-container flex flex-col gap-1">
              <div className="flex items-center justify-between text-primary">
                <span className="text-[18px] font-bold">{page.total} Gazettes</span>
                <FileText className="w-5 h-5" />
              </div>
              <span className="text-[14px] font-semibold text-on-surface-variant">
                Balochistan Gazettes
              </span>
            </div>

            <div className="p-4 rounded-lg bg-surface-container flex flex-col gap-1">
              <div className="flex items-center justify-between text-secondary">
                <span className="text-[18px] font-bold">13-Digit</span>
                <CreditCard className="w-5 h-5" />
              </div>
              <span className="text-[14px] font-semibold text-on-surface-variant">
                CNIC &amp; Roll No Direct Search
              </span>
            </div>

            <div className="p-4 rounded-lg bg-surface-container flex flex-col gap-1">
              <div className="flex items-center justify-between text-primary">
                <span className="text-[18px] font-bold">DMC Lookup</span>
                <BarChart3 className="w-5 h-5" />
              </div>
              <span className="text-[14px] font-semibold text-on-surface-variant">
                Official Portal Se Check Karein
              </span>
            </div>

            <div className="p-4 rounded-lg bg-surface-container flex flex-col gap-1">
              <div className="flex items-center justify-between text-tertiary-container">
                <span className="text-[16px] font-bold">WhatsApp / SMS</span>
                <BellRing className="w-5 h-5" />
              </div>
              <span className="text-[14px] font-semibold text-on-surface-variant">
                Free Callup &amp; Merit Alert
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Lifecycle Navigation Bar */}
      <nav
        aria-label="BPSC Lifecycle Navigation"
        className="w-full bg-surface-container-low border-b border-surface-container"
      >
        <div className="max-w-[1140px] mx-auto px-4 md:px-8 overflow-x-auto no-scrollbar flex items-center gap-2 py-2 text-[14px] font-semibold">
          <Link
            href="/org/bpsc"
            className="px-4 py-2 rounded-lg text-on-surface-variant hover:text-on-surface whitespace-nowrap transition-colors"
          >
            Open Jobs ({page.total})
          </Link>
          <Link
            href="/org/bpsc"
            className="px-4 py-2 rounded-lg text-on-surface-variant hover:text-on-surface whitespace-nowrap transition-colors"
          >
            Admission Certificates / Roll Slip
          </Link>
          <span className="px-4 py-2 rounded-lg bg-primary-container text-on-primary whitespace-nowrap">
            Written Results ({page.total})
          </span>
        </div>
      </nav>

      {/* Main Content Split View */}
      <div className="max-w-[1140px] w-full mx-auto px-4 md:px-8 pt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 8 Columns */}
        <div className="lg:col-span-8 flex flex-col gap-6 min-w-0">
          <CommissionResultFeed
            listings={listings}
            commissionShort="BPSC"
            portalUrl="https://bpsc.gob.pk"
            portalCtaLabel="Check Result / DMC on BPSC"
            searchPlaceholder="Search by Post, Dept, Adv/Case No (e.g. BCS-2026, Tehsildar, SST, Health)..."
          />



          {/* Hand-Bell Lifecycle Follow-up Alert Container */}
          <section className="rounded-lg bg-surface-container-lowest border border-surface-container p-5 md:p-6 flex flex-col gap-3">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-lg bg-surface-container-low text-tertiary-fixed-dim flex items-center justify-center shrink-0">
                <BellRing className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-[20px] font-bold text-on-surface">
                  BPSC Test ya BCS exam diya hai? Interview callup ya DMC aate hi foran alert
                  paayein!
                </h2>
                <p className="text-[14px] text-on-surface-variant mt-1">
                  Free alert set karein. Tareekh aur merit gazette aate hi direct notification bina
                  kisi delay ke.
                </p>
              </div>
            </div>
            <div>
              <AlertTriggerButton label="Free BPSC Alert Lagayein" variant="hero" />
            </div>
          </section>

          {/* 5-Step Official Verification Guide */}
          <section className="rounded-lg bg-surface-container-lowest p-5 md:p-6 border border-surface-container flex flex-col gap-4">
            <h2 className="text-[20px] font-bold text-on-surface">
              BPSC Result Check Karne Ka Tareeqa
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
              {BPSC_STEPS.map((s) => (
                <div key={s.n} className="p-4 rounded-lg bg-surface-container-low flex flex-col gap-2">
                  <div className="w-7 h-7 rounded-full bg-primary-container text-on-primary tabular-nums text-[14px] font-bold flex items-center justify-center">
                    {s.n}
                  </div>
                  <span className="text-[14px] font-bold text-on-surface">{s.title}</span>
                  <span className="text-[14px] text-on-surface-variant leading-relaxed">
                    {s.body}
                  </span>
                </div>
              ))}
            </div>
          </section>



          {/* Candidate FAQs Accordion */}
          <section className="rounded-lg bg-surface-container-lowest p-5 md:p-6 border border-surface-container flex flex-col gap-3">
            <h2 className="text-[20px] font-bold text-on-surface flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-primary" />
              <span>BPSC Candidate FAQs – Result Verification &amp; Merit Queries</span>
            </h2>
            <div className="flex flex-col gap-3">
              {FAQS.map((faq, idx) => (
                <details
                  key={faq.q}
                  open={idx === 0}
                  className="group rounded-lg bg-surface-container-low p-4"
                >
                  <summary className="flex items-center justify-between text-left text-[14px] font-semibold text-on-surface cursor-pointer list-none gap-2">
                    <span>{faq.q}</span>
                    <ChevronDown className="w-4 h-4 text-primary shrink-0 group-open:rotate-180 transition-transform" />
                  </summary>
                  <p className="pt-3 text-[14px] text-on-surface-variant leading-relaxed">
                    {faq.a}
                  </p>
                </details>
              ))}
            </div>
          </section>
        </div>

        {/* Right 4 Columns Sticky Aside */}
        <aside className="lg:col-span-4 flex flex-col gap-4 lg:sticky lg:top-20">
          {/* BPSC Secretariat Quetta */}
          <div className="rounded-lg bg-surface-container-lowest p-5 border border-surface-container flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-surface-container flex items-center justify-center text-primary">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-[18px] font-bold text-on-surface">BPSC Secretariat Quetta</h3>
                <span className="text-[14px] text-on-surface-variant">Balochistan Public Service</span>
              </div>
            </div>
            <p className="text-[14px] text-on-surface-variant">
              Rabte ke liye official portal par latest helpline aur email dekhein.
            </p>
            <a
              href="https://bpsc.gob.pk"
              rel="noopener noreferrer"
              target="_blank"
              className="w-full h-11 bg-surface-container-low text-primary text-[14px] font-semibold rounded-lg flex items-center justify-center gap-2 hover:bg-surface-container-low transition-colors"
            >
              <span>Official BPSC Portal (bpsc.gob.pk)</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>

          <SidebarAlertBox orgLabel="BPSC" cityLabel="Quetta" />

          {/* Share with Study Circles */}
          <div className="rounded-lg bg-surface-container-lowest p-5 border border-surface-container flex flex-col gap-3">
            <h3 className="text-[16px] font-bold text-on-surface">
              Share to BPSC &amp; CSS Study Groups
            </h3>
            <p className="text-[14px] text-on-surface-variant">
              Balochistan ke candidates aur batchmates ke sath official gazette verify karein.
            </p>
            <a
              href={whatsappUrl}
              rel="noopener noreferrer"
              target="_blank"
              className="w-full h-11 bg-primary text-on-primary text-[14px] font-semibold rounded-lg flex items-center justify-center gap-2 hover:bg-ink transition-colors"
            >
              <Share2 className="w-4 h-4" />
              <span>Share on WhatsApp Circles</span>
            </a>
          </div>

          {/* Cross-Commission Results */}
          <div className="rounded-lg bg-surface-container-lowest p-5 border border-surface-container flex flex-col gap-2">
            <h3 className="text-[16px] font-bold text-on-surface">Other Commission Results</h3>
            <div className="flex flex-col gap-2 text-[14px] font-semibold">
              <Link
                href="/fpsc/result"
                className="flex items-center justify-between p-3 rounded-lg bg-surface-container-low hover:bg-surface-container text-on-surface transition-colors"
              >
                <span>FPSC CSS &amp; General 2026</span>
                <ChevronRight className="w-4 h-4 text-on-surface-variant" />
              </Link>
              <Link
                href="/ppsc/result"
                className="flex items-center justify-between p-3 rounded-lg bg-surface-container-low hover:bg-surface-container text-on-surface transition-colors"
              >
                <span>PPSC Punjab Results 2026</span>
                <ChevronRight className="w-4 h-4 text-on-surface-variant" />
              </Link>
              <Link
                href="/spsc/result"
                className="flex items-center justify-between p-3 rounded-lg bg-surface-container-low hover:bg-surface-container text-on-surface transition-colors"
              >
                <span>SPSC Sindh CCE &amp; Posts</span>
                <ChevronRight className="w-4 h-4 text-on-surface-variant" />
              </Link>
              <Link
                href="/kppsc/result"
                className="flex items-center justify-between p-3 rounded-lg bg-surface-container-low hover:bg-surface-container text-on-surface transition-colors"
              >
                <span>KPPSC Khyber Pakhtunkhwa</span>
                <ChevronRight className="w-4 h-4 text-on-surface-variant" />
              </Link>
              <Link
                href="/nts/result"
                className="flex items-center justify-between p-3 rounded-lg bg-surface-container-low hover:bg-surface-container text-on-surface transition-colors"
              >
                <span>NTS Pakistan Screening</span>
                <ChevronRight className="w-4 h-4 text-on-surface-variant" />
              </Link>
            </div>
          </div>

          {/* Civic Integrity Disclaimer */}
          <div className="rounded-lg bg-surface-container-low p-4 flex flex-col gap-1 text-[14px] text-on-surface-variant">
            <div className="flex items-center gap-2 text-primary font-semibold">
              <ShieldCheck className="w-4 h-4" />
              <span>Civic Integrity &amp; Trust</span>
            </div>
            <p>
              DeadlineBell ek independent website hai, kisi sarkari idare se taaluq nahi. Hamesha official advert se confirm karein.
            </p>
          </div>
        </aside>
      </div>

      {/* Disclaimer */}
      <p className="max-w-[1140px] w-full mx-auto px-4 md:px-8 text-[14px] text-on-surface-variant leading-relaxed">
        DeadlineBell ek independent website hai, kisi sarkari idare se taaluq nahi. Hamesha official advert se confirm karein.
      </p>

      {/* Mobile Sticky Bottom Alert Bar */}
      <div className="md:hidden mx-4 mt-6 px-4 py-3 bg-surface border border-outline-variant rounded-lg flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <BellRing className="w-5 h-5 text-tertiary-fixed-dim shrink-0" />
          <div className="min-w-0">
            <p className="text-[14px] font-semibold text-on-surface leading-tight truncate">BPSC &amp; BCS Alert</p>
            <p className="text-[14px] text-on-surface-variant truncate">Email alert, bilkul muft</p>
          </div>
        </div>
        <AlertTriggerButton label="Alert Lagayein" variant="bar" />
      </div>
    </div>
  );
}
