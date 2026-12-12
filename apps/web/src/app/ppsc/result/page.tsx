import type { Metadata } from "next";
import { OG_IMAGE, OG_IMAGE_URL } from "@/lib/seo";
import Link from "next/link";
import {
  ArrowRight,
  BellRing,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CreditCard,
  ExternalLink,
  FileCheck2,
  Share2,
} from "lucide-react";
import { getListings } from "@/lib/api/client";
import { AlertTriggerButton } from "@/components/alerts/AlertTriggerButton";
import { SidebarAlertBox } from "@/components/listing/SidebarAlertBox";
import { PpscResultFeed } from "@/components/ppsc/PpscResultFeed";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://lastbell.pk";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "PPSC Results 2026 – Check by Roll No & CNIC",
  description:
    "PPSC written test results, qualified shortlists, DMC and interview schedules — check by roll number and CNIC on DeadlineBell.",
  alternates: { canonical: `${SITE_URL}/ppsc/result` },
  openGraph: {
    title: "PPSC Results 2026 – Check by Roll No & CNIC",
    description: "PPSC written test results, Single DMC by CNIC and interview schedules on DeadlineBell.",
    url: `${SITE_URL}/ppsc/result`,
    type: "website",
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    images: [OG_IMAGE_URL],
    title: "PPSC Results 2026 – Check by Roll No & CNIC",
    description: "Official PPSC written test results, Single DMC lookup guide and free interview alerts.",
  },
};

const PPSC_STEPS = [
  {
    n: "1",
    title: "Open Official PPSC Results Portal",
    body: "Directly ppsc.gop.pk ke Results section par jayen aur verify karein ke URL official Punjab Gov domain par hai.",
  },
  {
    n: "2",
    title: 'Select "Written Test Results" or "Single DMC"',
    body: 'Naye gazette ke liye "Written Test Results" chunain. Apna score dekhne ke liye "Single DMC" tab par click karein.',
  },
  {
    n: "3",
    title: "Enter 13-Digit CNIC & Case Number",
    body: "Apna CNIC number baghair dashes ke darj karein (masalan 35201XXXXXXX) aur mutaliqa case number enter karein.",
  },
  {
    n: "4",
    title: "Select Post / Examination Token",
    body: "Dropdown menu se apni specific post aur quota (Open Merit, Minority, Special Person, ya Service Quota) muntakhib karein.",
  },
  {
    n: "5",
    title: "Result Status Check Karein",
    body: "Screen par aapke marks aur qualified/non-qualified status official portal par display ho jayega. Har tafseel official PPSC portal se confirm karein.",
  },
];

const FAQS = [
  {
    q: "DMC kab upload hota hai agar candidate written test mein pass na ho?",
    a: "DMC kab upload hota hai, ye official PPSC portal par check karein. Waqt har gazette ke sath mukhtalif ho sakta hai. Non-qualified candidates apne marks official portal se dekh sakte hain.",
  },
  {
    q: "Negative marking formula PPSC written tests mein kya hai?",
    a: "Negative marking ka tareeqa har test ke official advert aur PPSC rules mein diya hota hai. Official PPSC advert se confirm karein.",
  },
  {
    q: "Interview shortlist ratio kitna hota hai?",
    a: "Interview shortlist ka ratio har post ke official advert mein diya hota hai. Official PPSC advert se confirm karein.",
  },
  {
    q: "Agar PPSC result gazette mein roll number na miley to kya karein?",
    a: "Pehlay yeh tasdeeq karein ke gazette usi case number aur sub-quota ka hai jisme aapne apply kiya tha. Agar shortlist mein naam nahi hai to apna DMC official portal se download karein taake actual marks maloom ho sakein.",
  },
];

export default async function PpscResultPage() {
  const page = await getListings({ source: "ppsc", sort: "newest", limit: 30 });
  const listings = page.items;
  const whatsappUrl =
    "https://api.whatsapp.com/send?text=" +
    encodeURIComponent(
      "Check PPSC Written Test Results 2026, Single DMC & Interview Schedules: https://lastbell.pk/ppsc/result"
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
          { "@type": "ListItem", position: 3, name: "PPSC", item: "https://lastbell.pk/ppsc" },
          {
            "@type": "ListItem",
            position: 4,
            name: "Written Test Results 2026",
            item: "https://lastbell.pk/ppsc/result",
          },
        ],
      },
      {
        "@type": "HowTo",
        name: "PPSC Result & DMC Check Karne Ka Tareeqa",
        step: PPSC_STEPS.map((s) => ({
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

      {/* Top Operational Alert Banner & Breadcrumb Segment */}
      <section className="w-full bg-surface-container-low border-b border-surface-container">
        <div className="max-w-[1140px] mx-auto px-4 md:px-8 py-3 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-[14px] font-semibold text-on-surface-variant"
          >
            <Link href="/" className="hover:text-primary transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-on-surface-variant" />
            <Link href="/commissions" className="hover:text-primary transition-colors">
              Commissions
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-on-surface-variant" />
            <Link href="/ppsc" className="hover:text-primary transition-colors">
              PPSC (Punjab Public Service Commission)
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-on-surface-variant" />
            <span className="text-primary font-bold">Written Test Results 2026</span>
          </nav>

          <div className="inline-flex items-center gap-2 bg-surface-container-lowest px-3 py-1 rounded-full border border-outline-variant self-start lg:self-auto">
            <span className="tabular-nums text-[14px] text-on-surface">
              Official portal: ppsc.gop.pk. Result official website se confirm karein
            </span>
          </div>
        </div>
      </section>

      {/* Hero & Primary Header Segment */}
      <header className="w-full bg-surface-container-lowest border-b border-surface-container">
        <div className="max-w-[1140px] mx-auto px-4 md:px-8 pt-8 pb-6">


          <h1 className="text-[24px] md:text-[30px] font-bold text-on-surface mb-2 tracking-tight leading-tight">
            PPSC Written Test Results 2026 – Check Online by Roll No, CNIC &amp; Merit List
          </h1>

          <p className="text-[16px] text-on-surface-variant max-w-4xl mb-6 leading-relaxed">
            Official written test results, qualified candidate shortlists, Detailed Marks
            Certificates (DMC) aur interview schedules check karein. Result official PPSC portal
            se confirm karein.
          </p>

          {/* 4 Quick Key Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-surface-container-low border border-surface-container">
              <div className="w-10 h-10 rounded-lg bg-primary-container text-on-primary flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="block tabular-nums text-[16px] font-bold text-primary leading-tight">
                  {page.total} Notices
                </span>
                <span className="block text-[14px] font-semibold text-on-surface-variant truncate">
                  PPSC Notices
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-lg bg-surface-container-low border border-surface-container">
              <div className="w-10 h-10 rounded-lg bg-secondary text-on-secondary flex items-center justify-center shrink-0">
                <CreditCard className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="block tabular-nums text-[16px] font-bold text-on-surface leading-tight">
                  13-Digit
                </span>
                <span className="block text-[14px] font-semibold text-on-surface-variant truncate">
                  Case No &amp; CNIC Search
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-lg bg-surface-container-low border border-surface-container">
              <div className="w-10 h-10 rounded-lg bg-tertiary-container text-on-tertiary flex items-center justify-center shrink-0">
                <FileCheck2 className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="block tabular-nums text-[16px] font-bold text-on-surface leading-tight">
                  DMC Lookup
                </span>
                <span className="block text-[14px] font-semibold text-on-surface-variant truncate">
                  Official Portal Se Check Karein
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-lg bg-surface-container-low border border-surface-container">
              <div className="w-10 h-10 rounded-lg bg-primary text-on-primary flex items-center justify-center shrink-0">
                <BellRing className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="block tabular-nums text-[16px] font-bold text-on-surface leading-tight">
                  WhatsApp / SMS
                </span>
                <span className="block text-[14px] font-semibold text-on-surface-variant truncate">
                  Free Interview Alerts
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Lifecycle Navigation Bar */}
      <nav
        aria-label="PPSC Lifecycle Navigation"
        className="w-full bg-surface-container-lowest border-b border-surface-container md:sticky md:top-16 z-30"
      >
        <div className="max-w-[1140px] mx-auto px-4 md:px-8 flex items-center overflow-x-auto no-scrollbar gap-2 py-2 text-[14px] font-semibold">
          <Link
            href="/ppsc"
            className="px-4 py-2 text-on-surface-variant hover:text-primary whitespace-nowrap rounded-lg hover:bg-surface-container transition-colors"
          >
            Open Jobs ({page.total})
          </Link>
          <span className="px-4 py-2 text-primary font-bold whitespace-nowrap bg-surface-container rounded-lg inline-flex items-center gap-2">
            <span>Written Test Results</span>
            <span className="w-2 h-2 rounded-full bg-primary" />
          </span>
          <Link
            href="/ppsc"
            className="px-4 py-2 text-on-surface-variant hover:text-primary whitespace-nowrap rounded-lg hover:bg-surface-container transition-colors"
          >
            Roll Number Slip &amp; Schedule
          </Link>
        </div>
      </nav>

      {/* Main Body Content: 12-Column Grid */}
      <div className="max-w-[1140px] w-full mx-auto px-4 md:px-8 pt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 8-Column Area */}
        <div className="lg:col-span-8 flex flex-col gap-6 min-w-0">
          <PpscResultFeed listings={listings} />

          {/* Retention & Lifecycle Alert Card */}
          <section className="bg-surface-container-lowest border border-surface-container rounded-lg p-5 md:p-6 flex flex-col gap-3">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-surface-container-low text-tertiary-fixed-dim flex items-center justify-center shrink-0 mt-1">
                <BellRing className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-[20px] font-bold text-on-surface mb-1">
                  PPSC Test de diya? Interview callup ya DMC aate hi foran alert paayein!
                </h2>
                <p className="text-[14px] text-on-surface-variant">
                  Free alert lagayein. Jab bhi official website par gazette upload hoga, WhatsApp
                  par direct link mil jayega. Tareekh nikalne se pehle khabar.
                </p>
              </div>
            </div>
            <div>
              <AlertTriggerButton label="Free PPSC Alert Lagayein" variant="hero" />
            </div>
          </section>

          {/* Step-by-Step Practical Checking Guide */}
          <section className="bg-surface-container-lowest rounded-lg border border-surface-container p-5 md:p-6 flex flex-col gap-4">
            <div>
              <span className="text-[14px] text-primary font-bold ">
                Official Procedure
              </span>
              <h2 className="text-[20px] font-bold text-on-surface mt-1">
                PPSC Result &amp; DMC Check Karne Ka Tareeqa (Official Step-by-Step Guide)
              </h2>
              <p className="text-[14px] text-on-surface-variant mt-1">
                Agar aap written test mein appear hue hain to PPSC portal par Detailed Marks
                Certificate (DMC) aur merit standing check karne ke liye darj zail tareeqa apnayein:
              </p>
            </div>

            <div className="flex flex-col gap-3">
              {PPSC_STEPS.map((s) => (
                <div key={s.n} className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary text-on-primary tabular-nums font-bold text-[14px] flex items-center justify-center shrink-0">
                    {s.n}
                  </div>
                  <div>
                    <h3 className="text-[16px] font-bold text-on-surface">{s.title}</h3>
                    <p className="text-[14px] text-on-surface-variant mt-1 leading-relaxed">
                      {s.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* FAQs Accordion */}
          <section className="bg-surface-container-lowest rounded-lg border border-surface-container p-5 md:p-6 flex flex-col gap-4">
            <h2 className="text-[20px] font-bold text-on-surface">
              Frequently Asked Questions (PPSC Candidates)
            </h2>
            <div className="flex flex-col gap-3">
              {FAQS.map((faq, idx) => (
                <details
                  key={faq.q}
                  open={idx === 0}
                  className="group bg-surface-container-low rounded-lg p-4"
                >
                  <summary className="text-[16px] font-semibold text-on-surface cursor-pointer flex items-center justify-between list-none gap-2">
                    <span>{faq.q}</span>
                    <ChevronDown className="w-4 h-4 text-on-surface-variant shrink-0 group-open:rotate-180 transition-transform" />
                  </summary>
                  <p className="text-[14px] text-on-surface-variant mt-3 pt-3 border-t border-surface-container leading-relaxed">
                    {faq.a}
                  </p>
                </details>
              ))}
            </div>
          </section>
        </div>

        {/* Right 4-Column Sticky Aside */}
        <aside className="lg:col-span-4 flex flex-col gap-4 lg:sticky lg:top-28">
          {/* Official Helpdesk */}
          <div className="bg-surface-container-lowest rounded-lg border border-surface-container p-5 flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-primary" />
              <h3 className="text-[18px] font-bold text-on-surface">PPSC Official Helpdesk</h3>
            </div>
            <p className="text-[14px] text-on-surface-variant">
              Rabte ke liye official portal par latest helpline dekhein.
            </p>
            <a
              href="https://www.ppsc.gop.pk"
              rel="noopener noreferrer"
              target="_blank"
              className="w-full h-11 bg-primary hover:bg-ink text-on-primary text-[14px] font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors"
            >
              <span>Open Official PPSC Portal</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>

          <SidebarAlertBox orgLabel="PPSC" cityLabel="Punjab" />

          {/* WhatsApp Share */}
          <div className="bg-surface-container-lowest border border-surface-container rounded-lg p-5 flex flex-col gap-3">
            <div className="flex items-center gap-2 text-on-surface font-bold text-[16px]">
              <Share2 className="w-4 h-4" />
              <span>Study Group Share</span>
            </div>
            <p className="text-[14px] text-on-surface-variant">
              Doston aur study groups ke sath verified PPSC result link share karein taake fake
              gazettes se bachein.
            </p>
            <a
              href={whatsappUrl}
              rel="noopener noreferrer"
              target="_blank"
              className="w-full h-11 bg-primary hover:bg-ink text-on-primary text-[14px] font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors"
            >
              <span>Share on WhatsApp</span>
            </a>
          </div>


          <div className="bg-surface-container-lowest rounded-lg border border-surface-container p-5 flex flex-col gap-3">
            <h3 className="text-[16px] font-bold text-on-surface">Other Testing Bodies Results</h3>
            <div className="flex flex-col gap-2 text-[14px] font-semibold">
              <Link
                href="/fpsc/result"
                className="p-3 rounded-lg bg-surface-container-low hover:bg-surface-container flex items-center justify-between text-on-surface transition-colors"
              >
                <span>FPSC CSS &amp; General Recruitment</span>
                <ArrowRight className="w-4 h-4 text-on-surface-variant" />
              </Link>
              <Link
                href="/nts/result"
                className="p-3 rounded-lg bg-surface-container-low hover:bg-surface-container flex items-center justify-between text-on-surface transition-colors"
              >
                <span>NTS Results 2026 (Check by CNIC)</span>
                <ArrowRight className="w-4 h-4 text-on-surface-variant" />
              </Link>
              <Link
                href="/spsc/result"
                className="p-3 rounded-lg bg-surface-container-low hover:bg-surface-container flex items-center justify-between text-on-surface transition-colors"
              >
                <span>SPSC Combined Competitive Exam</span>
                <ArrowRight className="w-4 h-4 text-on-surface-variant" />
              </Link>
              <Link
                href="/kppsc/result"
                className="p-3 rounded-lg bg-surface-container-low hover:bg-surface-container flex items-center justify-between text-on-surface transition-colors"
              >
                <span>KPPSC Provincial Results</span>
                <ArrowRight className="w-4 h-4 text-on-surface-variant" />
              </Link>
            </div>
          </div>

          {/* Civic Charter */}
          <div className="bg-surface-container-low/60 rounded-lg p-4 border border-surface-container text-on-surface-variant flex flex-col gap-1">
            <p className="text-[14px] leading-relaxed">
              DeadlineBell ek independent website hai, kisi sarkari idare se taaluq nahi. Hamesha official advert se confirm karein.
            </p>
          </div>
        </aside>
      </div>

      {/* Disclaimer */}
      <p className="max-w-[1140px] w-full mx-auto px-4 md:px-8 text-[14px] text-on-surface-variant leading-relaxed">
        DeadlineBell ek independent website hai, kisi sarkari idare se taaluq nahi. Hamesha official advert se confirm karein.
      </p>

      {/* End-of-page alert CTA (in flow; bottom nav is the only fixed layer) */}
      <div className="md:hidden mx-4 mt-6 px-4 py-3 bg-surface border border-outline-variant rounded-lg flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <BellRing className="w-5 h-5 text-tertiary-fixed-dim shrink-0" />
          <div className="min-w-0">
            <p className="text-[14px] font-semibold text-on-surface leading-tight truncate">PPSC Result Alert</p>
            <p className="text-[14px] text-on-surface-variant truncate">Email alert, bilkul muft</p>
          </div>
        </div>
        <AlertTriggerButton label="Alert Lagayein" variant="bar" />
      </div>
    </div>
  );
}
