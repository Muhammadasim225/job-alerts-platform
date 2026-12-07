import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  BellRing,
  Building2,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CreditCard,
  ExternalLink,
  FileCheck2,
  Share2,
  ShieldCheck,
} from "lucide-react";
import { getListings } from "@/lib/api/client";
import { AlertTriggerButton } from "@/components/alerts/AlertTriggerButton";
import { SidebarAlertBox } from "@/components/listing/SidebarAlertBox";
import { PpscResultFeed } from "@/components/ppsc/PpscResultFeed";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "PPSC Written Test Results 2026 – Check Online by Roll No, CNIC & Merit List",
  description:
    "Punjab Public Service Commission (PPSC) ke written test results, qualified candidate shortlists, Detailed Marks Certificates (DMC) aur interview schedules check karein.",
  alternates: { canonical: "/ppsc/result" },
  openGraph: {
    title: "PPSC Written Test Results 2026 – Check Online by Roll No, CNIC & Merit List",
    description:
      "PPSC ke written test results, Single DMC by CNIC, interview schedules aur 240-marks merit matrix LastBell par.",
    url: "/ppsc/result",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "PPSC Written Test Results 2026 – Check Online by Roll No, CNIC & Merit List",
    description:
      "Official PPSC written test results, Single DMC lookup guide aur free interview alerts.",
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
    body: "Apna CNIC number baghair dashes ke darj karein (e.g. 3520112345671) aur mutaliqa case number enter karein.",
  },
  {
    n: "4",
    title: "Select Post / Examination Token",
    body: "Dropdown menu se apni specific post aur quota (Open Merit, Minority, Special Person, ya Service Quota) muntakhib karein.",
  },
  {
    n: "5",
    title: "View Total Marks & Negative Penalties",
    body: "Screen par aapke Paper-I aur Paper-II ke marks, negative deduction score, aur qualified/non-qualified status display ho jayega.",
  },
];

const FAQS = [
  {
    q: "DMC kab upload hota hai agar candidate written test mein pass na ho?",
    a: "PPSC aam tor par complete written test result gazette announce hone ke 48 se 72 hours ke andar single Detailed Marks Certificate (DMC) online link active kar deta hai. Non-qualified candidates apne marks aur cut-off comparison dekh sakte hain.",
  },
  {
    q: "Negative marking formula PPSC written tests mein kya hai?",
    a: "PPSC ke 100-mark Multiple Choice Questions (MCQ) tests mein negative marking 0.25 marks fi ghalat jawab hoti hai. Yaani agar aap 4 sawalaat ghalat hal karte hain, to 1 mukammal sahi mark deduct hoga. Khali chhore gaye sawal ka koi number nahi kat-ta.",
  },
  {
    q: "Interview shortlist ratio kitna hota hai?",
    a: "PPSC standard rules ke mutabiq agar 1 se 5 posts hon to har post ke muqable mein 5 umeedwar (1:5 ratio) interview ke liye call kiye jate hain. Badi tadad wali vacancies mein yeh ratio 1:3 tak adjust ki jati hai.",
  },
  {
    q: "Agar PPSC result gazette mein roll number na miley to kya karein?",
    a: "Pehlay yeh tasdeeq karein ke gazette usi case number aur sub-quota ka hai jisme aapne apply kiya tha. Agar shortlist mein naam nahi hai to 48 ghantay baad apna DMC download karein taake actual marks aur cut-off difference maloom ho sake.",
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
    <div className="w-full flex flex-col pb-28 md:pb-14">
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        type="application/ld+json"
      />

      {/* Top Operational Alert Banner & Breadcrumb Segment */}
      <section className="w-full bg-surface-container-low border-b border-surface-container">
        <div className="max-w-[1140px] mx-auto px-4 md:px-8 py-3 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-[12px] font-semibold text-on-surface-variant"
          >
            <Link href="/" className="hover:text-primary transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-outline" />
            <Link href="/commissions" className="hover:text-primary transition-colors">
              Commissions
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-outline" />
            <Link href="/ppsc" className="hover:text-primary transition-colors">
              PPSC (Punjab Public Service Commission)
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-outline" />
            <span className="text-primary font-bold">Written Test Results 2026</span>
          </nav>

          <div className="inline-flex items-center gap-2 bg-surface-container-lowest px-3 py-1 rounded-full border border-surface-variant/80 shadow-sm self-start lg:self-auto">
            <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
            <span className="font-mono text-[11px] text-on-surface">
              Verified against Official PPSC Gazette (ppsc.gop.pk)
            </span>
          </div>
        </div>
      </section>

      {/* Hero & Primary Header Segment */}
      <header className="w-full bg-surface-container-lowest border-b border-surface-container">
        <div className="max-w-[1140px] mx-auto px-4 md:px-8 pt-8 pb-6">
          <div className="mb-2.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-[11px] tracking-wider uppercase font-semibold">
              <BadgeCheck className="w-4 h-4" />
              <span>RADICALLY VERIFIED PROVINCIAL TESTING RESULTS</span>
            </span>
          </div>

          <h1 className="text-[24px] md:text-[32px] font-bold text-on-surface mb-2 tracking-tight leading-tight">
            PPSC Written Test Results 2026 – Check Online by Roll No, CNIC &amp; Merit List
          </h1>

          <p className="text-[15px] text-on-surface-variant max-w-4xl mb-6 leading-relaxed">
            Official written test results, qualified candidate shortlists, Detailed Marks
            Certificates (DMC) aur interview schedules check karein. 100% direct official gazette
            pointers without middleman fees.
          </p>

          {/* 4 Quick Key Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-surface-container-low border border-surface-container">
              <div className="w-10 h-10 rounded-lg bg-primary-container text-on-primary flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="block font-mono text-[15px] font-bold text-primary leading-tight">
                  {page.total} Synced
                </span>
                <span className="block text-[11px] font-semibold text-on-surface-variant truncate">
                  PPSC Notices Live
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-lg bg-surface-container-low border border-surface-container">
              <div className="w-10 h-10 rounded-lg bg-secondary text-on-secondary flex items-center justify-center shrink-0">
                <CreditCard className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="block font-mono text-[15px] font-bold text-on-surface leading-tight">
                  13-Digit
                </span>
                <span className="block text-[11px] font-semibold text-on-surface-variant truncate">
                  Case No &amp; CNIC Search
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-lg bg-surface-container-low border border-surface-container">
              <div className="w-10 h-10 rounded-lg bg-tertiary-container text-on-tertiary flex items-center justify-center shrink-0">
                <FileCheck2 className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="block font-mono text-[15px] font-bold text-on-surface leading-tight">
                  Instant DMC
                </span>
                <span className="block text-[11px] font-semibold text-on-surface-variant truncate">
                  Single Token Access
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-lg bg-surface-container-low border border-surface-container">
              <div className="w-10 h-10 rounded-lg bg-amber-500 text-white flex items-center justify-center shrink-0">
                <BellRing className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="block font-mono text-[15px] font-bold text-on-surface leading-tight">
                  WhatsApp / SMS
                </span>
                <span className="block text-[11px] font-semibold text-on-surface-variant truncate">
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
        className="w-full bg-surface-container-lowest border-b border-surface-container sticky top-16 z-30"
      >
        <div className="max-w-[1140px] mx-auto px-4 md:px-8 flex items-center overflow-x-auto no-scrollbar gap-2 py-2 text-[13px] font-semibold">
          <Link
            href="/ppsc"
            className="px-4 py-2 text-on-surface-variant hover:text-primary whitespace-nowrap rounded-md hover:bg-surface-container transition-colors"
          >
            Open Jobs ({page.total})
          </Link>
          <span className="px-4 py-2 text-primary font-bold whitespace-nowrap bg-surface-container rounded-md inline-flex items-center gap-2">
            <span>Written Test Results</span>
            <span className="w-2 h-2 rounded-full bg-primary" />
          </span>
          <Link
            href="/ppsc"
            className="px-4 py-2 text-on-surface-variant hover:text-primary whitespace-nowrap rounded-md hover:bg-surface-container transition-colors"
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
          <section className="bg-amber-50/70 border border-amber-200 rounded-xl p-5 md:p-6 shadow-sm flex flex-col gap-3">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-amber-400/20 text-tertiary flex items-center justify-center shrink-0 mt-0.5">
                <BellRing className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-[17px] font-bold text-tertiary mb-1">
                  PPSC Test de diya? Interview callup ya DMC aate hi foran alert paayein!
                </h2>
                <p className="text-[14px] text-on-tertiary-fixed-variant">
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
          <section className="bg-surface-container-lowest rounded-xl border border-surface-container p-5 md:p-6 shadow-sm flex flex-col gap-4">
            <div>
              <span className="text-[11px] text-primary font-bold uppercase tracking-wider">
                Official Procedure
              </span>
              <h2 className="text-[20px] font-bold text-on-surface mt-1">
                PPSC Result &amp; DMC Check Karne Ka Tareeqa (Official Step-by-Step Guide)
              </h2>
              <p className="text-[13px] text-on-surface-variant mt-1">
                Agar aap written test mein appear hue hain to PPSC portal par Detailed Marks
                Certificate (DMC) aur merit standing check karne ke liye darj zail tareeqa apnayein:
              </p>
            </div>

            <div className="flex flex-col gap-3">
              {PPSC_STEPS.map((s) => (
                <div key={s.n} className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary text-on-primary font-mono font-bold text-[13px] flex items-center justify-center shrink-0">
                    {s.n}
                  </div>
                  <div>
                    <h3 className="text-[15px] font-bold text-on-surface">{s.title}</h3>
                    <p className="text-[13px] text-on-surface-variant mt-0.5 leading-relaxed">
                      {s.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* FAQs Accordion */}
          <section className="bg-surface-container-lowest rounded-xl border border-surface-container p-5 md:p-6 shadow-sm flex flex-col gap-4">
            <h2 className="text-[20px] font-bold text-on-surface">
              Frequently Asked Questions (PPSC Candidates)
            </h2>
            <div className="flex flex-col gap-2.5">
              {FAQS.map((faq, idx) => (
                <details
                  key={faq.q}
                  open={idx === 0}
                  className="group bg-surface-container-low rounded-lg p-4"
                >
                  <summary className="text-[15px] font-semibold text-on-surface cursor-pointer flex items-center justify-between list-none gap-2">
                    <span>{faq.q}</span>
                    <ChevronDown className="w-4 h-4 text-outline shrink-0 group-open:rotate-180 transition-transform" />
                  </summary>
                  <p className="text-[13px] text-on-surface-variant mt-2.5 pt-2.5 border-t border-surface-container leading-relaxed">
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
          <div className="bg-surface-container-lowest rounded-xl border border-surface-container p-5 shadow-sm flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-primary" />
              <h3 className="text-[17px] font-bold text-on-surface">PPSC Official Helpdesk</h3>
            </div>
            <div className="flex flex-col gap-2 text-[13px] text-on-surface-variant">
              <div>
                <span className="block text-[11px] font-semibold text-on-surface">Head Office:</span>
                <span>LDA Plaza, 7-Edgerton Road, Lahore, Punjab</span>
              </div>
              <div>
                <span className="block text-[11px] font-semibold text-on-surface">UAN Helpline:</span>
                <a href="tel:042111988722" className="font-mono text-primary font-bold hover:underline">
                  042-111-988-722
                </a>
              </div>
              <div>
                <span className="block text-[11px] font-semibold text-on-surface">
                  Direct Verification:
                </span>
                <span className="font-mono text-[12px]">ppsc.gop.pk</span>
              </div>
            </div>
            <a
              href="https://www.ppsc.gop.pk"
              rel="noopener noreferrer"
              target="_blank"
              className="w-full h-11 bg-primary hover:bg-primary-container text-on-primary text-[13px] font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors"
            >
              <span>Open Official PPSC Portal</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>

          <SidebarAlertBox orgLabel="PPSC" cityLabel="Punjab" />

          {/* WhatsApp Share */}
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 shadow-sm flex flex-col gap-2.5">
            <div className="flex items-center gap-2 text-emerald-900 font-bold text-[16px]">
              <Share2 className="w-4 h-4" />
              <span>Study Group Share</span>
            </div>
            <p className="text-[13px] text-emerald-800">
              Doston aur study groups ke sath verified PPSC result link share karein taake fake
              gazettes se bachein.
            </p>
            <a
              href={whatsappUrl}
              rel="noopener noreferrer"
              target="_blank"
              className="w-full h-11 bg-[#25D366] hover:bg-[#1EBE5D] text-white text-[13px] font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
              <span>Share on WhatsApp</span>
            </a>
          </div>

          {/* PPSC Merit Score Matrix */}
          <div className="bg-surface-container-lowest rounded-xl border border-surface-container p-5 shadow-sm flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Calculator className="w-5 h-5 text-primary" />
              <h3 className="text-[16px] font-bold text-on-surface">PPSC Merit Score Matrix</h3>
            </div>
            <p className="text-[12px] text-on-surface-variant">
              General recruitment posts ke liye total 240 marks ka formal division:
            </p>
            <div className="flex flex-col gap-1.5 text-[12px]">
              <div className="flex items-center justify-between py-1.5 border-b border-surface-container">
                <span className="text-on-surface-variant">Academic Record (Matric-Master)</span>
                <span className="font-mono font-bold text-on-surface">40 Marks</span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-surface-container">
                <span className="text-on-surface-variant">Written Examination (Scaled)</span>
                <span className="font-mono font-bold text-on-surface">100 Marks</span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-surface-container">
                <span className="text-on-surface-variant">Interview &amp; Viva Voce</span>
                <span className="font-mono font-bold text-on-surface">100 Marks</span>
              </div>
              <div className="flex items-center justify-between py-2 bg-surface-container px-2.5 rounded font-semibold text-primary">
                <span>Final Merit Aggregate</span>
                <span className="font-mono text-[14px] font-bold">240 Marks</span>
              </div>
            </div>
          </div>

          {/* Other Testing Bodies Results */}
          <div className="bg-surface-container-lowest rounded-xl border border-surface-container p-5 shadow-sm flex flex-col gap-2.5">
            <h3 className="text-[16px] font-bold text-on-surface">Other Testing Bodies Results</h3>
            <div className="flex flex-col gap-1.5 text-[13px] font-semibold">
              <Link
                href="/fpsc/result"
                className="p-2.5 rounded-lg bg-surface-container-low hover:bg-surface-container flex items-center justify-between text-on-surface transition-colors"
              >
                <span>FPSC CSS &amp; General Recruitment</span>
                <ArrowRight className="w-4 h-4 text-outline" />
              </Link>
              <Link
                href="/nts/result"
                className="p-2.5 rounded-lg bg-surface-container-low hover:bg-surface-container flex items-center justify-between text-on-surface transition-colors"
              >
                <span>NTS Results 2026 (Check by CNIC)</span>
                <ArrowRight className="w-4 h-4 text-outline" />
              </Link>
              <Link
                href="/spsc/result"
                className="p-2.5 rounded-lg bg-surface-container-low hover:bg-surface-container flex items-center justify-between text-on-surface transition-colors"
              >
                <span>SPSC Combined Competitive Exam</span>
                <ArrowRight className="w-4 h-4 text-outline" />
              </Link>
              <Link
                href="/kppsc/result"
                className="p-2.5 rounded-lg bg-surface-container-low hover:bg-surface-container flex items-center justify-between text-on-surface transition-colors"
              >
                <span>KPPSC Provincial Results</span>
                <ArrowRight className="w-4 h-4 text-outline" />
              </Link>
            </div>
          </div>

          {/* Civic Charter */}
          <div className="bg-surface-container-high/60 rounded-xl p-4 border border-surface-container text-on-surface-variant flex flex-col gap-1">
            <div className="flex items-center gap-1.5 text-primary font-semibold text-[11px] uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              <span>Civic Verification Charter</span>
            </div>
            <p className="text-[12px] leading-relaxed">
              LastBell is an independent civic utility and is strictly not affiliated with PPSC or
              Government of the Punjab. We do not collect private CNIC credentials on our servers.
            </p>
          </div>
        </aside>
      </div>

      {/* Mobile Sticky Bottom Quick Alert Bar */}
      <div className="md:hidden fixed bottom-16 inset-x-0 z-30 px-4 py-2 bg-primary text-on-primary shadow-[0_-3px_12px_rgba(0,0,0,0.12)] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <BellRing className="w-5 h-5 text-tertiary-fixed shrink-0" />
          <div className="min-w-0">
            <p className="text-[12px] font-bold leading-tight truncate">PPSC Result Alert</p>
            <p className="text-[11px] text-primary-fixed truncate">Foran WhatsApp khabar paayein</p>
          </div>
        </div>
        <AlertTriggerButton label="Alert Lagayein" variant="hero" />
      </div>
    </div>
  );
}
