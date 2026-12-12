import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  BellRing,
  ChevronDown,
  ChevronRight,
  Gavel,
  Home,
  Share2,
  ShieldCheck,
  Users,
} from "lucide-react";
import type { ListingSummary } from "@/lib/api/types";
import { AlertTriggerButton } from "@/components/alerts/AlertTriggerButton";
import { SidebarAlertBox } from "@/components/listing/SidebarAlertBox";
import { PoliceJobsFeed } from "@/components/police/PoliceJobsFeed";



const PROCESS_STEPS = [
  {
    step: "MARHALA 01",
    title: "Application Form & Challan",
    body: "Download form online or collect from District Police Lines. Submit verified copies of Matric certificate, CNIC, and Domicile within deadline. Fee aur documents official advert se confirm karein.",
  },
  {
    step: "MARHALA 02",
    title: "Physical Measurement (Qadd o Chhati)",
    body: "Height aur chest ki measurement official tareeqe se hoti hai. Standard official advert se confirm karein.",
  },
  {
    step: "MARHALA 03",
    title: "1.6 KM Endurance Running Test",
    body: "Running test ka fasla aur waqt official advert mein diya hota hai. Official advert se confirm karein.",
  },
  {
    step: "MARHALA 04",
    title: "Written Examination & Viva",
    body: "Written test aur interview ka tareeqa official advert mein diya hota hai. Official advert se confirm karein.",
  },
];

const FAQS = [
  {
    q: "Punjab Police age relaxation kitni hai?",
    a: "Age limit aur relaxation har bharti ke official advert mein di hoti hai. Official advert se confirm karein.",
  },
  {
    q: "Female candidates ke liye running test ka kya standard hai?",
    a: "Running test ka standard official advert se confirm karein.",
  },
  {
    q: "Police verification form aur character certificate kab submit karna hota hai?",
    a: "Darkhwast ke liye darkar documents aur verification ka tareeqa official advert se confirm karein.",
  },
  {
    q: "Running test pass karne ke baad written exam ki tayyari kaise karein?",
    a: "Written exam ka syllabus official advert mein diya hota hai. Official advert se confirm karein.",
  },
];

/**
 * Police & Law Enforcement Jobs 2026 Hub (Punjab, Sindh, Balochistan & KP).
 */
export function PoliceHubView({
  listings,
  total,
}: {
  listings: ListingSummary[];
  total: number;
}) {
  const whatsappUrl =
    "https://api.whatsapp.com/send?text=" +
    encodeURIComponent(
      "Police Jobs 2026 Pakistan – Recruitment Forms, Physical Standards & Deadlines on DeadlineBell: https://lastbell.pk/police"
    );

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://lastbell.pk/" },
          { "@type": "ListItem", position: 2, name: "Jobs", item: "https://lastbell.pk/jobs" },
          {
            "@type": "ListItem",
            position: 3,
            name: "Police & Law Enforcement Jobs 2026",
            item: "https://lastbell.pk/police",
          },
        ],
      },
      {
        "@type": "HowTo",
        name: "4-Step Police Recruitment Process Guide",
        step: PROCESS_STEPS.map((s, idx) => ({
          "@type": "HowToStep",
          position: idx + 1,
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
    <div className="w-full max-w-[1140px] mx-auto px-4 md:px-8 pb-28 md:pb-14 flex flex-col gap-6">
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        type="application/ld+json"
      />

      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="pt-4">
        <ol className="flex items-center gap-2 text-[14px] font-semibold text-on-surface-variant flex-wrap">
          <li>
            <Link href="/" className="hover:text-primary transition-colors flex items-center gap-1">
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </Link>
          </li>
          <li>
            <ChevronRight className="w-3.5 h-3.5 text-on-surface-variant" />
          </li>
          <li>
            <Link href="/jobs" className="hover:text-primary transition-colors">
              Jobs
            </Link>
          </li>
          <li>
            <ChevronRight className="w-3.5 h-3.5 text-on-surface-variant" />
          </li>
          <li aria-current="page" className="text-primary font-bold truncate">
            Police &amp; Law Enforcement Jobs 2026
          </li>
        </ol>
      </nav>

      {/* Official Portals Note */}
      <div className="w-full bg-surface-container-low rounded-lg p-3 flex items-center gap-2">
        <span className="inline-flex h-2.5 w-2.5 rounded-full bg-primary shrink-0" />
        <span className="text-[14px] text-on-surface-variant">
          Official portals: punjabpolice.gov.pk aur sindhpolice.gov.pk. Har listing ka official
          link aur last date check karein.
        </span>
      </div>

      {/* Hero Section */}
      <header className="bg-surface-container-lowest rounded-lg p-6 md:p-8 relative overflow-hidden border border-surface-container">
        <div className="relative z-10 max-w-4xl">
          <h1 className="text-[24px] md:text-[30px] font-bold text-on-surface mb-3 tracking-tight leading-tight">
            Police Jobs 2026 Pakistan – Punjab Police, Sindh Police, Balochistan &amp; KP
            Recruitment Online Apply
          </h1>
          <p className="text-[16px] text-on-surface-variant leading-relaxed">
            Recruitment notifications for Constable (BPS-07), Lady Constable, Driver Constable,
            Traffic Assistant / Traffic Warden (BPS-11), Wireless Operator, and Special Protection
            Unit (SPU). Har listing ke sath official link aur last date di hoti hai.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-4 pt-4 border-t border-surface-container text-[14px] font-semibold text-on-surface">
            <span className="inline-flex items-center gap-2">
              <BadgeCheck className="w-4 h-4 text-primary" />
              Provincial Police Cadres
            </span>
          </div>
        </div>
      </header>

      {/* Quick Stats Bar (4 Cards) */}
      <section aria-label="Key Recruitment Metrics" className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        <div className="bg-surface-container-lowest p-4 rounded-lg flex items-start gap-3 border border-surface-container">
          <div className="w-10 h-10 rounded-lg bg-primary-container text-on-primary flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[18px] text-primary font-bold">{total} Notices</p>
            <p className="text-[14px] text-on-surface font-semibold">Police Notices</p>
            <p className="text-[14px] text-on-surface-variant">Punjab, Sindh, KP &amp; Balochistan</p>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-4 rounded-lg flex items-start gap-3 border border-surface-container">
          <div className="w-10 h-10 rounded-lg bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[18px] text-on-surface font-bold">Official Links</p>
            <p className="text-[14px] text-on-surface font-semibold">Har Listing Ke Sath</p>
            <p className="text-[14px] text-on-surface-variant">Official source link check karein</p>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-4 rounded-lg flex items-start gap-3 border border-surface-container">
          <div className="w-10 h-10 rounded-lg bg-surface-container-low text-[#F59E0B] flex items-center justify-center shrink-0">
            <BellRing className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[18px] text-on-surface font-bold">Free WA Alert</p>
            <p className="text-[14px] text-on-surface font-semibold">Free Alert Lagayein</p>
            <p className="text-[14px] text-on-surface-variant">Physical date &amp; roll slips</p>
          </div>
        </div>
      </section>

      {/* 2-Column Main Content + Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Column (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-6 min-w-0">
          <PoliceJobsFeed listings={listings} />

          {/* Core Product Alert Hook Card */}
          <section className="bg-surface-container-lowest border border-surface-container rounded-lg p-5 md:p-6 flex items-start gap-4">
            <div className="w-11 h-11 rounded-full bg-surface-container-low text-[#F59E0B] flex items-center justify-center shrink-0">
              <BellRing className="w-6 h-6" />
            </div>
            <div className="flex-1 flex flex-col gap-2">
              <h2 className="text-[20px] text-on-surface font-bold">
                Police ya Forces ki kisi post par apply kiya hai?
              </h2>
              <p className="text-[14px] text-on-surface-variant">
                Physical test date, 1.6km running schedule, roll number slip aur written exam result
                ka free WhatsApp alert paayein.
              </p>
              <div className="pt-1">
                <AlertTriggerButton label="Free Police Alert Set Karein" variant="hero" />
              </div>
            </div>
          </section>

          {/* Physical Standards */}
          <section className="bg-surface-container-lowest p-5 md:p-6 rounded-lg border border-surface-container flex flex-col gap-2">
            <h2 className="text-[20px] text-on-surface font-bold">Physical Standards</h2>
            <p className="text-[16px] text-on-surface-variant leading-relaxed">
              Physical standards official advert se confirm karein.
            </p>
          </section>

          {/* 4-Step Recruitment Process Guide */}
          <section className="bg-surface-container-lowest p-5 md:p-6 rounded-lg border border-surface-container flex flex-col gap-4">
            <h2 className="text-[20px] text-on-surface font-bold">
              4-Step Police Recruitment Process Guide (Marhala-war Rahnumai)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {PROCESS_STEPS.map((s) => (
                <div
                  key={s.step}
                  className="p-4 rounded-lg bg-surface-container-low flex flex-col gap-2"
                >
                  <span className="tabular-nums text-[14px] text-primary font-bold">{s.step}</span>
                  <h3 className="text-[18px] text-on-surface font-semibold">{s.title}</h3>
                  <p className="text-[14px] text-on-surface-variant leading-relaxed">{s.body}</p>
                </div>
              ))}
            </div>
          </section>

          {/* FAQ Accordion */}
          <section className="bg-surface-container-lowest p-5 md:p-6 rounded-lg border border-surface-container flex flex-col gap-4">
            <div>
              <h2 className="text-[20px] text-on-surface font-bold">
                Frequently Asked Questions (Ahem Sawalat)
              </h2>
              <p className="text-[14px] text-on-surface-variant mt-1">
                Har tafseel official advert se confirm karein.
              </p>
            </div>
            <div className="flex flex-col gap-3">
              {FAQS.map((faq, idx) => (
                <details
                  key={faq.q}
                  open={idx === 0}
                  className="group bg-surface-container-low rounded-lg p-4 open:bg-surface-container transition-colors"
                >
                  <summary className="text-[14px] text-on-surface cursor-pointer list-none flex items-center justify-between gap-2 font-semibold">
                    <span>{faq.q}</span>
                    <ChevronDown className="w-4 h-4 shrink-0 group-open:rotate-180 transition-transform text-primary" />
                  </summary>
                  <p className="text-[14px] text-on-surface-variant mt-3 pt-2 border-t border-[#E2E8F0] leading-relaxed">
                    {faq.a}
                  </p>
                </details>
              ))}
            </div>
          </section>
        </div>

        {/* Right Sticky Aside (4 cols) */}
        <aside className="lg:col-span-4 flex flex-col gap-4 lg:sticky lg:top-20">
                    <SidebarAlertBox orgLabel="Police & Forces" cityLabel="Pakistan" />

          {/* WhatsApp Share */}
          <div className="bg-surface-container-lowest p-4 rounded-lg border border-[#E2E8F0] flex flex-col gap-3">
            <h3 className="text-[18px] font-bold text-on-surface">Share with Aspirants</h3>
            <p className="text-[14px] text-on-surface-variant">
              Police Constable, Traffic Warden aur SPU physical test dates ki notification apne
              WhatsApp groups mein share karein.
            </p>
            <a
              href={whatsappUrl}
              rel="noopener noreferrer"
              target="_blank"
              className="h-11 px-4 rounded-lg bg-primary hover:bg-ink text-on-primary text-[14px] font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <Share2 className="w-4 h-4" />
              <span>WhatsApp Group par Share Karein</span>
            </a>
          </div>

          {/* Statutory Commissions */}
          <div className="bg-surface-container-lowest p-5 rounded-lg border border-surface-container flex flex-col gap-2">
            <h3 className="text-[18px] text-on-surface font-bold">
              Statutory Commissions &amp; Boards
            </h3>
            <div className="flex flex-col divide-y divide-surface-container text-[14px] text-on-surface">
              {[
                { href: "/ppsc/result", label: "Punjab Public Service (PPSC)" },
                { href: "/spsc/result", label: "Sindh Public Service (SPSC)" },
                { href: "/fpsc/result", label: "Federal Public Service (FPSC)" },
                { href: "/kppsc/result", label: "Khyber Pakhtunkhwa PSC (KPPSC)" },
                { href: "/bpsc/result", label: "Balochistan PSC (BPSC)" },
                { href: "/nts/result", label: "National Testing Service (NTS)" },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="py-3 flex items-center justify-between hover:text-primary transition-colors"
                >
                  <span>{item.label}</span>
                  <ArrowRight className="w-4 h-4 text-on-surface-variant" />
                </Link>
              ))}
            </div>
          </div>

          {/* Anti-Fraud Advisory */}
          <div className="bg-surface-container rounded-lg p-4 flex flex-col gap-2 text-on-surface">
            <div className="flex items-center gap-2 text-primary font-bold text-[14px]">
              <Gavel className="w-4 h-4" />
              <span>Civic Anti-Fraud Advisory</span>
            </div>
            <p className="text-[14px] text-on-surface-variant leading-relaxed">
              Kisi agent ko fee ya rishwat na dein. Har listing ka official advert se confirm
              karein.
            </p>
          </div>
        </aside>
      </div>

      {/* Disclaimer */}
      <p className="text-[14px] text-on-surface-variant leading-relaxed">
        DeadlineBell ek independent website hai, kisi sarkari idare se taaluq nahi. Hamesha official advert se confirm karein.
      </p>

      {/* Mobile Sticky Bottom Alert Bar */}
      <div className="md:hidden fixed bottom-16 inset-x-0 z-30 px-4 py-3 bg-surface border-t border-outline-variant flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <BellRing className="w-5 h-5 text-tertiary-fixed-dim shrink-0" />
          <div className="min-w-0">
            <p className="text-[14px] font-semibold text-on-surface leading-tight truncate">Police &amp; Forces Alert</p>
            <p className="text-[14px] text-on-surface-variant truncate">Email aur push alert, bilkul muft</p>
          </div>
        </div>
        <AlertTriggerButton label="Alert Lagayein" variant="bar" />
      </div>
    </div>
  );
}
