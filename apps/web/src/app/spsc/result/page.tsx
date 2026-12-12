import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BellRing,
  Building2,
  ChevronRight,
  ChevronDown,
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
  title: "SPSC Results 2026 – Check by Roll No & CNIC",
  description:
    "Sindh Public Service Commission (SPSC) CCE, Municipal Officer, Town Officer, Medical Officer, SST and General Recruitment written test results, marks sheets and interview schedules.",
  alternates: { canonical: `${SITE_URL}/spsc/result` },
  openGraph: {
    title: "SPSC Results 2026 – Check by Roll No & CNIC",
    description: "SPSC CCE 2026 & General Recruitment written test results, marksheet lookup and interview schedules on DeadlineBell.",
    url: `${SITE_URL}/spsc/result`,
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "SPSC Results 2026 – Check by Roll No & CNIC",
    description: "Official SPSC CCE & General Recruitment results, marksheet lookup guide and free callup alerts.",
  },
};

const SPSC_STEPS = [
  { n: "1", title: "Open Portal", body: "Go to official spsc.gov.pk website." },
  { n: "2", title: "Results Tab", body: "Click on Results on the main navigation bar." },
  { n: "3", title: "Enter CNIC", body: "Input 13 digits without dashes & select post." },
  {
    n: "4",
    title: "Check Marks",
    body: "Inspect subject-wise marks & cutoff aggregate.",
  },
  {
    n: "5",
    title: "Save Gazette",
    body: "Download PDF for document verification.",
  },
];

const FAQS = [
  {
    q: "SPSC marksheet kab upload hoti hai?",
    a: "Marksheet kab upload hoti hai, ye official SPSC portal par check karein. Waqt har gazette ke sath mukhtalif ho sakta hai.",
  },
  {
    q: "CCE interview shortlist ka ratio kitna hota hai?",
    a: "Interview shortlist ka ratio har post ke official advert mein diya hota hai. Official SPSC advert se confirm karein.",
  },
  {
    q: "Urban aur Rural quota allocation formula kya hai?",
    a: "Quota allocation official SPSC advert ke mutabiq hoti hai. Official advert se confirm karein.",
  },
  {
    q: "Agar gazette mein roll number na miley to representation kaise dain?",
    a: "Scrutiny ya representation ka tareeqa official SPSC advert aur portal se confirm karein.",
  },
];

export default async function SpscResultPage() {
  const page = await getListings({ source: "spsc", sort: "newest", limit: 30 });
  const listings = page.items;
  const whatsappUrl =
    "https://api.whatsapp.com/send?text=" +
    encodeURIComponent(
      "SPSC CCE & General Recruitment Results 2026 – Check Official Gazettes & Marksheets: https://lastbell.pk/spsc/result"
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
          { "@type": "ListItem", position: 3, name: "SPSC", item: "https://lastbell.pk/org/spsc" },
          {
            "@type": "ListItem",
            position: 4,
            name: "Results 2026",
            item: "https://lastbell.pk/spsc/result",
          },
        ],
      },
      {
        "@type": "HowTo",
        name: "SPSC Result Check Karne Ka Tareeqa",
        step: SPSC_STEPS.map((s) => ({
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

      {/* Top Metadata & Header Zone */}
      <section className="w-full bg-surface-container-lowest pt-6 pb-8 border-b border-surface-container">
        <div className="max-w-[1140px] mx-auto px-4 md:px-8">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 text-[14px] font-semibold text-on-surface-variant overflow-x-auto whitespace-nowrap"
            >
              <Link href="/" className="hover:text-primary transition-colors">
                Home
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-on-surface-variant" />
              <Link href="/commissions" className="hover:text-primary transition-colors">
                Commissions
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-on-surface-variant" />
              <Link href="/org/spsc" className="text-on-surface hover:text-primary transition-colors">
                SPSC (Sindh Public Service Commission)
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-on-surface-variant" />
              <span className="text-primary font-bold">Results 2026</span>
            </nav>

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container text-[14px] font-semibold">
              <span className="inline-block w-2 h-2 rounded-full bg-primary" />
              <span>Official portal: spsc.gov.pk. Result official website se confirm karein</span>
            </div>
          </div>


          <h1 className="text-[24px] md:text-[30px] font-bold text-on-surface tracking-tight mb-3 max-w-5xl leading-tight">
            SPSC CCE &amp; General Recruitment Results 2026 – Check Online by Roll No, CNIC &amp;
            Merit List
          </h1>

          <p className="text-[16px] text-on-surface-variant max-w-4xl leading-relaxed mb-6">
            Official Sindh Public Service Commission CCE (Combined Competitive Examination),
            Municipal Officers (BPS-17), Town Officers (BPS-16), Medical Officers, Secondary School
            Teachers (SST), and General Recruitment written test results, qualified candidate
            shortlists, marks sheets, and interview schedules.
          </p>

          {/* 4 Quick Stat Badges */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="bg-surface-container-low rounded-lg p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-surface-container-low text-primary flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[16px] font-bold text-on-surface leading-none">
                  {page.total} Gazettes
                </div>
                <div className="text-[14px] text-on-surface-variant mt-1">SPSC Gazettes</div>
              </div>
            </div>

            <div className="bg-surface-container-low rounded-lg p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-surface-container-low text-primary flex items-center justify-center shrink-0">
                <CreditCard className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[16px] font-bold text-on-surface leading-none">13-Digit</div>
                <div className="text-[14px] text-on-surface-variant mt-1">CNIC &amp; Seat Search</div>
              </div>
            </div>

            <div className="bg-surface-container-low rounded-lg p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-surface-container-low text-primary flex items-center justify-center shrink-0">
                <BarChart3 className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[16px] font-bold text-on-surface leading-none">Marksheet</div>
                <div className="text-[14px] text-on-surface-variant mt-1">Official Portal Se Check Karein</div>
              </div>
            </div>

            <div className="bg-surface-container-low rounded-lg p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-tertiary-fixed text-on-tertiary-fixed flex items-center justify-center shrink-0">
                <BellRing className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[16px] font-bold text-on-surface leading-none">
                  WhatsApp / SMS
                </div>
                <div className="text-[14px] text-on-surface-variant mt-1">Free Callup Alert</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sticky Sub-Navigation Bar */}
      <nav
        aria-label="SPSC Lifecycle Navigation"
        className="sticky top-16 z-30 bg-surface/95 border-b border-surface-container"
      >
        <div className="max-w-[1140px] mx-auto px-4 md:px-8 flex items-center gap-2 overflow-x-auto no-scrollbar py-2 text-[14px] font-semibold">
          <Link
            href="/org/spsc"
            className="px-4 py-2 rounded-lg text-on-surface-variant hover:text-primary whitespace-nowrap transition-colors"
          >
            Open Jobs ({page.total})
          </Link>
          <Link
            href="/org/spsc"
            className="px-4 py-2 rounded-lg text-on-surface-variant hover:text-primary whitespace-nowrap transition-colors"
          >
            Admission Letters / Roll Slip
          </Link>
          <span className="px-4 py-2 rounded-lg text-primary bg-surface-container-low font-bold whitespace-nowrap">
            Written Results ({page.total})
          </span>
        </div>
      </nav>

      {/* Main Content Layout */}
      <div className="max-w-[1140px] w-full mx-auto px-4 md:px-8 pt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 8 Columns */}
        <div className="lg:col-span-8 flex flex-col gap-6 min-w-0">
          <CommissionResultFeed
            listings={listings}
            commissionShort="SPSC"
            portalUrl="https://spsc.gov.pk"
            portalCtaLabel="Check Result / Marksheet on SPSC"
            searchPlaceholder="Search by Post, Dept, Adv/Case No (e.g. CCE-2026, Municipal Officer, SST)..."
          />

          {/* Retention Engine Card */}
          <section className="bg-surface-container-lowest border border-surface-container rounded-lg p-5 md:p-6 flex flex-col md:flex-row items-start gap-4">
            <div className="w-12 h-12 rounded-lg bg-surface-container-low text-[#F59E0B] flex items-center justify-center shrink-0">
              <BellRing className="w-6 h-6" />
            </div>
            <div className="flex-1 flex flex-col gap-2">
              <h2 className="text-[20px] font-bold text-on-surface">
                SPSC Test ya CCE diya hai? Interview callup ya marksheet aate hi foran alert paayein!
              </h2>
              <p className="text-[14px] text-on-surface-variant">
                Free alert set karein. Tareekh aur merit gazette aate hi notification milega.
                Result official portal se confirm karein.
              </p>
              <div className="pt-1">
                <AlertTriggerButton label="Free SPSC Alert Lagayein" variant="hero" />
              </div>
            </div>
          </section>

          {/* 5-Step Verification Guide */}
          <section className="bg-surface-container-lowest rounded-lg p-5 md:p-6 border border-surface-container">
            <div className="text-[14px] uppercase tracking-wider text-primary font-bold mb-1">
              STANDARDIZED OPERATING PROCEDURE
            </div>
            <h2 className="text-[20px] font-bold text-on-surface mb-4">
              SPSC Result Check Karne Ka Tareeqa
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
              {SPSC_STEPS.map((s) => (
                <div key={s.n} className="bg-surface-container-low p-4 rounded-lg">
                  <div className="w-7 h-7 rounded-full bg-primary text-on-primary flex items-center justify-center tabular-nums text-[14px] font-bold mb-2">
                    {s.n}
                  </div>
                  <div className="text-[14px] font-bold text-on-surface mb-1">{s.title}</div>
                  <p className="text-[14px] text-on-surface-variant leading-relaxed">{s.body}</p>
                </div>
              ))}
            </div>
          </section>



          {/* Candidate FAQs */}
          <section className="bg-surface-container-lowest rounded-lg p-5 md:p-6 border border-surface-container">
            <h2 className="text-[20px] font-bold text-on-surface mb-4 flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-primary" />
              <span>Candidate Questions &amp; Verification Guidance</span>
            </h2>
            <div className="flex flex-col gap-3">
              {FAQS.map((faq, idx) => (
                <details
                  key={faq.q}
                  open={idx === 0}
                  className="group bg-surface-container-low rounded-lg p-4"
                >
                  <summary className="text-[14px] font-semibold text-on-surface cursor-pointer list-none flex items-center justify-between gap-2">
                    <span>{faq.q}</span>
                    <ChevronDown className="w-4 h-4 text-on-surface-variant shrink-0 group-open:rotate-180 transition-transform" />
                  </summary>
                  <p className="text-[14px] text-on-surface-variant mt-3 leading-relaxed">
                    {faq.a}
                  </p>
                </details>
              ))}
            </div>
          </section>
        </div>

        {/* Right Sticky Sidebar (4 cols) */}
        <aside className="lg:col-span-4 flex flex-col gap-4 lg:sticky lg:top-32">
          {/* SPSC Secretariat Helpdesk */}
          <div className="bg-surface-container-lowest rounded-lg p-5 border border-surface-container flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-surface-container-low text-primary flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-[18px] font-bold text-on-surface">SPSC Secretariat</h3>
                <span className="text-[14px] text-on-surface-variant">Official Liaison Desk</span>
              </div>
            </div>
            <p className="text-[14px] text-on-surface-variant">
              Rabte ke liye official portal par latest helpline dekhein.
            </p>
            <a
              href="https://spsc.gov.pk"
              rel="noopener noreferrer"
              target="_blank"
              className="w-full h-11 bg-surface-container text-primary text-[14px] font-semibold rounded-lg flex items-center justify-center gap-2 hover:bg-surface-container-low transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              <span>spsc.gov.pk Official Portal</span>
            </a>
          </div>

          <SidebarAlertBox orgLabel="SPSC" cityLabel="Sindh" />

          {/* WhatsApp Study Circle Share */}
          <div className="bg-surface-container-lowest rounded-lg p-5 border border-surface-container flex flex-col gap-3">
            <div className="text-[14px] text-on-surface-variant">Doston ke sath share karein</div>
            <h3 className="text-[18px] font-bold text-on-surface">
              SPSC Study Circle WhatsApp Alert
            </h3>
            <p className="text-[14px] text-on-surface-variant">
              Ye gazette link apne study group ya WhatsApp community mein share karein taake koi
              candidate interview call se mehroom na rahe.
            </p>
            <a
              href={whatsappUrl}
              rel="noopener noreferrer"
              target="_blank"
              className="w-full h-11 bg-primary hover:bg-ink text-on-primary text-[14px] font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors"
            >
              <Share2 className="w-4 h-4" />
              <span>Share to WhatsApp Group</span>
            </a>
          </div>

          {/* Cross-Commission Result Feeds */}
          <div className="bg-surface-container-lowest rounded-lg p-5 border border-surface-container flex flex-col gap-3">
            <div className="text-[14px] uppercase tracking-wider text-on-surface-variant font-bold">
              Cross-Commission Result Feeds
            </div>
            <div className="flex flex-col gap-1 text-[14px] font-semibold text-on-surface">
              <Link
                href="/fpsc/result"
                className="flex items-center justify-between p-2 rounded-lg hover:bg-surface-container-low transition-colors"
              >
                <span>FPSC CSS &amp; General Recruitment</span>
                <ArrowRight className="w-4 h-4 text-on-surface-variant" />
              </Link>
              <Link
                href="/ppsc/result"
                className="flex items-center justify-between p-2 rounded-lg hover:bg-surface-container-low transition-colors"
              >
                <span>PPSC Punjab Written Results</span>
                <ArrowRight className="w-4 h-4 text-on-surface-variant" />
              </Link>
              <Link
                href="/nts/result"
                className="flex items-center justify-between p-2 rounded-lg hover:bg-surface-container-low transition-colors"
              >
                <span>NTS National Testing Results (CNIC)</span>
                <ArrowRight className="w-4 h-4 text-on-surface-variant" />
              </Link>
              <Link
                href="/kppsc/result"
                className="flex items-center justify-between p-2 rounded-lg hover:bg-surface-container-low transition-colors"
              >
                <span>KPPSC Khyber Pakhtunkhwa Results</span>
                <ArrowRight className="w-4 h-4 text-on-surface-variant" />
              </Link>
              <Link
                href="/bpsc/result"
                className="flex items-center justify-between p-2 rounded-lg hover:bg-surface-container-low transition-colors"
              >
                <span>BPSC Balochistan Results</span>
                <ArrowRight className="w-4 h-4 text-on-surface-variant" />
              </Link>
            </div>
          </div>

          {/* Civic Transparency Notice */}
          <div className="bg-surface-container-low rounded-lg p-4 flex items-start gap-2 text-[14px] text-on-surface-variant">
            <ShieldCheck className="w-4 h-4 text-primary shrink-0 mt-1" />
            <p className="leading-relaxed">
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
      <div className="md:hidden fixed bottom-16 inset-x-0 z-30 px-4 py-3 bg-surface border-t border-outline-variant flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <BellRing className="w-5 h-5 text-tertiary-fixed-dim shrink-0" />
          <div className="min-w-0">
            <p className="text-[14px] font-semibold text-on-surface leading-tight truncate">SPSC &amp; CCE Alert</p>
            <p className="text-[14px] text-on-surface-variant truncate">Email aur push alert, bilkul muft</p>
          </div>
        </div>
        <AlertTriggerButton label="Alert Lagayein" variant="bar" />
      </div>
    </div>
  );
}
