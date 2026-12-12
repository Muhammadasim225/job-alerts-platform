import type { Metadata } from "next";
import { OG_IMAGE, OG_IMAGE_URL } from "@/lib/seo";
import Link from "next/link";
import {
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
  Share2,
  ShieldCheck,
} from "lucide-react";
import { getListings } from "@/lib/api/client";
import { AlertTriggerButton } from "@/components/alerts/AlertTriggerButton";
import { RegionalResultFeed } from "@/components/commission/RegionalResultFeed";
import { SidebarAlertBox } from "@/components/listing/SidebarAlertBox";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://lastbell.pk";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "AJKPSC & GBPSC Results 2026 – Roll No & CNIC",
  description:
    "AJKPSC and GBPSC CCE written test results, DMC lookup and merit lists — check by roll number and CNIC on DeadlineBell.",
  alternates: { canonical: `${SITE_URL}/ajkpsc/result` },
  openGraph: {
    title: "AJKPSC & GBPSC Results 2026 – Roll No & CNIC",
    description: "AJKPSC & GBPSC CCE 2026 written test results, DMC lookup and District/Refugee quota merit lists on DeadlineBell.",
    url: `${SITE_URL}/ajkpsc/result`,
    type: "website",
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    images: [OG_IMAGE_URL],
    title: "AJKPSC & GBPSC Results 2026 – Roll No & CNIC",
    description: "Official AJKPSC results and free WhatsApp callup alerts.",
  },
};

const REGIONAL_STEPS = [
  {
    n: "1",
    title: "Official Regional Domain par jayein",
    body: "Azad Kashmir ke liye ajkpsc.gov.pk open karein. Gilgit-Baltistan ke liye official portal ka link abhi verify nahi hua. Official advert se confirm karein.",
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
    body: "Apni quota/category ke mutabiq cutoff official gazette se check karein.",
  },
  {
    n: "5",
    title: "Download Signed Gazette PDF",
    body: "Official gazette PDF official portal se download kar ke save karein.",
  },
];

const FAQS = [
  {
    q: "AJKPSC me District Quota aur Refugee Quota kaise determine hota hai?",
    a: "Quota allocation official AJKPSC advert aur rules ke mutabiq hoti hai. Official advert se confirm karein.",
  },
  {
    q: "GBPSC Combined Competitive Exam ka screening cutoff kya rehta hai?",
    a: "Screening aur written ke qualifying marks har exam ke official advert mein diye hote hain. Official advert se confirm karein.",
  },
  {
    q: "Written result ke kitne din baad Detailed Marks Certificate (DMC) milta hai?",
    a: "DMC kab release hoti hai, ye official portal par check karein. Waqt har notification ke sath mukhtalif ho sakta hai.",
  },
  {
    q: "Re-counting ya paper re-checking ki official fee aur tariqa-kar kya hai?",
    a: "Re-counting ka tareeqa aur fee official advert aur official portal se confirm karein.",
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
      "Check AJKPSC & GBPSC Regional Public Service Commissions Results 2026 on DeadlineBell Pakistan: https://lastbell.pk/ajkpsc/result"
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
        name: "AJKPSC Result Check Karne Ka Tareeqa",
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
    <div className="w-full flex flex-col pb-8 md:pb-14">
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        type="application/ld+json"
      />

      {/* Top Breadcrumb & Verification Strip */}
      <div className="w-full bg-surface-container-low/60 border-b border-outline-variant py-3">
        <div className="max-w-[1140px] mx-auto px-4 md:px-8 flex flex-wrap items-center justify-between gap-2 text-[14px] font-semibold">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-on-surface-variant overflow-x-auto whitespace-nowrap"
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

          <div className="inline-flex items-center gap-2 bg-surface-container-lowest px-3 py-1 rounded-full text-secondary border border-outline-variant tabular-nums text-[14px]">
            <span>Official portal: ajkpsc.gov.pk. Result official website se confirm karein</span>
          </div>
        </div>
      </div>

      {/* Hero Header */}
      <header className="w-full bg-surface border-b border-outline-variant pt-6 pb-8">
        <div className="max-w-[1140px] mx-auto px-4 md:px-8">
          <div className="max-w-4xl">

            <h1 className="text-[24px] md:text-[30px] font-bold text-on-surface tracking-tight mb-3 leading-tight">
              AJKPSC &amp; GBPSC Results 2026 – Check Online by Roll No, CNIC &amp; Merit List
            </h1>
            <p className="text-[16px] text-on-surface-variant leading-relaxed mb-6">
              Official Azad Jammu &amp; Kashmir Public Service Commission (AJKPSC Combined
              Competitive Exam / Assistant Commissioner / Section Officer / Tehsildar / SST) aur
              Gilgit-Baltistan Public Service Commission (GB-CCE / Police / Health / Education)
              written test results, viva call lists, marks sheets (DMC), and final gazettes.
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="bg-surface-container-lowest p-4 rounded-lg border border-outline-variant flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5 text-primary" />
              </div>
              <div>
                <div className="text-[18px] text-primary font-bold">{totalCount} Listings</div>
                <p className="text-[14px] text-on-surface-variant mt-1">
                  Recent AJK &amp; GB Gazettes
                </p>
              </div>
            </div>

            <div className="bg-surface-container-lowest p-4 rounded-lg border border-outline-variant flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-secondary/10 flex items-center justify-center shrink-0">
                <Fingerprint className="w-5 h-5 text-secondary" />
              </div>
              <div>
                <div className="text-[18px] text-on-surface font-bold">13-Digit</div>
                <p className="text-[14px] text-on-surface-variant mt-1">
                  CNIC &amp; Roll Number Search
                </p>
              </div>
            </div>

            <div className="bg-surface-container-lowest p-4 rounded-lg border border-outline-variant flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary-container/15 flex items-center justify-center shrink-0">
                <Map className="w-5 h-5 text-primary" />
              </div>
              <div>
                <div className="text-[18px] text-on-surface font-bold">District Quota</div>
                <p className="text-[14px] text-on-surface-variant mt-1">
                  Poonch, Mzd, Mirpur, Gilgit, Skardu
                </p>
              </div>
            </div>

            <div className="bg-surface-container-lowest p-4 rounded-lg border border-outline-variant flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-surface-container-low flex items-center justify-center shrink-0">
                <BellRing className="w-5 h-5 text-tertiary-fixed-dim" />
              </div>
              <div>
                <div className="text-[16px] text-on-surface font-bold">WhatsApp / SMS</div>
                <p className="text-[14px] text-on-surface-variant mt-1">
                  Free Interview &amp; DMC Alert
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-[1140px] w-full mx-auto px-4 md:px-8 pt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 8 Columns */}
        <div className="lg:col-span-8 flex flex-col gap-6 min-w-0">
          <RegionalResultFeed ajkListings={ajkPage.items} gbListings={gbPage.items} />

          {/* Retention Alert Card */}
          <section className="bg-surface-container-lowest border border-surface-container rounded-lg p-5 md:p-6 flex items-start gap-4">
            <div className="w-11 h-11 rounded-lg bg-surface-container-low flex items-center justify-center shrink-0 text-tertiary-fixed-dim">
              <BellRing className="w-6 h-6" />
            </div>
            <div className="flex-1 flex flex-col gap-2">
              <h2 className="text-[20px] text-on-surface font-bold">
                AJKPSC exam diya hai? Interview callup ya DMC aate hi foran alert paayein!
              </h2>
              <p className="text-[14px] text-on-surface-variant">
                Official gazette announce hotay hi WhatsApp alert mil sakta hai. Alert lagane ke
                baad bhi result official portal se confirm karein.
              </p>
              <div className="pt-1">
                <AlertTriggerButton label="Free Regional Alert Lagayein" variant="hero" />
              </div>
            </div>
          </section>

          {/* 5-Step Verification Guide */}
          <section className="bg-surface-container-lowest rounded-lg border border-outline-variant p-5 md:p-6 flex flex-col gap-4">
            <h2 className="text-[20px] text-on-surface font-bold flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-primary" />
              <span>AJKPSC Result Check Karne Ka Tareeqa</span>
            </h2>
            <ol className="flex flex-col gap-3 text-[14px] text-on-surface">
              {REGIONAL_STEPS.map((s) => (
                <li key={s.n} className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center shrink-0 text-[14px]">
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



          {/* FAQs */}
          <section className="bg-surface-container-lowest rounded-lg border border-outline-variant p-5 md:p-6 flex flex-col gap-3">
            <h2 className="text-[20px] text-on-surface font-bold flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-primary" />
              <span>Regional Candidates Frequently Asked Questions (FAQs)</span>
            </h2>
            <div className="flex flex-col gap-3">
              {FAQS.map((faq, idx) => (
                <details
                  key={faq.q}
                  open={idx === 0}
                  className="group border border-outline-variant rounded-lg p-4"
                >
                  <summary className="text-left text-[14px] font-semibold text-on-surface flex justify-between items-center cursor-pointer list-none gap-2">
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

        {/* Right Sticky Sidebar (4 cols) */}
        <aside className="lg:col-span-4 flex flex-col gap-4 lg:sticky lg:top-20">
          {/* AJKPSC Secretariat */}
          <div className="bg-surface-container-lowest rounded-lg border border-outline-variant p-5 flex flex-col gap-3">
            <div className="flex items-center gap-3 pb-3 border-b border-outline-variant">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="text-[18px] text-on-surface font-semibold">AJKPSC Secretariat</h3>
                <span className="text-[14px] text-on-surface-variant">Azad Jammu &amp; Kashmir</span>
              </div>
            </div>
            <p className="text-[14px] text-on-surface-variant">
              Rabte ke liye official portal par latest helpline dekhein.
            </p>
            <a
              href="https://ajkpsc.gov.pk"
              rel="noopener noreferrer"
              target="_blank"
              className="w-full inline-flex items-center justify-center gap-2 py-2 px-4 rounded-lg border border-primary text-primary hover:bg-primary/5 text-[14px] font-semibold transition-colors"
            >
              <span>Open Official AJK Portal</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>

                    <SidebarAlertBox orgLabel="AJKPSC" cityLabel="Muzaffarabad" />

          {/* Study Circles Share */}
          <div className="bg-surface-container-lowest rounded-lg border border-outline-variant p-5 flex flex-col gap-3">
            <h3 className="text-[16px] text-on-surface font-semibold">Study Circles Alert</h3>
            <p className="text-[14px] text-on-surface-variant">
              CCE, PMS, aur regional education aspirants ke study WhatsApp groups me verified
              official gazette PDFs share karein.
            </p>
            <a
              href={whatsappUrl}
              rel="noopener noreferrer"
              target="_blank"
              className="w-full h-11 bg-primary hover:bg-ink text-on-primary rounded-lg flex items-center justify-center gap-2 text-[14px] font-semibold transition-colors"
            >
              <Share2 className="w-4 h-4" />
              <span>Share to AJK &amp; GB WhatsApp Groups</span>
            </a>
          </div>

          {/* Other Commissions Portals */}
          <div className="bg-surface-container-lowest rounded-lg border border-outline-variant p-5 flex flex-col gap-2">
            <h3 className="text-[14px] text-primary font-bold">
              Other Commissions Portals
            </h3>
            <div className="flex flex-col gap-1 text-[14px] text-on-surface-variant">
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
          <div className="bg-surface-container rounded-lg p-4 border border-outline-variant flex items-start gap-3 text-on-surface-variant text-[14px]">
            <ShieldCheck className="w-5 h-5 text-primary shrink-0 mt-1" />
            <div>
              <strong className="text-on-surface block mb-1">
                DeadlineBell ek independent website hai, kisi sarkari idare se taaluq nahi. Hamesha official advert se confirm karein.
              </strong>
            </div>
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
            <p className="text-[14px] font-semibold text-on-surface leading-tight truncate">
              AJKPSC &amp; GBPSC Alert
            </p>
            <p className="text-[14px] text-on-surface-variant truncate">Email alert, bilkul muft</p>
          </div>
        </div>
        <AlertTriggerButton label="Alert Lagayein" variant="bar" />
      </div>
    </div>
  );
}
