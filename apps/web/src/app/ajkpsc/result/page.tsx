import type { Metadata } from "next";
import Link from "next/link";
import {
  BadgeCheck,
  BellRing,
  Building2,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  FileText,
  Fingerprint,
  HelpCircle,
  Home,
  Map,
  MapPin,
  Phone,
  Share2,
  ShieldCheck,
  Table2,
} from "lucide-react";
import { getListings } from "@/lib/api/client";
import { AlertTriggerButton } from "@/components/alerts/AlertTriggerButton";
import { RegionalResultFeed } from "@/components/commission/RegionalResultFeed";
import { SidebarAlertBox } from "@/components/listing/SidebarAlertBox";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "AJKPSC & GBPSC Results 2026 – Check Online by Roll No, CNIC & Merit List",
  description:
    "Azad Jammu & Kashmir (AJKPSC) aur Gilgit-Baltistan Public Service Commission (GBPSC) CCE, Assistant Commissioner, Section Officer, Tehsildar, SST aur Medical Officer written test results, DMC aur merit lists.",
  alternates: { canonical: "/ajkpsc/result" },
  openGraph: {
    title: "AJKPSC & GBPSC Results 2026 – Check Online by Roll No, CNIC & Merit List",
    description:
      "AJKPSC & GBPSC CCE 2026 written test results, DMC lookup aur District/Refugee quota merit lists LastBell par.",
    url: "/ajkpsc/result",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "AJKPSC & GBPSC Results 2026 – Check Online by Roll No, CNIC & Merit List",
    description:
      "Official AJKPSC & GBPSC results, CCE comparison matrix aur free WhatsApp callup alerts.",
  },
};

const REGIONAL_STEPS = [
  {
    n: "1",
    title: "Official Regional Domain par jayein",
    body: "Azad Kashmir ke liye ajkpsc.gov.pk aur Gilgit-Baltistan ke liye fpsc.gov.pk/gbpsc open karein.",
  },
  {
    n: "2",
    title: "Results / Gazettes Section",
    body: 'Homepage ke primary menu se "Written Results / Merit Lists" select karein aur advertisement number verify karein.',
  },
  {
    n: "3",
    title: "Enter 13-Digit CNIC without dashes",
    body: "DMC portal par apna CNIC darj karein (e.g. 82203XXXXXXXX ya 71501XXXXXXXX).",
  },
  {
    n: "4",
    title: "Check District/Division Quota Cutoff",
    body: "Regional quotas (Muzaffarabad, Mirpur, Poonch ya Gilgit, Skardu, Diamer) ke mutabiq passing benchmark check karein.",
  },
  {
    n: "5",
    title: "Download Signed Gazette PDF",
    body: "AJKPSC Secretary ya GBPSC Controller ke signed PDF ko viva verification ke liye save karein.",
  },
];

const FAQS = [
  {
    q: "AJKPSC me District Quota aur Refugee Quota kaise determine hota hai?",
    a: "AJKPSC allocations State Subject Rules 1927 aur Azad Kashmir Civil Services Rules ke tahet hoti hain. Seats district population ratio (Poonch, Mirpur, Muzaffarabad, etc.) aur Jammu & Kashmir Refugees settled in Pakistan (1947 aur 1989 quotas) me divided hoti hain.",
  },
  {
    q: "GBPSC Combined Competitive Exam ka screening cutoff kya rehta hai?",
    a: "Preliminary screening test (MCQs based) me qualifying threshold aam tor par 50% hota hai, jabke descriptive written stage ke liye 1:10 ya 1:5 ratio ke hisab se top merit candidates qualify karte hain. Compulsory papers me 40% aur optionals me 33% lazmi hai.",
  },
  {
    q: "Written result ke kitne din baad Detailed Marks Certificate (DMC) milta hai?",
    a: "AJKPSC aur GBPSC ki janib se non-qualified candidates ki Detailed Marks Sheet (DMC) final viva recommendations ke baad ya notification ke 15 roz ke andar official portal par online CNIC verification se release kar di jati hai.",
  },
  {
    q: "Re-counting ya paper re-checking ki official fee aur tariqa-kar kya hai?",
    a: "Result ke elaan ke 15 roz ke andar candidate official challan form (NBP ya State Bank of AJK/GB) ke zariye per-paper re-counting fee jama karwa kar application secretary office ko submit kar sakta hai. Sirf totaling check hoti hai.",
  },
];

export default async function AjkpscGbpscResultPage() {
  const [ajkPage, gbPage] = await Promise.all([
    getListings({ source: "ajkpsc", sort: "newest", limit: 20 }),
    getListings({ source: "gbpsc", sort: "newest", limit: 20 }),
  ]);
  const totalCount = ajkPage.total + gbPage.total;
  const whatsappUrl =
    "https://api.whatsapp.com/send?text=" +
    encodeURIComponent(
      "Check AJKPSC & GBPSC Regional Public Service Commissions Results 2026 on LastBell Pakistan: https://lastbell.pk/ajkpsc/result"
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
            name: "AJKPSC & GBPSC Results 2026",
            item: "https://lastbell.pk/ajkpsc/result",
          },
        ],
      },
      {
        "@type": "HowTo",
        name: "5-Step Official AJKPSC & GBPSC Verification Guide",
        step: REGIONAL_STEPS.map((s) => ({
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

      {/* Top Breadcrumb & Verification Strip */}
      <div className="w-full bg-surface-container-low/60 border-b border-outline-variant/30 py-2.5">
        <div className="max-w-7xl mx-auto px-4 md:px-8 flex flex-wrap items-center justify-between gap-2 text-[12px] font-semibold">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-on-surface-variant overflow-x-auto whitespace-nowrap"
          >
            <Link href="/" className="hover:text-primary transition-colors flex items-center gap-1">
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </Link>
            <span>›</span>
            <Link href="/commissions" className="hover:text-primary transition-colors">
              Commissions
            </Link>
            <span>›</span>
            <span className="text-primary font-bold">AJKPSC &amp; GBPSC Results 2026</span>
          </nav>

          <div className="inline-flex items-center gap-1.5 bg-surface-container-lowest px-3 py-1 rounded-full text-secondary border border-outline-variant/40 shadow-sm font-mono text-[11px]">
            <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
            <span>Verified via AJKPSC (ajkpsc.gov.pk) &amp; GBPSC (fpsc.gov.pk/gbpsc)</span>
          </div>
        </div>
      </div>

      {/* Hero Header */}
      <header className="w-full bg-surface border-b border-outline-variant/20 pt-6 pb-8">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="max-w-4xl">
            <div className="inline-flex items-center gap-1.5 bg-primary/10 text-primary px-3 py-1 rounded-full text-[11px] font-bold mb-2.5 tracking-wide uppercase">
              <BadgeCheck className="w-4 h-4" />
              <span>
                RADICALLY VERIFIED REGIONAL PUBLIC SERVICE COMMISSIONS (AJK &amp; GILGIT-BALTISTAN)
              </span>
            </div>
            <h1 className="text-[24px] md:text-[32px] font-bold text-on-surface tracking-tight mb-3 leading-tight">
              AJKPSC &amp; GBPSC Results 2026 – Check Online by Roll No, CNIC &amp; Merit List
            </h1>
            <p className="text-[15px] text-on-surface-variant leading-relaxed mb-6">
              Official Azad Jammu &amp; Kashmir Public Service Commission (AJKPSC Combined
              Competitive Exam / Assistant Commissioner / Section Officer / Tehsildar / SST) aur
              Gilgit-Baltistan Public Service Commission (GB-CCE / Police / Health / Education)
              written test results, viva call lists, marks sheets (DMC), and final gazettes.
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant/40 shadow-sm flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5 text-primary" />
              </div>
              <div>
                <div className="text-[17px] text-primary font-bold">{totalCount} Live</div>
                <p className="text-[11px] text-on-surface-variant mt-0.5">
                  Recent AJK &amp; GB Gazettes
                </p>
              </div>
            </div>

            <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant/40 shadow-sm flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-secondary/10 flex items-center justify-center shrink-0">
                <Fingerprint className="w-5 h-5 text-secondary" />
              </div>
              <div>
                <div className="text-[17px] text-on-surface font-bold">13-Digit</div>
                <p className="text-[11px] text-on-surface-variant mt-0.5">
                  CNIC &amp; Roll Number Search
                </p>
              </div>
            </div>

            <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant/40 shadow-sm flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary-container/15 flex items-center justify-center shrink-0">
                <Map className="w-5 h-5 text-primary" />
              </div>
              <div>
                <div className="text-[17px] text-on-surface font-bold">District Quota</div>
                <p className="text-[11px] text-on-surface-variant mt-0.5">
                  Poonch, Mzd, Mirpur, Gilgit, Skardu
                </p>
              </div>
            </div>

            <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant/40 shadow-sm flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-tertiary-fixed flex items-center justify-center shrink-0">
                <BellRing className="w-5 h-5 text-tertiary" />
              </div>
              <div>
                <div className="text-[16px] text-tertiary font-bold">WhatsApp / SMS</div>
                <p className="text-[11px] text-on-surface-variant mt-0.5">
                  Free Interview &amp; DMC Alert
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl w-full mx-auto px-4 md:px-8 pt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 8 Columns */}
        <div className="lg:col-span-8 flex flex-col gap-6 min-w-0">
          <RegionalResultFeed ajkListings={ajkPage.items} gbListings={gbPage.items} />

          {/* Retention Alert Card */}
          <section className="bg-tertiary-fixed/30 border border-tertiary-fixed-dim rounded-xl p-5 md:p-6 flex items-start gap-4">
            <div className="w-11 h-11 rounded-lg bg-tertiary-fixed-dim flex items-center justify-center shrink-0 text-tertiary shadow-sm">
              <BellRing className="w-6 h-6" />
            </div>
            <div className="flex-1 flex flex-col gap-2">
              <h2 className="text-[18px] text-on-surface font-bold">
                AJKPSC ya GBPSC exam diya hai? Interview callup ya DMC aate hi foran alert paayein!
              </h2>
              <p className="text-[13px] text-on-surface-variant">
                System official regional gazette announce hotay hi direct WhatsApp alert bhejega —
                zero spam guarantee.
              </p>
              <div className="pt-1">
                <AlertTriggerButton label="Free Regional Alert Lagayein" variant="hero" />
              </div>
            </div>
          </section>

          {/* 5-Step Verification Guide */}
          <section className="bg-surface-container-lowest rounded-xl border border-outline-variant/40 p-5 md:p-6 flex flex-col gap-4">
            <h2 className="text-[18px] text-on-surface font-bold flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-primary" />
              <span>5-Step Official AJKPSC &amp; GBPSC Verification Guide</span>
            </h2>
            <ol className="flex flex-col gap-3 text-[13px] text-on-surface">
              {REGIONAL_STEPS.map((s) => (
                <li key={s.n} className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center shrink-0 text-[12px]">
                    {s.n}
                  </span>
                  <div>
                    <strong className="text-on-surface">{s.title}: </strong>
                    <span className="text-on-surface-variant">{s.body}</span>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {/* AJKPSC CCE vs GB-CCE Comparison Matrix */}
          <section className="bg-surface-container-lowest rounded-xl border border-outline-variant/40 p-5 md:p-6 overflow-x-auto">
            <h2 className="text-[18px] text-on-surface font-bold mb-4 flex items-center gap-2">
              <Table2 className="w-5 h-5 text-primary" />
              <span>AJKPSC CCE vs GB-CCE Examination Structure Comparison Matrix</span>
            </h2>
            <table className="w-full text-left text-[13px] border-collapse">
              <thead>
                <tr className="border-b border-outline-variant text-[11px] font-semibold text-on-surface-variant uppercase bg-surface-container-low">
                  <th className="py-2.5 px-3">Evaluation Stage</th>
                  <th className="py-2.5 px-3">AJKPSC CCE</th>
                  <th className="py-2.5 px-3">GBPSC GB-CCE</th>
                  <th className="py-2.5 px-3 text-right">Benchmark</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/30 text-on-surface">
                <tr>
                  <td className="py-3 px-3 font-semibold">Compulsory Papers</td>
                  <td className="py-3 px-3">
                    English Essay, General English, Islamiat, Pak &amp; Kashmir Affairs, GK (500)
                  </td>
                  <td className="py-3 px-3">
                    English Precis, Essay, General Science, Current &amp; GB Affairs (400)
                  </td>
                  <td className="py-3 px-3 text-right font-mono">40% Each</td>
                </tr>
                <tr>
                  <td className="py-3 px-3 font-semibold">Optional Subjects</td>
                  <td className="py-3 px-3">3 Subjects from AJK Gazette Groups (500 Marks)</td>
                  <td className="py-3 px-3">3 Subjects as per FPSC Scheme (600 Marks)</td>
                  <td className="py-3 px-3 text-right font-mono">33% Optional</td>
                </tr>
                <tr>
                  <td className="py-3 px-3 font-semibold">Total Written Exam</td>
                  <td className="py-3 px-3 font-mono font-bold text-primary">1000 Marks</td>
                  <td className="py-3 px-3 font-mono font-bold text-secondary">1000 Marks</td>
                  <td className="py-3 px-3 text-right font-mono">50% Aggregate</td>
                </tr>
                <tr>
                  <td className="py-3 px-3 font-semibold">Viva Voce &amp; Psych</td>
                  <td className="py-3 px-3">200 Marks (Muzaffarabad Board)</td>
                  <td className="py-3 px-3">300 Marks (Joint FPSC/GBPSC Panel)</td>
                  <td className="py-3 px-3 text-right font-mono">50% Viva</td>
                </tr>
                <tr>
                  <td className="py-3 px-3 font-semibold">Allocation Criteria</td>
                  <td className="py-3 px-3">District Quota + Refugees 1947/1989</td>
                  <td className="py-3 px-3">Gilgit, Baltistan, Diamer Division Quotas</td>
                  <td className="py-3 px-3 text-right font-mono">Merit Quota</td>
                </tr>
              </tbody>
            </table>
          </section>

          {/* FAQs */}
          <section className="bg-surface-container-lowest rounded-xl border border-outline-variant/40 p-5 md:p-6 flex flex-col gap-3">
            <h2 className="text-[18px] text-on-surface font-bold flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-primary" />
              <span>Regional Candidates Frequently Asked Questions (FAQs)</span>
            </h2>
            <div className="flex flex-col gap-2.5">
              {FAQS.map((faq, idx) => (
                <details
                  key={faq.q}
                  open={idx === 0}
                  className="group border border-outline-variant/30 rounded-lg p-3.5"
                >
                  <summary className="text-left text-[14px] font-semibold text-on-surface flex justify-between items-center cursor-pointer list-none gap-2">
                    <span>{faq.q}</span>
                    <ChevronDown className="w-4 h-4 text-primary shrink-0 group-open:rotate-180 transition-transform" />
                  </summary>
                  <p className="pt-2.5 text-[13px] text-on-surface-variant leading-relaxed">
                    {faq.a}
                  </p>
                </details>
              ))}
            </div>
          </section>
        </div>

        {/* Right Sticky Sidebar (4 cols) */}
        <aside className="lg:col-span-4 flex flex-col gap-4 lg:sticky lg:top-20">
          {/* AJKPSC Secretariat */}
          <div className="bg-surface-container-lowest rounded-xl border border-outline-variant/40 p-5 shadow-sm flex flex-col gap-3">
            <div className="flex items-center gap-3 pb-2.5 border-b border-outline-variant/30">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="text-[16px] text-on-surface font-semibold">AJKPSC Secretariat</h3>
                <span className="text-[11px] text-on-surface-variant">Azad Jammu &amp; Kashmir</span>
              </div>
            </div>
            <ul className="flex flex-col gap-2 text-[13px] text-on-surface-variant">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <span>Head Office Jalalabad, Muzaffarabad, Azad Kashmir</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-primary shrink-0" />
                <span className="font-mono text-[12px]">(05822) 920255 / 920277</span>
              </li>
            </ul>
            <a
              href="https://ajkpsc.gov.pk"
              rel="noopener noreferrer"
              target="_blank"
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-4 rounded-lg border border-primary text-primary hover:bg-primary/5 text-[13px] font-semibold transition-colors"
            >
              <span>Open Official AJK Portal</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>

          {/* GBPSC Directorate */}
          <div className="bg-surface-container-lowest rounded-xl border border-outline-variant/40 p-5 shadow-sm flex flex-col gap-3">
            <div className="flex items-center gap-3 pb-2.5 border-b border-outline-variant/30">
              <div className="w-10 h-10 rounded-lg bg-secondary/10 flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5 text-secondary" />
              </div>
              <div>
                <h3 className="text-[16px] text-on-surface font-semibold">GBPSC Directorate</h3>
                <span className="text-[11px] text-on-surface-variant">
                  Gilgit-Baltistan Recruitment Wing
                </span>
              </div>
            </div>
            <ul className="flex flex-col gap-2 text-[13px] text-on-surface-variant">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-secondary shrink-0 mt-0.5" />
                <span>Chinar Bagh, Gilgit, Gilgit-Baltistan</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-secondary shrink-0" />
                <span className="font-mono text-[12px]">(05811) 920140</span>
              </li>
            </ul>
            <a
              href="https://www.fpsc.gov.pk"
              rel="noopener noreferrer"
              target="_blank"
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-4 rounded-lg border border-secondary text-secondary hover:bg-secondary/5 text-[13px] font-semibold transition-colors"
            >
              <span>Open GB Section on FPSC</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>

          <SidebarAlertBox orgLabel="AJKPSC & GBPSC" cityLabel="Muzaffarabad & Gilgit" />

          {/* Study Circles Share */}
          <div className="bg-surface-container-lowest rounded-xl border border-outline-variant/40 p-5 shadow-sm flex flex-col gap-2.5">
            <h3 className="text-[16px] text-on-surface font-semibold">Study Circles Alert</h3>
            <p className="text-[13px] text-on-surface-variant">
              CCE, PMS, aur regional education aspirants ke study WhatsApp groups me verified
              official gazette PDFs share karein.
            </p>
            <a
              href={whatsappUrl}
              rel="noopener noreferrer"
              target="_blank"
              className="w-full h-11 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg flex items-center justify-center gap-2 text-[13px] font-semibold transition-colors shadow-sm"
            >
              <Share2 className="w-4 h-4" />
              <span>Share to AJK &amp; GB WhatsApp Groups</span>
            </a>
          </div>

          {/* Other Commissions Portals */}
          <div className="bg-surface-container-lowest rounded-xl border border-outline-variant/40 p-5 shadow-sm flex flex-col gap-2">
            <h3 className="text-[12px] text-primary uppercase tracking-wide font-bold">
              Other Commissions Portals
            </h3>
            <div className="flex flex-col gap-1 text-[13px] text-on-surface-variant">
              {[
                { href: "/fpsc/result", label: "FPSC (Federal Public Service)" },
                { href: "/ppsc/result", label: "PPSC (Punjab Public Service)" },
                { href: "/spsc/result", label: "SPSC (Sindh Public Service)" },
                { href: "/kppsc/result", label: "KPPSC (Khyber Pakhtunkhwa)" },
                { href: "/bpsc/result", label: "BPSC (Balochistan Public Service)" },
                { href: "/nts/result", label: "NTS Screening Tests Direct" },
              ].map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="flex items-center justify-between p-2 rounded hover:bg-surface-container transition-colors"
                >
                  <span>{link.label}</span>
                  <ChevronRight className="w-4 h-4" />
                </Link>
              ))}
            </div>
          </div>

          {/* Civic Integrity */}
          <div className="bg-surface-container rounded-xl p-4 border border-outline-variant/30 flex items-start gap-2.5 text-on-surface-variant text-[12px]">
            <ShieldCheck className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <div>
              <strong className="text-on-surface block mb-0.5">
                LastBell Civic Integrity Promise:
              </strong>
              No hidden fees, zero recruitment agency influence, and 100% strict verification
              against original statutory gazettes of Azad Kashmir &amp; Gilgit-Baltistan.
            </div>
          </div>
        </aside>
      </div>

      {/* Mobile Sticky Bottom Alert Bar */}
      <div className="md:hidden fixed bottom-16 inset-x-0 z-30 px-4 py-2 bg-primary text-on-primary shadow-[0_-3px_12px_rgba(0,0,0,0.12)] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <BellRing className="w-5 h-5 text-tertiary-fixed shrink-0" />
          <div className="min-w-0">
            <p className="text-[12px] font-bold leading-tight truncate">
              AJKPSC &amp; GBPSC Alert
            </p>
            <p className="text-[11px] text-primary-fixed truncate">DMC &amp; Viva khabar</p>
          </div>
        </div>
        <AlertTriggerButton label="Alert Lagayein" variant="hero" />
      </div>
    </div>
  );
}
