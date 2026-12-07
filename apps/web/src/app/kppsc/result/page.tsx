import type { Metadata } from "next";
import Link from "next/link";
import {
  BadgeCheck,
  BellRing,
  Building2,
  ChevronDown,
  ChevronRight,
  CreditCard,
  ExternalLink,
  FileText,
  Phone,
  Share2,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { getListings } from "@/lib/api/client";
import { AlertTriggerButton } from "@/components/alerts/AlertTriggerButton";
import { CommissionResultFeed } from "@/components/commission/CommissionResultFeed";
import { SidebarAlertBox } from "@/components/listing/SidebarAlertBox";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "KPPSC PMS & General Recruitment Results 2026 – Check Online by Roll No, CNIC & Merit List",
  description:
    "Khyber Pakhtunkhwa Public Service Commission (KPPSC) PMS, Lecturer, Tehsildar, Medical Officer aur General Recruitment written test results, DMC marks aur interview schedules.",
  alternates: { canonical: "/kppsc/result" },
  openGraph: {
    title:
      "KPPSC PMS & General Recruitment Results 2026 – Check Online by Roll No, CNIC & Merit List",
    description:
      "KPPSC PMS 2026 & General Recruitment written test results, DMC lookup aur Zone 1-5 merit schedules LastBell par.",
    url: "/kppsc/result",
    type: "website",
  },
  twitter: {
    card: "summary",
    title:
      "KPPSC PMS & General Recruitment Results 2026 – Check Online by Roll No, CNIC & Merit List",
    description:
      "Official KPPSC PMS & General Recruitment results, DMC lookup guide aur free callup alerts.",
  },
};

const KPPSC_STEPS = [
  { n: "01", title: "Open Portal", body: "Open kppsc.gov.pk on your browser." },
  { n: "02", title: "Results Tab", body: "Click 'Results' tab on the main menu." },
  {
    n: "03",
    title: "Enter CNIC",
    body: "Enter 13-digit CNIC without dashes & select Adv No.",
  },
  { n: "04", title: "Check Marks", body: "Check subject-wise marks & cutoff." },
  { n: "05", title: "Save Gazette", body: "Save Gazette PDF for scrutiny." },
];

const FAQS = [
  {
    q: "KPPSC DMC marksheet kab upload hoti hai?",
    a: "Detailed Marks Certificates (DMC) aam taur par final recommendation list ya written result ke 7 se 15 din baad KPPSC portal par CNIC ke zariye upload kiye jate hain.",
  },
  {
    q: "KPPSC 1:3 interview ratio kaise calculate hota hai?",
    a: "Har 1 khali asami (vacancy) ke muqable mein top 3 qualifying candidates ko zonal aur merit quota ke mutabiq viva-voce ke liye bulaya jata hai.",
  },
  {
    q: "KP Zones (Zone 1 to 5) quota allocation kaise kaam karti hai?",
    a: "Khyber Pakhtunkhwa mein provincial seats ko Merit aur 5 Zonal Quotas (Merged Districts/Zone 1, Peshawar/Mardan/Zone 2, Malakand/Zone 3, Hazara/Zone 4, D.I.Khan/Bannu/Kohat/Zone 5) mein domicile ke mutabiq taqseem kiya jata hai.",
  },
  {
    q: "Agar gazette mein roll number missing ho to kya karein?",
    a: "Agar aapka roll number gazette mein nahi hai to iska matlab hai ke aap qualifying threshold poora nahi kar sake, ya scrutiny/challan discrepancy ki wajah se result withheld hai. Verification ke liye 2-Fort Road Peshawar Cantt helpdesk se rabta karein.",
  },
];

export default async function KppscResultPage() {
  const page = await getListings({ source: "kppsc", sort: "newest", limit: 30 });
  const listings = page.items;
  const whatsappUrl =
    "https://api.whatsapp.com/send?text=" +
    encodeURIComponent(
      "KPPSC PMS & General Recruitment Results 2026 – Official Gazette & DMC Links: https://lastbell.pk/kppsc/result"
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
          {
            "@type": "ListItem",
            position: 3,
            name: "KPPSC",
            item: "https://lastbell.pk/org/kppsc",
          },
          {
            "@type": "ListItem",
            position: 4,
            name: "Results 2026",
            item: "https://lastbell.pk/kppsc/result",
          },
        ],
      },
      {
        "@type": "HowTo",
        name: "5-Step Official KPPSC Result & DMC Verification Guide",
        step: KPPSC_STEPS.map((s) => ({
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

      <div className="max-w-7xl w-full mx-auto px-4 md:px-8 pt-6 flex flex-col gap-6">
        {/* Top Context & Verification Header */}
        <section className="bg-surface-container-lowest rounded-xl p-5 md:p-7 shadow-sm border border-surface-container flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 text-[12px] font-semibold text-on-surface-variant overflow-x-auto whitespace-nowrap"
            >
              <Link href="/" className="hover:text-primary transition-colors">
                Home
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-outline" />
              <Link href="/commissions" className="hover:text-primary transition-colors">
                Commissions
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-outline" />
              <Link href="/org/kppsc" className="hover:text-primary transition-colors">
                KPPSC (Khyber Pakhtunkhwa)
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-outline" />
              <span className="text-primary font-bold">Results 2026</span>
            </nav>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed text-[11px] font-semibold">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              <span>Verified against Official KPPSC Gazette (kppsc.gov.pk)</span>
            </div>
          </div>

          <div className="flex flex-col gap-2 max-w-4xl">
            <div className="inline-flex items-center gap-1.5 w-fit px-2.5 py-0.5 rounded bg-surface-container-high text-primary text-[11px] font-bold tracking-wider uppercase">
              <BadgeCheck className="w-3.5 h-3.5" />
              <span>RADICALLY VERIFIED KP PROVINCIAL RECRUITMENT RESULTS</span>
            </div>
            <h1 className="text-[24px] md:text-[32px] font-bold text-on-surface tracking-tight leading-tight">
              KPPSC PMS &amp; General Recruitment Results 2026 – Check Online by Roll No, CNIC
              &amp; Merit List
            </h1>
            <p className="text-[15px] text-on-surface-variant leading-relaxed">
              Official Khyber Pakhtunkhwa Public Service Commission PMS (Provincial Management
              Service), Lecturer, Tehsildar, Medical Officer, and General Recruitment written test
              results, qualified candidate shortlists, DMC marks, and interview schedules.
            </p>
          </div>

          {/* 4 Quick Metrics Badges */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-1">
            <div className="bg-surface-container-low rounded-lg p-3.5 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary text-on-primary flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="font-mono text-[15px] font-bold text-on-surface">
                  {page.total} Live
                </div>
                <div className="text-[11px] text-on-surface-variant truncate">Synced KP Gazettes</div>
              </div>
            </div>

            <div className="bg-surface-container-low rounded-lg p-3.5 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary-container text-on-primary flex items-center justify-center shrink-0">
                <CreditCard className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="font-mono text-[15px] font-bold text-on-surface">13-Digit</div>
                <div className="text-[11px] text-on-surface-variant truncate">
                  CNIC &amp; Roll No Search
                </div>
              </div>
            </div>

            <div className="bg-surface-container-low rounded-lg p-3.5 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-secondary-fixed text-on-secondary-fixed flex items-center justify-center shrink-0">
                <Zap className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="font-mono text-[15px] font-bold text-on-surface">Instant</div>
                <div className="text-[11px] text-on-surface-variant truncate">DMC Portal Token</div>
              </div>
            </div>

            <div className="bg-surface-container-low rounded-lg p-3.5 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-tertiary-fixed text-on-tertiary-fixed flex items-center justify-center shrink-0">
                <BellRing className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="font-mono text-[15px] font-bold text-on-surface">WhatsApp / SMS</div>
                <div className="text-[11px] text-on-surface-variant truncate">Free Callup Alert</div>
              </div>
            </div>
          </div>
        </section>

        {/* Sub-Navigation Lifecycle Tabs */}
        <nav
          aria-label="KPPSC Lifecycle Navigation"
          className="bg-surface-container-low rounded-xl p-1.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar text-[13px] font-semibold"
        >
          <Link
            href="/org/kppsc"
            className="h-10 px-4 rounded-lg text-on-surface-variant hover:bg-surface-container-lowest hover:text-on-surface flex items-center whitespace-nowrap transition-colors"
          >
            Open Jobs ({page.total})
          </Link>
          <Link
            href="/org/kppsc"
            className="h-10 px-4 rounded-lg text-on-surface-variant hover:bg-surface-container-lowest hover:text-on-surface flex items-center whitespace-nowrap transition-colors"
          >
            Roll Number Slip
          </Link>
          <span className="h-10 px-4 rounded-lg bg-primary-container text-on-primary shadow-sm flex items-center whitespace-nowrap">
            Written Results ({page.total})
          </span>
        </nav>

        {/* Main 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Feed (8 cols) */}
          <div className="lg:col-span-8 flex flex-col gap-6 min-w-0">
            <CommissionResultFeed
              listings={listings}
              commissionShort="KPPSC"
              portalUrl="https://kppsc.gov.pk"
              portalCtaLabel="Check Result / DMC on KPPSC"
              searchPlaceholder="Search by Post, Dept, Adv No (e.g. PMS-2026, Lecturer, Health)..."
            />

            {/* Lifecycle Follow-up Alert Container */}
            <section className="bg-tertiary-fixed rounded-xl p-5 md:p-6 shadow-sm flex flex-col gap-3">
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-xl bg-tertiary-fixed-dim text-on-tertiary-fixed flex items-center justify-center shrink-0">
                  <BellRing className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-[18px] font-bold text-on-tertiary-fixed">
                    KPPSC Test ya PMS diya hai? Interview callup ya DMC aate hi foran alert
                    paayein!
                  </h2>
                  <p className="text-[13px] text-on-tertiary-fixed-variant mt-1">
                    Free alert set karein. Tareekh aur merit gazette aate hi direct notification
                    bina kisi delay ke.
                  </p>
                </div>
              </div>
              <div>
                <AlertTriggerButton label="Free KPPSC Alert Lagayein" variant="hero" />
              </div>
            </section>

            {/* 5-Step Official KPPSC Result & DMC Verification Guide */}
            <section className="bg-surface-container-lowest rounded-xl p-5 md:p-6 shadow-sm border border-surface-container flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h2 className="text-[19px] font-bold text-on-surface">
                  5-Step Official KPPSC Result &amp; DMC Verification Guide
                </h2>
                <span className="text-[11px] font-semibold text-primary bg-surface-container-high px-2.5 py-1 rounded">
                  kppsc.gov.pk
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                {KPPSC_STEPS.map((s) => (
                  <div key={s.n} className="bg-surface-container-low rounded-lg p-3.5">
                    <div className="font-mono text-[14px] font-bold text-primary mb-1">{s.n}</div>
                    <p className="text-[13px] text-on-surface leading-relaxed">{s.body}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* KPPSC PMS 1200-Mark Merit Breakdown Formula Matrix */}
            <section className="bg-surface-container-lowest rounded-xl p-5 md:p-6 shadow-sm border border-surface-container flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-[19px] font-bold text-on-surface">
                    KPPSC PMS 1200-Mark Merit Breakdown Formula Matrix
                  </h2>
                  <p className="text-[13px] text-on-surface-variant">
                    Official weightage for final provincial merit allocation
                  </p>
                </div>
                <span className="font-mono text-[12px] font-semibold text-primary bg-secondary-fixed px-3 py-1 rounded-full">
                  Total: 1200 Marks
                </span>
              </div>

              {/* Proportional Visual Bar */}
              <div className="bg-surface-container-low rounded-lg p-3">
                <div className="w-full h-8 rounded overflow-hidden flex text-[11px] font-mono font-bold">
                  <div
                    className="bg-primary-container text-on-primary flex items-center justify-center px-2 truncate"
                    style={{ width: "83.3%" }}
                  >
                    Written Exam (1000 · 83.3%)
                  </div>
                  <div
                    className="bg-tertiary-fixed-dim text-on-tertiary-fixed flex items-center justify-center px-1 truncate"
                    style={{ width: "16.7%" }}
                  >
                    Viva (200)
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-1.5 text-[13px]">
                <div className="grid grid-cols-12 bg-surface-container-low rounded-lg px-3.5 py-2 text-[11px] font-semibold text-on-surface-variant">
                  <div className="col-span-8">Assessment Component</div>
                  <div className="col-span-4 text-right">Marks / Requirement</div>
                </div>
                <div className="grid grid-cols-12 px-3.5 py-2.5 items-center">
                  <div className="col-span-8 text-on-surface">
                    Written Examination (Compulsory + Optional)
                  </div>
                  <div className="col-span-4 text-right font-mono font-semibold text-on-surface">
                    1000 Marks
                  </div>
                </div>
                <div className="grid grid-cols-12 bg-surface-container-low/50 rounded-lg px-3.5 py-2.5 items-center">
                  <div className="col-span-8 text-on-surface">Psychological &amp; Medical Eval</div>
                  <div className="col-span-4 text-right font-semibold text-primary">
                    Mandatory Pass
                  </div>
                </div>
                <div className="grid grid-cols-12 px-3.5 py-2.5 items-center">
                  <div className="col-span-8 text-on-surface">Viva-Voce / Interview</div>
                  <div className="col-span-4 text-right font-mono font-semibold text-on-surface">
                    200 Marks
                  </div>
                </div>
                <div className="grid grid-cols-12 bg-primary text-on-primary rounded-lg px-3.5 py-2.5 items-center font-bold">
                  <div className="col-span-8">Total Final Aggregate</div>
                  <div className="col-span-4 text-right font-mono">1200 Marks</div>
                </div>
              </div>
            </section>

            {/* Candidate FAQs Accordion */}
            <section className="bg-surface-container-lowest rounded-xl p-5 md:p-6 shadow-sm border border-surface-container flex flex-col gap-3">
              <h2 className="text-[19px] font-bold text-on-surface">
                Candidate FAQs – KPPSC Results &amp; Quota Rules
              </h2>
              <div className="flex flex-col gap-2.5">
                {FAQS.map((faq, idx) => (
                  <details
                    key={faq.q}
                    open={idx === 0}
                    className="group bg-surface-container-low rounded-lg p-3.5"
                  >
                    <summary className="flex items-center justify-between gap-2 text-left text-[14px] font-semibold text-on-surface cursor-pointer list-none">
                      <span>{faq.q}</span>
                      <ChevronDown className="w-4 h-4 text-outline shrink-0 group-open:rotate-180 transition-transform" />
                    </summary>
                    <p className="pt-2.5 text-[13px] text-on-surface-variant leading-relaxed">
                      {faq.a}
                    </p>
                  </details>
                ))}
              </div>
            </section>
          </div>

          {/* Right Sticky Aside (4 cols) */}
          <aside className="lg:col-span-4 lg:sticky lg:top-20 flex flex-col gap-4">
            {/* KPPSC Secretariat Helpdesk */}
            <div className="bg-surface-container-lowest rounded-xl p-5 shadow-sm border border-surface-container flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-primary" />
                <h3 className="text-[17px] font-bold text-on-surface">KPPSC Secretariat Helpdesk</h3>
              </div>
              <div className="flex flex-col gap-1 text-[13px] text-on-surface-variant">
                <p className="text-on-surface font-semibold">
                  Head Office 2-Fort Road, Peshawar Cantt
                </p>
                <p className="font-mono text-on-surface flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-primary" />
                  (091) 9214131 / 9212897
                </p>
              </div>
              <a
                href="https://kppsc.gov.pk"
                rel="noopener noreferrer"
                target="_blank"
                className="w-full h-11 px-4 rounded-lg bg-surface-container-low text-primary text-[13px] font-semibold flex items-center justify-center gap-1.5 hover:bg-surface-container-high transition-colors"
              >
                <span>Official Portal (kppsc.gov.pk)</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>

            <SidebarAlertBox orgLabel="KPPSC" cityLabel="Peshawar" />

            {/* WhatsApp Share Card */}
            <div className="bg-primary text-on-primary rounded-xl p-5 shadow-sm flex flex-col gap-2.5">
              <div className="flex items-center gap-2 font-bold text-[16px]">
                <Share2 className="w-4 h-4" />
                <span>Share to KPPSC Study Groups</span>
              </div>
              <p className="text-[13px] text-on-primary/90">
                Apne doston aur Peshawar/Mardan/Swat study groups mein verified KPPSC gazette link
                share karein.
              </p>
              <a
                href={whatsappUrl}
                rel="noopener noreferrer"
                target="_blank"
                className="w-full h-11 px-4 rounded-lg bg-surface-container-lowest text-primary text-[13px] font-semibold flex items-center justify-center gap-2 hover:bg-secondary-fixed transition-colors"
              >
                <span>Share on WhatsApp</span>
              </a>
            </div>

            {/* Cross-Commission Results Links */}
            <div className="bg-surface-container-lowest rounded-xl p-5 shadow-sm border border-surface-container flex flex-col gap-2.5">
              <h3 className="text-[16px] font-bold text-on-surface">Cross-Commission Results</h3>
              <div className="flex flex-col gap-1.5 text-[13px] font-semibold">
                <Link
                  href="/fpsc/result"
                  className="flex items-center justify-between p-2.5 rounded-lg bg-surface-container-low text-on-surface hover:bg-surface-container-high transition-colors"
                >
                  <span>FPSC CSS &amp; General</span>
                  <ChevronRight className="w-4 h-4 text-primary" />
                </Link>
                <Link
                  href="/ppsc/result"
                  className="flex items-center justify-between p-2.5 rounded-lg bg-surface-container-low text-on-surface hover:bg-surface-container-high transition-colors"
                >
                  <span>PPSC Punjab</span>
                  <ChevronRight className="w-4 h-4 text-primary" />
                </Link>
                <Link
                  href="/spsc/result"
                  className="flex items-center justify-between p-2.5 rounded-lg bg-surface-container-low text-on-surface hover:bg-surface-container-high transition-colors"
                >
                  <span>SPSC Sindh</span>
                  <ChevronRight className="w-4 h-4 text-primary" />
                </Link>
                <Link
                  href="/bpsc/result"
                  className="flex items-center justify-between p-2.5 rounded-lg bg-surface-container-low text-on-surface hover:bg-surface-container-high transition-colors"
                >
                  <span>BPSC Balochistan</span>
                  <ChevronRight className="w-4 h-4 text-primary" />
                </Link>
                <Link
                  href="/nts/result"
                  className="flex items-center justify-between p-2.5 rounded-lg bg-surface-container-low text-on-surface hover:bg-surface-container-high transition-colors"
                >
                  <span>NTS Results</span>
                  <ChevronRight className="w-4 h-4 text-primary" />
                </Link>
              </div>
            </div>

            {/* Civic Integrity Notice */}
            <div className="bg-surface-container-low rounded-xl p-4 flex flex-col gap-1 text-[12px] text-on-surface-variant">
              <div className="flex items-center gap-1.5 text-primary font-bold">
                <ShieldCheck className="w-4 h-4" />
                <span>Civic Integrity Notice</span>
              </div>
              <p>
                LastBell Pakistan kisi bhi agent ya middleman se rabta karne ki ijazat nahi deta.
                Tamam KPPSC results aur DMCs sirf official gazette aur kppsc.gov.pk par muft
                dastiyab hain.
              </p>
            </div>
          </aside>
        </div>
      </div>

      {/* Mobile Sticky Bottom Alert Bar */}
      <div className="md:hidden fixed bottom-16 inset-x-0 z-30 px-4 py-2 bg-primary text-on-primary shadow-[0_-3px_12px_rgba(0,0,0,0.12)] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <BellRing className="w-5 h-5 text-tertiary-fixed shrink-0" />
          <div className="min-w-0">
            <p className="text-[12px] font-bold leading-tight truncate">KPPSC &amp; PMS Alert</p>
            <p className="text-[11px] text-primary-fixed truncate">DMC &amp; Viva khabar</p>
          </div>
        </div>
        <AlertTriggerButton label="Alert Lagayein" variant="hero" />
      </div>
    </div>
  );
}
