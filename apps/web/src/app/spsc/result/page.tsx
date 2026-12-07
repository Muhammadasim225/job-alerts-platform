import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  BarChart3,
  BellRing,
  Building2,
  ChevronRight,
  ChevronDown,
  CreditCard,
  ExternalLink,
  FileText,
  HelpCircle,
  MapPin,
  Phone,
  Share2,
  ShieldCheck,
} from "lucide-react";
import { getListings } from "@/lib/api/client";
import { AlertTriggerButton } from "@/components/alerts/AlertTriggerButton";
import { CommissionResultFeed } from "@/components/commission/CommissionResultFeed";
import { SidebarAlertBox } from "@/components/listing/SidebarAlertBox";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "SPSC CCE & General Recruitment Results 2026 – Check Online by Roll No, CNIC & Merit List",
  description:
    "Sindh Public Service Commission (SPSC) CCE, Municipal Officer, Town Officer, Medical Officer, SST aur General Recruitment written test results, marks sheets aur interview schedules.",
  alternates: { canonical: "/spsc/result" },
  openGraph: {
    title: "SPSC CCE & General Recruitment Results 2026 – Check Online by Roll No, CNIC & Merit List",
    description:
      "SPSC CCE 2026 & General Recruitment written test results, marksheet lookup aur interview schedules LastBell par.",
    url: "/spsc/result",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "SPSC CCE & General Recruitment Results 2026 – Check Online by Roll No, CNIC & Merit List",
    description:
      "Official SPSC CCE & General Recruitment results, marksheet lookup guide aur free callup alerts.",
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
    a: "Official written gazette jari hone ke 3 se 7 working days ke andar online candidate marksheet token activate kar diya jata hai. Failed aur qualified dono candidates apna CNIC darj kar ke subject-wise break-up dekh sakte hain.",
  },
  {
    q: "CCE interview shortlist ka ratio kitna hota hai?",
    a: "Sindh Public Service Commission CCE aur high-tier administrative posts ke liye aam tor par 1:3 ratio follow karta hai, yaani ek khali post ke muqable mein top 3 qualified written candidates ko viva-voce aur psychological interview ke liye bulaya jata hai.",
  },
  {
    q: "Urban aur Rural quota allocation formula kya hai?",
    a: "Sindh Service Rules ke tehat provincial allocations 60% Sindh Rural aur 40% Sindh Urban (Karachi, Hyderabad, Sukkur municipal areas) ke hisab se taqseem hoti hain. Candidate ka permanent domicile P-1 aur PRC Form D is allocation ki buniyad bante hain.",
  },
  {
    q: "Agar gazette mein roll number na miley to representation kaise dain?",
    a: "Nateeja declare hone ke 15 roz ke andar Secretary SPSC Hyderabad ko postal ya helpdesk ke zariye scrutiny application jama karwayi ja sakti hai, jis ke sath challan fee receipt aur written admit card ki certified copy lagana lazmi hai.",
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
        name: "5-Step Official SPSC Result & Marksheet Verification Guide",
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
      <section className="w-full bg-surface-container-lowest pt-6 pb-8 shadow-sm border-b border-surface-container">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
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
              <Link href="/org/spsc" className="text-on-surface hover:text-primary transition-colors">
                SPSC (Sindh Public Service Commission)
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-outline" />
              <span className="text-primary font-bold">Results 2026</span>
            </nav>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container text-[11px] font-semibold">
              <span className="inline-block w-2 h-2 rounded-full bg-primary animate-pulse" />
              <span>Verified against Official SPSC Gazette (spsc.gov.pk)</span>
            </div>
          </div>

          <div className="text-[11px] tracking-wider uppercase text-primary font-bold mb-1.5 flex items-center gap-1.5">
            <BadgeCheck className="w-4 h-4" />
            <span>RADICALLY VERIFIED SINDH PROVINCIAL RECRUITMENT RESULTS</span>
          </div>

          <h1 className="text-[24px] md:text-[32px] font-bold text-on-surface tracking-tight mb-3 max-w-5xl leading-tight">
            SPSC CCE &amp; General Recruitment Results 2026 – Check Online by Roll No, CNIC &amp;
            Merit List
          </h1>

          <p className="text-[15px] text-on-surface-variant max-w-4xl leading-relaxed mb-6">
            Official Sindh Public Service Commission CCE (Combined Competitive Examination),
            Municipal Officers (BPS-17), Town Officers (BPS-16), Medical Officers, Secondary School
            Teachers (SST), and General Recruitment written test results, qualified candidate
            shortlists, marks sheets, and interview schedules.
          </p>

          {/* 4 Quick Stat Badges */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="bg-surface-container-low rounded-lg p-3.5 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-surface-container-highest text-primary flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[16px] font-bold text-on-surface leading-none">
                  {page.total} Live
                </div>
                <div className="text-[11px] text-on-surface-variant mt-1">Synced Gazettes</div>
              </div>
            </div>

            <div className="bg-surface-container-low rounded-lg p-3.5 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-surface-container-highest text-primary flex items-center justify-center shrink-0">
                <CreditCard className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[16px] font-bold text-on-surface leading-none">13-Digit</div>
                <div className="text-[11px] text-on-surface-variant mt-1">CNIC &amp; Seat Search</div>
              </div>
            </div>

            <div className="bg-surface-container-low rounded-lg p-3.5 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-surface-container-highest text-primary flex items-center justify-center shrink-0">
                <BarChart3 className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[16px] font-bold text-on-surface leading-none">Instant</div>
                <div className="text-[11px] text-on-surface-variant mt-1">Marksheet Portal</div>
              </div>
            </div>

            <div className="bg-surface-container-low rounded-lg p-3.5 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-tertiary-fixed text-on-tertiary-fixed flex items-center justify-center shrink-0">
                <BellRing className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[16px] font-bold text-on-surface leading-none">
                  WhatsApp / SMS
                </div>
                <div className="text-[11px] text-on-surface-variant mt-1">Free Callup Alert</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sticky Sub-Navigation Bar */}
      <nav
        aria-label="SPSC Lifecycle Navigation"
        className="sticky top-16 z-30 bg-surface/95 backdrop-blur-md shadow-sm border-b border-surface-container"
      >
        <div className="max-w-7xl mx-auto px-4 md:px-8 flex items-center gap-2 overflow-x-auto no-scrollbar py-2 text-[13px] font-semibold">
          <Link
            href="/org/spsc"
            className="px-3.5 py-2 rounded-lg text-on-surface-variant hover:text-primary whitespace-nowrap transition-colors"
          >
            Open Jobs ({page.total})
          </Link>
          <Link
            href="/org/spsc"
            className="px-3.5 py-2 rounded-lg text-on-surface-variant hover:text-primary whitespace-nowrap transition-colors"
          >
            Admission Letters / Roll Slip
          </Link>
          <span className="px-3.5 py-2 rounded-lg text-primary bg-surface-container-highest font-bold whitespace-nowrap shadow-sm">
            Written Results ({page.total})
          </span>
        </div>
      </nav>

      {/* Main Content Layout */}
      <div className="max-w-7xl w-full mx-auto px-4 md:px-8 pt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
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
          <section className="bg-tertiary-fixed/30 rounded-xl p-5 md:p-6 shadow-sm flex flex-col md:flex-row items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-tertiary-fixed text-on-tertiary-fixed flex items-center justify-center shrink-0">
              <BellRing className="w-6 h-6" />
            </div>
            <div className="flex-1 flex flex-col gap-2">
              <h2 className="text-[18px] font-bold text-on-surface">
                SPSC Test ya CCE diya hai? Interview callup ya marksheet aate hi foran alert paayein!
              </h2>
              <p className="text-[14px] text-on-surface-variant">
                Free alert set karein. Tareekh aur merit gazette aate hi direct notification bina
                kisi delay ke — zero spam guarantee.
              </p>
              <div className="pt-1">
                <AlertTriggerButton label="Free SPSC Alert Lagayein" variant="hero" />
              </div>
            </div>
          </section>

          {/* 5-Step Verification Guide */}
          <section className="bg-surface-container-lowest rounded-xl p-5 md:p-6 shadow-sm border border-surface-container">
            <div className="text-[11px] uppercase tracking-wider text-primary font-bold mb-1">
              STANDARDIZED OPERATING PROCEDURE
            </div>
            <h2 className="text-[20px] font-bold text-on-surface mb-4">
              5-Step Official SPSC Result &amp; Marksheet Verification Guide
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
              {SPSC_STEPS.map((s) => (
                <div key={s.n} className="bg-surface-container-low p-3.5 rounded-lg">
                  <div className="w-7 h-7 rounded-full bg-primary text-on-primary flex items-center justify-center font-mono text-[13px] font-bold mb-2">
                    {s.n}
                  </div>
                  <div className="text-[14px] font-bold text-on-surface mb-1">{s.title}</div>
                  <p className="text-[12px] text-on-surface-variant leading-relaxed">{s.body}</p>
                </div>
              ))}
            </div>
          </section>

          {/* SPSC CCE Merit Breakdown Formula Matrix */}
          <section className="bg-surface-container-lowest rounded-xl p-5 md:p-6 shadow-sm border border-surface-container">
            <div className="text-[11px] uppercase tracking-wider text-primary font-bold mb-1">
              EVALUATION WEIGHTAGE &amp; RATIOS
            </div>
            <h2 className="text-[20px] font-bold text-on-surface mb-4">
              SPSC CCE Merit Breakdown Formula Matrix
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13px]">
                <thead>
                  <tr className="bg-surface-container-low text-[12px] text-on-surface-variant">
                    <th className="py-2.5 px-3 rounded-l-lg">Examination Component</th>
                    <th className="py-2.5 px-3">Subjects &amp; Parameters</th>
                    <th className="py-2.5 px-3 text-right rounded-r-lg">Marks Weightage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-container">
                  <tr>
                    <td className="py-3 px-3 font-semibold text-on-surface">Written Examination</td>
                    <td className="py-3 px-3 text-on-surface-variant">
                      9 Compulsory + Optional Papers (100 Marks Each + English Essay)
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-semibold text-primary">
                      1000 Marks
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-3 font-semibold text-on-surface">
                      Medical &amp; Psychometric Test
                    </td>
                    <td className="py-3 px-3 text-on-surface-variant">
                      Physical fitness, vision benchmark, and psychological profiling
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-semibold text-on-surface">
                      Mandatory Pass
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-3 font-semibold text-on-surface">
                      Viva-Voce / Interview
                    </td>
                    <td className="py-3 px-3 text-on-surface-variant">
                      Comprehensive board assessment, domain expertise &amp; governance aptitude
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-semibold text-primary">
                      200 Marks
                    </td>
                  </tr>
                  <tr className="bg-surface-container-low font-bold">
                    <td className="py-3 px-3 text-on-surface rounded-l-lg">Total Final Aggregate</td>
                    <td className="py-3 px-3 text-on-surface-variant">
                      Combined basis for Sindh Urban (40%) / Rural (60%) allocation
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-primary rounded-r-lg">
                      1200 Marks
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* Candidate FAQs */}
          <section className="bg-surface-container-lowest rounded-xl p-5 md:p-6 shadow-sm border border-surface-container">
            <h2 className="text-[20px] font-bold text-on-surface mb-4 flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-primary" />
              <span>Candidate Questions &amp; Verification Guidance</span>
            </h2>
            <div className="flex flex-col gap-2.5">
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
                  <p className="text-[13px] text-on-surface-variant mt-2.5 leading-relaxed">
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
          <div className="bg-surface-container-lowest rounded-xl p-5 shadow-sm border border-surface-container flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-surface-container-highest text-primary flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-[17px] font-bold text-on-surface">SPSC Secretariat</h3>
                <span className="text-[12px] text-on-surface-variant">Official Liaison Desk</span>
              </div>
            </div>
            <div className="flex flex-col gap-2 text-[13px] text-on-surface-variant">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <span>
                  <strong>Head Office:</strong> Thandi Sarak, Hyderabad, Sindh
                </span>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <span>
                  <strong>Camp Office:</strong> Barrack No. 11, Sindh Secretariat 4-A, Karachi
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-primary shrink-0" />
                <span className="font-mono">(022) 9200246 • 9200694</span>
              </div>
            </div>
            <a
              href="https://spsc.gov.pk"
              rel="noopener noreferrer"
              target="_blank"
              className="w-full h-11 bg-surface-container text-primary text-[13px] font-semibold rounded-lg flex items-center justify-center gap-2 hover:bg-surface-container-high transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              <span>spsc.gov.pk Official Portal</span>
            </a>
          </div>

          <SidebarAlertBox orgLabel="SPSC" cityLabel="Sindh" />

          {/* WhatsApp Study Circle Share */}
          <div className="bg-surface-container-lowest rounded-xl p-5 shadow-sm border border-surface-container flex flex-col gap-2.5">
            <div className="text-[12px] text-on-surface-variant">Doston ke sath share karein</div>
            <h3 className="text-[17px] font-bold text-on-surface">
              SPSC Study Circle WhatsApp Alert
            </h3>
            <p className="text-[13px] text-on-surface-variant">
              Ye gazette link apne study group ya WhatsApp community mein share karein taake koi
              candidate interview call se mehroom na rahe.
            </p>
            <a
              href={whatsappUrl}
              rel="noopener noreferrer"
              target="_blank"
              className="w-full h-11 bg-[#25D366] text-white text-[13px] font-semibold rounded-lg flex items-center justify-center gap-2 hover:opacity-90 transition-opacity shadow-sm"
            >
              <Share2 className="w-4 h-4" />
              <span>Share to WhatsApp Group</span>
            </a>
          </div>

          {/* Cross-Commission Result Feeds */}
          <div className="bg-surface-container-lowest rounded-xl p-5 shadow-sm border border-surface-container flex flex-col gap-2.5">
            <div className="text-[11px] uppercase tracking-wider text-on-surface-variant font-bold">
              Cross-Commission Result Feeds
            </div>
            <div className="flex flex-col gap-1 text-[13px] font-semibold text-on-surface">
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
          <div className="bg-surface-container-low rounded-xl p-4 shadow-sm flex items-start gap-2 text-[12px] text-on-surface-variant">
            <ShieldCheck className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>Civic Integrity:</strong> LastBell stores no candidate credentials. All
              results reference authentic government gazettes published by SPSC Hyderabad.
            </p>
          </div>
        </aside>
      </div>

      {/* Mobile Sticky Bottom Alert Bar */}
      <div className="md:hidden fixed bottom-16 inset-x-0 z-30 px-4 py-2 bg-primary text-on-primary shadow-[0_-3px_12px_rgba(0,0,0,0.12)] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <BellRing className="w-5 h-5 text-tertiary-fixed shrink-0" />
          <div className="min-w-0">
            <p className="text-[12px] font-bold leading-tight truncate">SPSC &amp; CCE Alert</p>
            <p className="text-[11px] text-primary-fixed truncate">Marksheet &amp; Viva khabar</p>
          </div>
        </div>
        <AlertTriggerButton label="Alert Lagayein" variant="hero" />
      </div>
    </div>
  );
}
