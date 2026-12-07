import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  BellRing,
  Building2,
  Calculator,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  FileText,
  Home,
  MapPin,
  Phone,
  Share2,
  ShieldCheck,
  Users,
} from "lucide-react";
import { getListings } from "@/lib/api/client";
import { AlertTriggerButton } from "@/components/alerts/AlertTriggerButton";
import { CommissionResultFeed } from "@/components/commission/CommissionResultFeed";
import { SidebarAlertBox } from "@/components/listing/SidebarAlertBox";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "FPSC CSS & General Recruitment Results 2026 – Check Online by Roll No, CNIC & Merit List",
  description:
    "Federal Public Service Commission (FPSC) written examination results, CSS MPT & written qualifiers, General Recruitment shortlists, Detailed Marks Certificates (DMC) aur viva-voce recommendations.",
  alternates: { canonical: "/fpsc/result" },
  openGraph: {
    title: "FPSC CSS & General Recruitment Results 2026 – Check Online by Roll No, CNIC & Merit List",
    description:
      "FPSC written examination results, CSS MPT & written qualifiers, Single DMC by CNIC aur viva-voce schedules LastBell par.",
    url: "/fpsc/result",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "FPSC CSS & General Recruitment Results 2026 – Check Online by Roll No, CNIC & Merit List",
    description:
      "Official FPSC CSS & General Recruitment results, Single DMC lookup guide aur free interview alerts.",
  },
};

const FPSC_STEPS = [
  {
    n: "1",
    title: "Open FPSC Official Results Portal",
    body: "FPSC ki official web portal fpsc.gov.pk/results visit karein.",
  },
  {
    n: "2",
    title: "Choose Stream: CSS ya General Recruitment (GR)",
    body: "Agar aap ne CSS ka imtihan diya hai to 'CSS Examination' par click karein, warna 'General Recruitment (Phase Testing)' select karein.",
  },
  {
    n: "3",
    title: "Enter 13-Digit CNIC without dashes",
    body: "Apna CNIC number baghair dashes ke darj karein (maslan: 6110112345671) aur drop-down se apna Case Number choose karein.",
  },
  {
    n: "4",
    title: "Detailed Marks Certificate (DMC) Token Access",
    body: "System aap ka Paper-by-Paper marks breakdown screen par load kar dega, jisme screening marks, negative marking aur descriptive scores shamil hote hain.",
  },
  {
    n: "5",
    title: "Download & Print Official PDF",
    body: "Future scrutiny aur interview call letter ke sath attach karne ke liye verified PDF print mehfooz kar lein.",
  },
];

const FAQS = [
  {
    q: "FPSC DMC (Marks Sheet) kab release karta hai?",
    a: "General Recruitment mein jo candidates qualify nahi kar pate unki Detailed Marks Certificate (DMC) result ke foran baad portal par open kar di jati hai. Shortlisted/qualified candidates ki marks sheet final recommendations ke baad release hoti hai taake interview board unbiased rahe.",
  },
  {
    q: "General Recruitment mein 1:5 interview ratio ka kya matlab hai?",
    a: "FPSC ke quota qawaneen ke tehat har 1 seat ke muqable mein merit ke top 5 candidates ko interview / viva-voce ke liye call kiya jata hai. Agar kisi post ki 10 asamiyaan hon to 50 ummeedwar interview stage tak phonchte hain.",
  },
  {
    q: "CSS written qualify karne ke baad viva voce schedule kab aata hai?",
    a: "Written result declare hone ke lagbhag 3 se 4 hafton ke andar FPSC phase-wise schedule jari karta hai. Phir Psychological assessment aur viva boards Islamabad, Lahore, Karachi, Peshawar aur Quetta centers par mun'aqid hote hain.",
  },
  {
    q: "Agar marks mein ghalti ka shak ho to paper recounting ka tareeqa kya hai?",
    a: "Result announce hone ke 30 din ke andar candidate FPSC rechecking fee (Rs. 500 per paper via National Bank of Pakistan challan under Head C02101) jama karwa kar formal darkhwast bhej sakta hai.",
  },
];

export default async function FpscResultPage() {
  const page = await getListings({ source: "fpsc", sort: "newest", limit: 30 });
  const listings = page.items;
  const whatsappUrl =
    "https://api.whatsapp.com/send?text=" +
    encodeURIComponent(
      "Check FPSC CSS & General Recruitment Results 2026, Single DMC & Merit Lists: https://lastbell.pk/fpsc/result"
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
          { "@type": "ListItem", position: 3, name: "FPSC", item: "https://lastbell.pk/fpsc" },
          {
            "@type": "ListItem",
            position: 4,
            name: "Results 2026",
            item: "https://lastbell.pk/fpsc/result",
          },
        ],
      },
      {
        "@type": "HowTo",
        name: "Official FPSC Result & Single DMC Check Karne Ka Tareeqa",
        step: FPSC_STEPS.map((s) => ({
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

      {/* Top Context Header */}
      <section className="w-full bg-surface-container-low py-7 border-b border-surface-container">
        <div className="max-w-[1140px] mx-auto px-4 md:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-[12px] font-semibold text-on-surface-variant mb-4 overflow-x-auto whitespace-nowrap py-1"
          >
            <Link href="/" className="hover:text-primary transition-colors flex items-center gap-1">
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </Link>
            <span className="text-outline">/</span>
            <Link href="/commissions" className="hover:text-primary transition-colors">
              Commissions
            </Link>
            <span className="text-outline">/</span>
            <Link href="/fpsc" className="hover:text-primary transition-colors">
              FPSC (Federal)
            </Link>
            <span className="text-outline">/</span>
            <span className="text-primary font-bold">Results 2026</span>
          </nav>

          <div className="flex flex-wrap items-center gap-2 mb-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-lowest font-mono text-[11px] text-primary shadow-sm">
              <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
              <span>Cross-verified: fpsc.gov.pk</span>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-container text-on-primary text-[11px] font-semibold">
              <BadgeCheck className="w-3.5 h-3.5" />
              <span>RADICALLY VERIFIED FEDERAL CIVIL RECRUITMENT RESULTS</span>
            </div>
          </div>

          <div className="max-w-4xl">
            <h1 className="text-[24px] md:text-[32px] font-bold text-on-surface tracking-tight leading-tight">
              FPSC CSS &amp; General Recruitment Results 2026 – Check Online by Roll No, CNIC &amp;
              Merit List
            </h1>
            <p className="text-[15px] text-on-surface-variant mt-2 leading-relaxed">
              Official Federal Public Service Commission written examination results, CSS MPT &amp;
              written qualifiers, General Recruitment phase shortlists, Detailed Marks Certificates
              (DMC), aur viva-voce recommendations. Direct official gazette PDFs bina kisi agent ya
              middleman fee ke.
            </p>
          </div>

          {/* 4 Instant Statistic Badges */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-6">
            <div className="bg-surface-container-lowest p-3.5 rounded-xl shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-surface-container flex items-center justify-center shrink-0 text-primary">
                <FileText className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-[16px] text-primary font-bold">{page.total} Live</div>
                <div className="text-[11px] text-on-surface-variant truncate">Federal Gazettes</div>
              </div>
            </div>

            <div className="bg-surface-container-lowest p-3.5 rounded-xl shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-surface-container flex items-center justify-center shrink-0 text-primary">
                <BadgeCheck className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-[16px] text-primary font-bold">CSS 2026</div>
                <div className="text-[11px] text-on-surface-variant truncate">
                  Written &amp; MPT Gazettes
                </div>
              </div>
            </div>

            <div className="bg-surface-container-lowest p-3.5 rounded-xl shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-surface-container flex items-center justify-center shrink-0 text-primary">
                <Users className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-[16px] text-primary font-bold">General Rect</div>
                <div className="text-[11px] text-on-surface-variant truncate">
                  Phase-I to IV Shortlists
                </div>
              </div>
            </div>

            <div className="bg-surface-container-lowest p-3.5 rounded-xl shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-tertiary-fixed flex items-center justify-center shrink-0 text-on-tertiary-fixed">
                <BellRing className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-[16px] text-tertiary font-bold">Free Alerts</div>
                <div className="text-[11px] text-on-surface-variant truncate">
                  Interview Call-up &amp; DMC
                </div>
              </div>
            </div>
          </div>

          {/* Commission Lifecycle Tabs */}
          <div className="mt-6 pt-2 overflow-x-auto flex items-center gap-2 no-scrollbar text-[13px] font-semibold">
            <Link
              href="/fpsc"
              className="px-4 py-2 text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high rounded-lg transition-colors whitespace-nowrap"
            >
              Open Jobs ({page.total})
            </Link>
            <Link
              href="/fpsc"
              className="px-4 py-2 text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high rounded-lg transition-colors whitespace-nowrap"
            >
              Admission Certificates / Roll Slip
            </Link>
            <span className="px-4 py-2 bg-primary text-on-primary rounded-lg whitespace-nowrap shadow-sm inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" />
              <span>Written Results ({page.total})</span>
            </span>
          </div>
        </div>
      </section>

      {/* Main Content Grid */}
      <div className="max-w-[1140px] w-full mx-auto px-4 md:px-8 pt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Stream (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-6 min-w-0">
          <CommissionResultFeed
            listings={listings}
            commissionShort="FPSC"
            portalUrl="https://www.fpsc.gov.pk"
            portalCtaLabel="Check Result / DMC on FPSC"
            searchPlaceholder="Search by Case No (e.g. F.4-120), Post, Ministry, or CSS..."
          />

          {/* Retention Alert Trigger Hook */}
          <section className="bg-amber-50 rounded-xl p-5 md:p-6 shadow-sm flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
              <BellRing className="w-6 h-6" />
            </div>
            <div className="flex-1 flex flex-col gap-2">
              <h2 className="text-[18px] text-amber-950 font-bold">
                FPSC Test ya CSS diya hai? Interview callup ya DMC aate hi foran alert paayein!
              </h2>
              <p className="text-[14px] text-amber-900/90">
                Free alert set karein. Tareekh aur merit gazette aate hi direct notification milega
                baghair kisi fee ke — zero spam guarantee.
              </p>
              <div className="pt-1">
                <AlertTriggerButton label="Free FPSC Alert Lagayein" variant="hero" />
              </div>
            </div>
          </section>

          {/* 5-Step Procedure */}
          <section className="bg-surface-container-lowest rounded-xl p-5 md:p-6 shadow-sm border border-surface-container flex flex-col gap-4">
            <div>
              <span className="text-[11px] text-primary uppercase font-bold tracking-wider">
                Aasan Rehnumai
              </span>
              <h2 className="text-[20px] text-on-surface font-bold mt-1">
                Official FPSC Result &amp; Single DMC Check Karne Ka Tareeqa
              </h2>
            </div>
            <div className="flex flex-col gap-3.5">
              {FPSC_STEPS.map((s) => (
                <div key={s.n} className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary text-on-primary font-mono font-bold flex items-center justify-center shrink-0 text-[13px]">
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

          {/* Candidate FAQs Accordion */}
          <section className="bg-surface-container-lowest rounded-xl p-5 md:p-6 shadow-sm border border-surface-container flex flex-col gap-4">
            <h2 className="text-[20px] text-on-surface font-bold">
              Candidate FAQs (FPSC Specific Queries)
            </h2>
            <div className="flex flex-col gap-2.5">
              {FAQS.map((faq, idx) => (
                <details
                  key={faq.q}
                  open={idx === 0}
                  className="group bg-surface-container-low rounded-lg p-4 cursor-pointer"
                >
                  <summary className="flex items-center justify-between text-[14px] text-on-surface font-semibold list-none gap-2">
                    <span>{faq.q}</span>
                    <ChevronDown className="w-4 h-4 text-outline shrink-0 group-open:rotate-180 transition-transform" />
                  </summary>
                  <p className="mt-2.5 text-[13px] text-on-surface-variant leading-relaxed">
                    {faq.a}
                  </p>
                </details>
              ))}
            </div>
          </section>
        </div>

        {/* Right Sticky Sidebar (4 cols) */}
        <aside className="lg:col-span-4 flex flex-col gap-4 lg:sticky lg:top-20">
          {/* Official FPSC Helpdesk */}
          <div className="bg-surface-container-lowest rounded-xl p-5 shadow-sm border border-surface-container flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-primary" />
              <h3 className="text-[17px] text-on-surface font-bold">Official FPSC Helpdesk</h3>
            </div>
            <p className="text-[13px] text-on-surface-variant">
              Kisi bhi technical issue ya roll slip correction ke liye official facilitation centre
              se rabta karein:
            </p>
            <div className="flex flex-col gap-2 text-[13px]">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-outline shrink-0 mt-0.5" />
                <span className="text-on-surface">
                  FPSC Head Office, Aga Khan Road, F-5/1, Islamabad
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-outline shrink-0" />
                <a href="tel:051111000248" className="font-mono text-primary font-bold hover:underline">
                  UAN: 051-111-000-248
                </a>
              </div>
              <div className="flex items-center gap-2">
                <ExternalLink className="w-4 h-4 text-outline shrink-0" />
                <a
                  href="https://www.fpsc.gov.pk"
                  rel="noopener noreferrer"
                  target="_blank"
                  className="text-primary hover:underline font-mono"
                >
                  https://fpsc.gov.pk
                </a>
              </div>
            </div>
          </div>

          <SidebarAlertBox orgLabel="FPSC" cityLabel="Islamabad" />

          {/* Study Circle Sharing */}
          <div className="bg-emerald-50 rounded-xl p-5 shadow-sm flex flex-col gap-2.5">
            <div className="flex items-center gap-2 text-emerald-900 font-bold text-[16px]">
              <Share2 className="w-4 h-4" />
              <span>Study Circle Sharing</span>
            </div>
            <p className="text-[13px] text-emerald-800/90">
              Doston aur aspirant groups ke sath verified FPSC results aur merit gazette direct
              share karein.
            </p>
            <a
              href={whatsappUrl}
              rel="noopener noreferrer"
              target="_blank"
              className="w-full h-11 bg-emerald-700 hover:bg-emerald-800 text-white text-[13px] font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
              <span>Share on WhatsApp</span>
            </a>
          </div>

          {/* CSS Merit Formula */}
          <div className="bg-surface-container-lowest rounded-xl p-5 shadow-sm border border-surface-container flex flex-col gap-2.5">
            <div className="flex items-center gap-2 text-on-surface font-bold text-[16px]">
              <Calculator className="w-5 h-5 text-primary" />
              <span>CSS Merit Formula</span>
            </div>
            <div className="flex flex-col gap-1.5 text-[13px]">
              <div className="flex justify-between items-center py-1">
                <span className="text-on-surface-variant">Written Exam (12 Papers)</span>
                <span className="font-mono font-bold text-on-surface">1200 Marks</span>
              </div>
              <div className="flex justify-between items-center py-1">
                <span className="text-on-surface-variant">Medical &amp; Psych Eval</span>
                <span className="text-[12px] font-semibold text-emerald-700">Mandatory Pass</span>
              </div>
              <div className="flex justify-between items-center py-1">
                <span className="text-on-surface-variant">Viva-Voce / Interview</span>
                <span className="font-mono font-bold text-on-surface">300 Marks</span>
              </div>
              <div className="pt-2 border-t border-surface-container flex justify-between items-center">
                <span className="font-bold text-primary">Total Final Aggregate</span>
                <span className="font-mono text-[16px] font-bold text-primary">1500 Marks</span>
              </div>
            </div>
          </div>

          {/* Other Provincial Commission Results */}
          <div className="bg-surface-container-lowest rounded-xl p-5 shadow-sm border border-surface-container flex flex-col gap-2">
            <h3 className="text-[12px] text-primary font-bold uppercase tracking-wider">
              Other Provincial Commission Results
            </h3>
            <div className="flex flex-col gap-1 text-[13px]">
              <Link
                href="/ppsc/result"
                className="flex items-center justify-between text-on-surface-variant hover:text-primary py-1.5 transition-colors"
              >
                <span>PPSC (Punjab) Written Results 2026</span>
                <ArrowRight className="w-4 h-4 text-outline" />
              </Link>
              <Link
                href="/nts/result"
                className="flex items-center justify-between text-on-surface-variant hover:text-primary py-1.5 transition-colors"
              >
                <span>NTS Results 2026 (Check by CNIC)</span>
                <ArrowRight className="w-4 h-4 text-outline" />
              </Link>
              <Link
                href="/spsc/result"
                className="flex items-center justify-between text-on-surface-variant hover:text-primary py-1.5 transition-colors"
              >
                <span>SPSC Combined Competitive Exam (CCE)</span>
                <ArrowRight className="w-4 h-4 text-outline" />
              </Link>
              <Link
                href="/kppsc/result"
                className="flex items-center justify-between text-on-surface-variant hover:text-primary py-1.5 transition-colors"
              >
                <span>KPPSC Provincial Merit Gazettes</span>
                <ChevronRight className="w-4 h-4 text-outline" />
              </Link>
            </div>
          </div>

          {/* Civic Neutrality */}
          <div className="bg-surface-container-high rounded-xl p-4 text-on-surface-variant text-[12px] flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <span>
              LastBell is an independent civic utility. We never store CNIC digits or candidate
              passwords.
            </span>
          </div>
        </aside>
      </div>

      {/* Mobile Sticky Bottom Alert Bar */}
      <div className="md:hidden fixed bottom-16 inset-x-0 z-30 px-4 py-2 bg-primary text-on-primary shadow-[0_-3px_12px_rgba(0,0,0,0.12)] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <BellRing className="w-5 h-5 text-tertiary-fixed shrink-0" />
          <div className="min-w-0">
            <p className="text-[12px] font-bold leading-tight truncate">FPSC &amp; CSS Alert</p>
            <p className="text-[11px] text-primary-fixed truncate">DMC &amp; Viva callup khabar</p>
          </div>
        </div>
        <AlertTriggerButton label="Alert Lagayein" variant="hero" />
      </div>
    </div>
  );
}
