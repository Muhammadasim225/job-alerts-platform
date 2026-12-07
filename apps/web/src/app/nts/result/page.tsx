import type { Metadata } from "next";
import Link from "next/link";
import {
  BarChart3,
  BadgeCheck,
  BellRing,
  ChevronDown,
  ChevronRight,
  Clock,
  CreditCard,
  Database,
  ExternalLink,
  Headset,
  Mail,
  Phone,
  Share2,
  ShieldCheck,
} from "lucide-react";
import { getListings } from "@/lib/api/client";
import { AlertTriggerButton } from "@/components/alerts/AlertTriggerButton";
import { SidebarAlertBox } from "@/components/listing/SidebarAlertBox";
import { NtsResultFeed } from "@/components/nts/NtsResultFeed";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "NTS Result 2026 – Check Online by CNIC & Merit List",
  description:
    "National Testing Service (NTS) ke official results, scorecards, answer keys aur interview merit lists 13-digit CNIC ke zariye check karein.",
  alternates: { canonical: "/nts/result" },
  openGraph: {
    title: "NTS Result 2026 – Check Online by CNIC & Merit List",
    description:
      "NTS ke tamam active projects ke results, answer keys aur merit lists check karne ka official tareeqa.",
    url: "/nts/result",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "NTS Result 2026 – Check Online by CNIC & Merit List",
    description:
      "Official NTS results, answer keys, CNIC scorecard lookup aur merit alerts.",
  },
};

const RESULT_STEPS = [
  {
    n: "1",
    title: "Open Portal",
    body: "NTS ki official website nts.org.pk open karein aur top menu mein 'Results' tab par click karein.",
  },
  {
    n: "2",
    title: "Select Project",
    body: "Apna mutalliqa department ya test project select karein (e.g. WAPDA, DRAP, NAT ya Rescue 1122).",
  },
  {
    n: "3",
    title: "CNIC (No Dash)",
    body: "Apna 13-hanso ka CNIC baghair dash (-) ke darj karein (e.g. 3520112345671).",
  },
  {
    n: "4",
    title: "Captcha Code",
    body: "Screen par diya gaya security code / captcha darj kar ke 'Search' button click karein.",
  },
  {
    n: "5",
    title: "Result Card",
    body: "Total marks, obtained marks, percentile score check karein aur official scorecard PDF download kar lein.",
  },
];

const FAQS = [
  {
    q: 'Agar result check karne par "Record Not Found" aaye to kya karein?',
    a: "Pehlay confirm karein ke CNIC baghair kisi dash (-) ya space ke enter kiya gaya hai. Aam tor par mukhtalif test centers ke results batches mein upload hotay hain. Agar 24 ghante baad bhi record show na ho to query@nts.org.pk ya 051-844-4441 par rabta karein.",
  },
  {
    q: "Passing marks kitne hote hain aur kya test pass hone par interview call lazmi aati hai?",
    a: "Aksar public sector projects mein NTS test ka qualifying criteria 50% marks hota hai. Lekin 50% marks interview ki guarantee nahi hota; shortlist department ke quota aur merit formula (Academic + NTS Score) ke mutabiq 1:3 ya 1:5 ratio par hoti hai.",
  },
  {
    q: "Provisional Answer Key aur Final Result Card mein kya farq hai?",
    a: "Test ke 24 se 48 ghanton ke andar NTS question booklet colors (White, Pink, Green, Yellow) ki Provisional Answer Key jari karta hai. Final Result scrutiny aur objections ke baad jari hota hai jis par Total Marks aur Obtained Marks darj hote hain.",
  },
  {
    q: "Agar marks mein koi ghalti ho to objection kaise jama karwayein?",
    a: "Result display hone ke 7 din ke andar NTS Query & Objection Portal par paper re-checking / objection form submit kiya ja sakta hai. Prescribed fee challan ke sath apni carbon sheet verify karwai jati hai.",
  },
];

export default async function NtsResultPage() {
  const page = await getListings({ source: "nts", sort: "newest", limit: 30 });
  const listings = page.items;
  const whatsappUrl =
    "https://api.whatsapp.com/send?text=" +
    encodeURIComponent(
      "Check verified NTS Results 2026 directly by CNIC via LastBell: https://lastbell.pk/nts/result"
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
          { "@type": "ListItem", position: 3, name: "NTS", item: "https://lastbell.pk/nts" },
          {
            "@type": "ListItem",
            position: 4,
            name: "Results & Merit Lists 2026",
            item: "https://lastbell.pk/nts/result",
          },
        ],
      },
      {
        "@type": "HowTo",
        name: "NTS Result Check Karne Ka Tareeqa",
        step: RESULT_STEPS.map((s) => ({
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
    <div className="w-full flex flex-col pb-28 md:pb-16">
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        type="application/ld+json"
      />

      {/* Top Verification Banner */}
      <section className="w-full bg-surface-container-low border-b border-outline-variant/30 py-2.5 px-4 md:px-8">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-y-2 text-[12px] font-semibold text-on-surface-variant">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 flex-wrap">
            <Link href="/" className="hover:text-primary transition-colors">
              Home
            </Link>
            <span className="text-outline">/</span>
            <Link href="/commissions" className="hover:text-primary transition-colors">
              Commissions
            </Link>
            <span className="text-outline">/</span>
            <Link href="/nts" className="hover:text-primary transition-colors">
              NTS (National Testing Service)
            </Link>
            <span className="text-outline">/</span>
            <span className="text-primary font-bold">Results &amp; Merit Lists 2026</span>
          </nav>

          <div className="inline-flex items-center gap-1.5 font-mono text-[11px] text-secondary bg-surface-container-lowest px-3 py-1 rounded-full shadow-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
            <span>Verified against Official NTS Portal (nts.org.pk)</span>
          </div>
        </div>
      </section>

      {/* Page Header & Key Metrics */}
      <header className="w-full bg-surface-container-lowest py-7 px-4 md:px-8 shadow-sm border-b border-outline-variant/20">
        <div className="max-w-7xl mx-auto flex flex-col gap-5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-3xl">
              <div className="flex items-center gap-1.5 text-secondary text-[12px] font-semibold uppercase tracking-wide mb-1">
                <ShieldCheck className="w-4 h-4 text-tertiary" />
                <span>Radically Verified Public Testing Directory</span>
              </div>
              <h1 className="text-[24px] md:text-[32px] font-bold text-primary tracking-tight leading-tight">
                NTS Result 2026 – Check Online by CNIC &amp; Merit List
              </h1>
              <p className="text-[15px] text-on-surface-variant mt-2 leading-relaxed">
                Candidates apna official scorecard, test percentile, aur provisional interview merit
                list seedha official NTS portal servers se check kar sakte hain — zero middleman
                fees aur 100% verified gazette links.
              </p>
            </div>

            <div className="flex items-center gap-3 bg-surface-container-low p-3.5 rounded-xl shrink-0 self-start md:self-auto">
              <div className="w-11 h-11 rounded-lg bg-primary-container text-on-primary flex items-center justify-center">
                <BadgeCheck className="w-6 h-6" />
              </div>
              <div>
                <div className="text-[15px] font-bold text-on-surface">National Testing Service</div>
                <div className="text-[12px] font-semibold text-secondary">
                  Official Result &amp; Merit Lookup
                </div>
              </div>
            </div>
          </div>

          {/* Quick Metric Highlights Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-1">
            <div className="p-3.5 rounded-lg bg-surface-container-low flex items-center gap-3">
              <Database className="w-7 h-7 text-primary shrink-0" />
              <div>
                <div className="text-[16px] font-bold text-primary">{page.total} Synced</div>
                <div className="text-[12px] text-on-surface-variant">NTS Projects Live</div>
              </div>
            </div>
            <div className="p-3.5 rounded-lg bg-surface-container-low flex items-center gap-3">
              <CreditCard className="w-7 h-7 text-primary shrink-0" />
              <div>
                <div className="text-[16px] font-bold text-primary">13-Digit CNIC</div>
                <div className="text-[12px] text-on-surface-variant">Search Method (No Dash)</div>
              </div>
            </div>
            <div className="p-3.5 rounded-lg bg-surface-container-low flex items-center gap-3">
              <Clock className="w-7 h-7 text-primary shrink-0" />
              <div>
                <div className="text-[16px] font-bold text-primary">48 Hours</div>
                <div className="text-[12px] text-on-surface-variant">Post-Test Answer Keys</div>
              </div>
            </div>
            <div className="p-3.5 rounded-lg bg-amber-50 flex items-center gap-3">
              <BellRing className="w-7 h-7 text-tertiary shrink-0" />
              <div>
                <div className="text-[15px] font-bold text-tertiary">Free Alert Lagayein</div>
                <div className="text-[12px] text-tertiary">Jab merit list display ho</div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Body 2-Column Desktop Grid */}
      <div className="max-w-7xl mx-auto w-full px-4 md:px-8 pt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-6 min-w-0">
          <NtsResultFeed listings={listings} />

          {/* Hand-Bell Lifecycle Transition Alert Card */}
          <section className="bg-amber-50 rounded-2xl p-5 md:p-6 shadow-sm flex flex-col md:flex-row items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-tertiary-container/20 text-tertiary flex items-center justify-center shrink-0">
              <BellRing className="w-6 h-6" />
            </div>
            <div className="flex-1 flex flex-col gap-2">
              <h2 className="text-[18px] font-bold text-tertiary">
                Test de diya? Agli stage (Merit list ya interview schedule) ka alert lagayein!
              </h2>
              <p className="text-[14px] text-on-tertiary-fixed-variant leading-relaxed">
                Free alert set karein. Jab provisional merit list ya interview call letters jari hon
                to hum sab se pehle aap ko ba-khabar kar denge — zero spam guarantee.
              </p>
              <div className="pt-1">
                <AlertTriggerButton label="Free Merit Alert Lagayein" variant="hero" />
              </div>
            </div>
          </section>

          {/* NTS Result Check Karne Ka Tareeqa (5 Step Visual Workflow) */}
          <section className="bg-surface-container-lowest p-5 md:p-6 rounded-xl shadow-sm border border-outline-variant/20 flex flex-col gap-4">
            <div>
              <div className="text-[11px] font-bold text-secondary uppercase tracking-wider">
                User Guidance &amp; SOP
              </div>
              <h2 className="text-[19px] font-bold text-primary mt-1">
                NTS Result Check Karne Ka Tareeqa (Official Portal Step-by-Step)
              </h2>
              <p className="text-[13px] text-on-surface-variant mt-1">
                Fake result forms se bachein. NTS result sirf nts.org.pk ke verified server se check
                kiya jata hai:
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
              {RESULT_STEPS.map((s) => (
                <div key={s.n} className="p-3.5 rounded-lg bg-surface-container-low flex flex-col gap-1.5">
                  <span className="w-7 h-7 rounded-full bg-primary-container text-on-primary text-[13px] font-bold flex items-center justify-center">
                    {s.n}
                  </span>
                  <div className="text-[14px] font-bold text-primary mt-1">{s.title}</div>
                  <p className="text-[12px] text-on-surface-variant leading-relaxed">{s.body}</p>
                </div>
              ))}
            </div>
          </section>

          {/* FAQs Section */}
          <section className="bg-surface-container-lowest p-5 md:p-6 rounded-xl shadow-sm border border-outline-variant/20 flex flex-col gap-4">
            <div>
              <div className="text-[11px] font-bold text-secondary uppercase tracking-wider">
                Candidate Clarity &amp; Common Queries
              </div>
              <h2 className="text-[18px] font-bold text-primary mt-1">
                Frequently Asked Questions (NTS Result Queries)
              </h2>
            </div>
            <div className="flex flex-col gap-2.5">
              {FAQS.map((faq, idx) => (
                <details
                  key={faq.q}
                  open={idx === 0}
                  className="group p-3.5 rounded-lg bg-surface-container-low"
                >
                  <summary className="flex items-center justify-between text-[14px] font-semibold text-on-surface cursor-pointer list-none gap-2">
                    <span>{faq.q}</span>
                    <ChevronDown className="w-4 h-4 text-on-surface-variant shrink-0 group-open:rotate-180 transition-transform" />
                  </summary>
                  <p className="pt-2.5 text-[13px] text-on-surface-variant leading-relaxed">
                    {faq.a}
                  </p>
                </details>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column (4 cols Sticky Aside) */}
        <aside className="lg:col-span-4 flex flex-col gap-4 lg:sticky lg:top-20">
          {/* Official NTS Helpdesk */}
          <div className="bg-surface-container-lowest p-5 rounded-xl shadow-sm border border-outline-variant/20 flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Headset className="w-5 h-5 text-primary" />
              <h2 className="text-[17px] font-bold text-primary">Official NTS Helpdesk</h2>
            </div>
            <p className="text-[13px] text-on-surface-variant">
              Portal login, CNIC spelling correction, ya scorecard discrepancies ke liye:
            </p>
            <div className="flex flex-col gap-2 font-mono text-[13px]">
              <div className="flex items-center justify-between py-1.5 border-b border-surface-container">
                <span className="text-on-surface-variant font-sans text-[12px]">UAN Helpline:</span>
                <a href="tel:0518444441" className="text-primary font-bold hover:underline flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5" />
                  051-844-4441
                </a>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-surface-container">
                <span className="text-on-surface-variant font-sans text-[12px]">Official Email:</span>
                <a href="mailto:query@nts.org.pk" className="text-primary hover:underline flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5" />
                  query@nts.org.pk
                </a>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span className="text-on-surface-variant font-sans text-[12px]">Web Portal:</span>
                <a
                  href="https://www.nts.org.pk/new/results.php"
                  rel="noopener noreferrer"
                  target="_blank"
                  className="text-primary hover:underline inline-flex items-center gap-1"
                >
                  <span>nts.org.pk/results</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>

          <SidebarAlertBox orgLabel="NTS" cityLabel="Pakistan" />

          {/* WhatsApp Share */}
          <div className="bg-emerald-50 p-5 rounded-xl shadow-sm flex flex-col gap-2.5">
            <div className="flex items-center gap-2 text-emerald-800 font-bold text-[16px]">
              <Share2 className="w-4 h-4" />
              <span>WhatsApp Share</span>
            </div>
            <p className="text-[13px] text-emerald-950">
              Doston aur study groups ke sath verified NTS results direct link share karein.
            </p>
            <a
              href={whatsappUrl}
              rel="noopener noreferrer"
              target="_blank"
              className="h-11 px-4 rounded-lg bg-emerald-700 text-white text-[13px] font-semibold flex items-center justify-center gap-2 hover:bg-emerald-800 transition-colors"
            >
              <span>Share via WhatsApp</span>
            </a>
          </div>

          {/* Other Testing Bodies */}
          <div className="bg-surface-container-lowest p-5 rounded-xl shadow-sm border border-outline-variant/20 flex flex-col gap-2">
            <h3 className="text-[16px] font-bold text-primary">Other Testing Bodies</h3>
            <div className="flex flex-col gap-1 text-[13px]">
              <Link
                href="/nts/roll-number-slip"
                className="p-2 rounded-lg hover:bg-surface-container-low flex items-center justify-between text-on-surface"
              >
                <span>NTS Roll Number Slip Hub 2026</span>
                <ChevronRight className="w-4 h-4 text-outline" />
              </Link>
              <Link
                href="/ppsc/result"
                className="p-2 rounded-lg hover:bg-surface-container-low flex items-center justify-between text-on-surface"
              >
                <span>PPSC Written Test Results 2026</span>
                <ChevronRight className="w-4 h-4 text-outline" />
              </Link>
              <Link
                href="/fpsc/result"
                className="p-2 rounded-lg hover:bg-surface-container-low flex items-center justify-between text-on-surface"
              >
                <span>FPSC CSS &amp; General Recruitment</span>
                <ChevronRight className="w-4 h-4 text-outline" />
              </Link>
              <Link
                href="/spsc/result"
                className="p-2 rounded-lg hover:bg-surface-container-low flex items-center justify-between text-on-surface"
              >
                <span>SPSC Combined Competitive Exam</span>
                <ChevronRight className="w-4 h-4 text-outline" />
              </Link>
            </div>
          </div>

          {/* Merit Formula Breakdown */}
          <div className="bg-surface-container-lowest p-5 rounded-xl shadow-sm border border-outline-variant/20 flex flex-col gap-2.5">
            <div className="flex items-center gap-2 text-primary font-bold text-[16px]">
              <BarChart3 className="w-5 h-5" />
              <span>Merit Formula Breakdown</span>
            </div>
            <p className="text-[12px] text-on-surface-variant">
              Pakistan public sector recruitments mein aggregate calculation ka standard formula:
            </p>
            <div className="bg-surface-container-low p-3 rounded-lg flex flex-col gap-1.5 font-mono text-[12px] text-on-surface">
              <div className="flex justify-between">
                <span>Matriculation:</span>
                <span className="text-primary font-semibold">10% Weightage</span>
              </div>
              <div className="flex justify-between">
                <span>Intermediate / FSc:</span>
                <span className="text-primary font-semibold">15% Weightage</span>
              </div>
              <div className="flex justify-between">
                <span>Bachelor / Master:</span>
                <span className="text-primary font-semibold">25% Weightage</span>
              </div>
              <div className="flex justify-between pt-1.5 border-t border-surface-container">
                <span>NTS Screening Score:</span>
                <span className="text-primary font-bold">50% Weightage</span>
              </div>
            </div>
            <p className="text-[11px] text-outline">
              *Final ratio may vary per department gazette rules.
            </p>
          </div>
        </aside>
      </div>

      {/* Mobile Sticky Bottom Alert Bar */}
      <div className="md:hidden fixed bottom-16 inset-x-0 z-30 bg-surface-container-lowest/95 backdrop-blur-md px-4 py-2.5 shadow-[0_-3px_12px_rgba(0,0,0,0.08)] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-8 h-8 rounded-full bg-amber-500/20 text-amber-700 flex items-center justify-center shrink-0">
            <BellRing className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <p className="text-[13px] font-bold text-on-surface truncate">NTS Merit List Alert</p>
            <p className="text-[11px] text-on-surface-variant truncate">Foran WhatsApp khabar</p>
          </div>
        </div>
        <AlertTriggerButton label="Alert Lagayein" variant="hero" />
      </div>
    </div>
  );
}
