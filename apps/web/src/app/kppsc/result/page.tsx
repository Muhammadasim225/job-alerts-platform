import type { Metadata } from "next";
import { OG_IMAGE, OG_IMAGE_URL } from "@/lib/seo";
import Link from "next/link";
import {
  BellRing,
  Building2,
  ChevronDown,
  ChevronRight,
  CreditCard,
  ExternalLink,
  FileText,
  Share2,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { getListings } from "@/lib/api/client";
import { AlertTriggerButton } from "@/components/alerts/AlertTriggerButton";
import { CommissionResultFeed } from "@/components/commission/CommissionResultFeed";
import { SidebarAlertBox } from "@/components/listing/SidebarAlertBox";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://lastbell.pk";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "KPPSC Results 2026 – Check by Roll No & CNIC",
  description:
    "KPPSC PMS and General Recruitment written test results, DMC marks and interview schedules — check by roll number and CNIC.",
  alternates: { canonical: `${SITE_URL}/kppsc/result` },
  openGraph: {
    title: "KPPSC Results 2026 – Check by Roll No & CNIC",
    description: "KPPSC PMS 2026 & General Recruitment written test results, DMC lookup and Zone 1-5 merit schedules on DeadlineBell.",
    url: `${SITE_URL}/kppsc/result`,
    type: "website",
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    images: [OG_IMAGE_URL],
    title: "KPPSC Results 2026 – Check by Roll No & CNIC",
    description: "Official KPPSC PMS & General Recruitment results, DMC lookup guide and free callup alerts.",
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
    a: "DMC kab upload hoti hai, ye official KPPSC portal par check karein. Waqt har result ke sath mukhtalif ho sakta hai.",
  },
  {
    q: "Interview shortlist ka ratio kaise tay hota hai?",
    a: "Interview shortlist ka ratio har post ke official advert mein diya hota hai. Official KPPSC advert se confirm karein.",
  },
  {
    q: "KP Zones (Zone 1 to 5) quota allocation kaise kaam karti hai?",
    a: "Quota allocation official KPPSC advert ke mutabiq hoti hai. Official advert se confirm karein.",
  },
  {
    q: "Agar gazette mein roll number missing ho to kya karein?",
    a: "Agar aapka roll number gazette mein nahi hai to iska matlab ho sakta hai ke aap qualifying threshold poora nahi kar sake, ya result withheld hai. Verification ke liye KPPSC helpdesk se rabta karein. Official portal kppsc.gov.pk se confirm karein.",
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
        name: "KPPSC Result Check Karne Ka Tareeqa",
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
    <div className="w-full flex flex-col pb-8 md:pb-14">
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        type="application/ld+json"
      />

      <div className="max-w-[1140px] w-full mx-auto px-4 md:px-8 pt-6 flex flex-col gap-6">
        {/* Top Context & Verification Header */}
        <section className="bg-surface-container-lowest rounded-lg p-5 md:p-7 border border-surface-container flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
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
              <Link href="/org/kppsc" className="hover:text-primary transition-colors">
                KPPSC (Khyber Pakhtunkhwa)
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-on-surface-variant" />
              <span className="text-primary font-bold">Results 2026</span>
            </nav>

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed text-[14px] font-semibold">
              <span className="w-2 h-2 rounded-full bg-primary" />
              <span>Official portal: kppsc.gov.pk. Result official website se confirm karein</span>
            </div>
          </div>

          <div className="flex flex-col gap-2 max-w-4xl">
            <h1 className="text-[24px] md:text-[30px] font-bold text-on-surface tracking-tight leading-tight">
              KPPSC PMS &amp; General Recruitment Results 2026 – Check Online by Roll No, CNIC
              &amp; Merit List
            </h1>
            <p className="text-[16px] text-on-surface-variant leading-relaxed">
              Official Khyber Pakhtunkhwa Public Service Commission PMS (Provincial Management
              Service), Lecturer, Tehsildar, Medical Officer, and General Recruitment written test
              results, qualified candidate shortlists, DMC marks, and interview schedules.
            </p>
          </div>

          {/* 4 Quick Metrics Badges */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-1">
            <div className="bg-surface-container-low rounded-lg p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary text-on-primary flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="tabular-nums text-[16px] font-bold text-on-surface">
                  {page.total} Gazettes
                </div>
                <div className="text-[14px] text-on-surface-variant truncate">KPPSC Gazettes</div>
              </div>
            </div>

            <div className="bg-surface-container-low rounded-lg p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary-container text-on-primary flex items-center justify-center shrink-0">
                <CreditCard className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="tabular-nums text-[16px] font-bold text-on-surface">13-Digit</div>
                <div className="text-[14px] text-on-surface-variant truncate">
                  CNIC &amp; Roll No Search
                </div>
              </div>
            </div>

            <div className="bg-surface-container-low rounded-lg p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-secondary-fixed text-on-secondary-fixed flex items-center justify-center shrink-0">
                <Zap className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="tabular-nums text-[16px] font-bold text-on-surface">DMC Lookup</div>
                <div className="text-[14px] text-on-surface-variant truncate">Official Portal Se Check Karein</div>
              </div>
            </div>

            <div className="bg-surface-container-low rounded-lg p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-tertiary-fixed text-on-tertiary-fixed flex items-center justify-center shrink-0">
                <BellRing className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="tabular-nums text-[16px] font-bold text-on-surface">WhatsApp / SMS</div>
                <div className="text-[14px] text-on-surface-variant truncate">Free Callup Alert</div>
              </div>
            </div>
          </div>
        </section>

        {/* Sub-Navigation Lifecycle Tabs */}
        <nav
          aria-label="KPPSC Lifecycle Navigation"
          className="bg-surface-container-low rounded-lg p-2 flex items-center gap-2 overflow-x-auto no-scrollbar text-[14px] font-semibold"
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
          <span className="h-10 px-4 rounded-lg bg-primary-container text-on-primary flex items-center whitespace-nowrap">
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
            <section className="bg-surface-container-lowest border border-surface-container rounded-lg p-5 md:p-6 flex flex-col gap-3">
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-lg bg-surface-container-low text-tertiary-fixed-dim flex items-center justify-center shrink-0">
                  <BellRing className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-[20px] font-bold text-on-surface">
                    KPPSC Test ya PMS diya hai? Interview callup ya DMC aate hi foran alert
                    paayein!
                  </h2>
                  <p className="text-[14px] text-on-surface-variant mt-1">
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
            <section className="bg-surface-container-lowest rounded-lg p-5 md:p-6 border border-surface-container flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h2 className="text-[20px] font-bold text-on-surface">
                  KPPSC Result Check Karne Ka Tareeqa
                </h2>
                <span className="text-[14px] font-semibold text-primary bg-surface-container-low px-3 py-1 rounded">
                  kppsc.gov.pk
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                {KPPSC_STEPS.map((s) => (
                  <div key={s.n} className="bg-surface-container-low rounded-lg p-4">
                    <div className="tabular-nums text-[14px] font-bold text-primary mb-1">{s.n}</div>
                    <p className="text-[14px] text-on-surface leading-relaxed">{s.body}</p>
                  </div>
                ))}
              </div>
            </section>



            {/* Candidate FAQs Accordion */}
            <section className="bg-surface-container-lowest rounded-lg p-5 md:p-6 border border-surface-container flex flex-col gap-3">
              <h2 className="text-[20px] font-bold text-on-surface">
                Candidate FAQs – KPPSC Results &amp; Quota Rules
              </h2>
              <div className="flex flex-col gap-3">
                {FAQS.map((faq, idx) => (
                  <details
                    key={faq.q}
                    open={idx === 0}
                    className="group bg-surface-container-low rounded-lg p-4"
                  >
                    <summary className="flex items-center justify-between gap-2 text-left text-[14px] font-semibold text-on-surface cursor-pointer list-none">
                      <span>{faq.q}</span>
                      <ChevronDown className="w-4 h-4 text-on-surface-variant shrink-0 group-open:rotate-180 transition-transform" />
                    </summary>
                    <p className="pt-3 text-[14px] text-on-surface-variant leading-relaxed">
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
            <div className="bg-surface-container-lowest rounded-lg p-5 border border-surface-container flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-primary" />
                <h3 className="text-[18px] font-bold text-on-surface">KPPSC Secretariat Helpdesk</h3>
              </div>
              <p className="text-[14px] text-on-surface-variant">
                Rabte ke liye official portal par latest helpline dekhein.
              </p>
              <a
                href="https://kppsc.gov.pk"
                rel="noopener noreferrer"
                target="_blank"
                className="w-full h-11 px-4 rounded-lg bg-surface-container-low text-primary text-[14px] font-semibold flex items-center justify-center gap-2 hover:bg-surface-container-low transition-colors"
              >
                <span>Official Portal (kppsc.gov.pk)</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>

            <SidebarAlertBox orgLabel="KPPSC" cityLabel="Peshawar" />

            {/* WhatsApp Share Card */}
            <div className="bg-primary text-on-primary rounded-lg p-5 flex flex-col gap-3">
              <div className="flex items-center gap-2 font-bold text-[16px]">
                <Share2 className="w-4 h-4" />
                <span>Share to KPPSC Study Groups</span>
              </div>
              <p className="text-[14px] text-on-primary/90">
                Apne doston aur Peshawar/Mardan/Swat study groups mein verified KPPSC gazette link
                share karein.
              </p>
              <a
                href={whatsappUrl}
                rel="noopener noreferrer"
                target="_blank"
                className="w-full h-11 px-4 rounded-lg bg-surface-container-lowest text-primary text-[14px] font-semibold flex items-center justify-center gap-2 hover:bg-secondary-fixed transition-colors"
              >
                <span>Share on WhatsApp</span>
              </a>
            </div>

            {/* Cross-Commission Results Links */}
            <div className="bg-surface-container-lowest rounded-lg p-5 border border-surface-container flex flex-col gap-3">
              <h3 className="text-[16px] font-bold text-on-surface">Cross-Commission Results</h3>
              <div className="flex flex-col gap-2 text-[14px] font-semibold">
                <Link
                  href="/fpsc/result"
                  className="flex items-center justify-between p-3 rounded-lg bg-surface-container-low text-on-surface hover:bg-surface-container-low transition-colors"
                >
                  <span>FPSC CSS &amp; General</span>
                  <ChevronRight className="w-4 h-4 text-primary" />
                </Link>
                <Link
                  href="/ppsc/result"
                  className="flex items-center justify-between p-3 rounded-lg bg-surface-container-low text-on-surface hover:bg-surface-container-low transition-colors"
                >
                  <span>PPSC Punjab</span>
                  <ChevronRight className="w-4 h-4 text-primary" />
                </Link>
                <Link
                  href="/spsc/result"
                  className="flex items-center justify-between p-3 rounded-lg bg-surface-container-low text-on-surface hover:bg-surface-container-low transition-colors"
                >
                  <span>SPSC Sindh</span>
                  <ChevronRight className="w-4 h-4 text-primary" />
                </Link>
                <Link
                  href="/bpsc/result"
                  className="flex items-center justify-between p-3 rounded-lg bg-surface-container-low text-on-surface hover:bg-surface-container-low transition-colors"
                >
                  <span>BPSC Balochistan</span>
                  <ChevronRight className="w-4 h-4 text-primary" />
                </Link>
                <Link
                  href="/nts/result"
                  className="flex items-center justify-between p-3 rounded-lg bg-surface-container-low text-on-surface hover:bg-surface-container-low transition-colors"
                >
                  <span>NTS Results</span>
                  <ChevronRight className="w-4 h-4 text-primary" />
                </Link>
              </div>
            </div>

            {/* Civic Integrity Notice */}
            <div className="bg-surface-container-low rounded-lg p-4 flex flex-col gap-1 text-[14px] text-on-surface-variant">
              <div className="flex items-center gap-2 text-primary font-bold">
                <ShieldCheck className="w-4 h-4" />
                <span>Civic Integrity Notice</span>
              </div>
              <p>
                DeadlineBell ek independent website hai, kisi sarkari idare se taaluq nahi. Hamesha official advert se confirm karein.
              </p>
            </div>
          </aside>
        </div>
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
            <p className="text-[14px] font-semibold text-on-surface leading-tight truncate">KPPSC &amp; PMS Alert</p>
            <p className="text-[14px] text-on-surface-variant truncate">Email alert, bilkul muft</p>
          </div>
        </div>
        <AlertTriggerButton label="Alert Lagayein" variant="bar" />
      </div>
    </div>
  );
}
