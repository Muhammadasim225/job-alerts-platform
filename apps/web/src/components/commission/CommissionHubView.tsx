import Link from "next/link";
import {
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  HelpCircle,
  Home,
  ListChecks,
  Megaphone,
  ShieldCheck,
} from "lucide-react";
import type { ListingSummary } from "@/lib/api/types";
import { AlertTriggerButton } from "@/components/alerts/AlertTriggerButton";
import { CommissionLifecycleTabs } from "./CommissionLifecycleTabs";

export interface CommissionConfig {
  slug: string;
  shortName: string;
  fullName: string;
  officialUrl: string;
  applyDomain: string;
  description: string;
}

const AGENCIES = [
  { slug: "/nts", short: "NTS", full: "National Testing Service" },
  { slug: "/ppsc", short: "PPSC", full: "Punjab Public Service" },
  { slug: "/fpsc", short: "FPSC", full: "Federal Commission" },
  { slug: "/org/spsc", short: "SPSC", full: "Sindh Public Service" },
  { slug: "/org/kppsc", short: "KPPSC", full: "Khyber Pakhtunkhwa" },
  { slug: "/org/bpsc", short: "BPSC", full: "Balochistan Commission" },
];

const FAQS = [
  {
    q: "Roll number slip test se kitnay din pehle aati hai?",
    a: "Aam taur par PPSC test date se 7 din pehle SMS bhejta hai aur website par upload karta hai. NTS ki roll number slip test se taqreeban 5 se 6 din pehle portal par live hoti hai.",
  },
  {
    q: "NTS aur PPSC ka challan online JazzCash / 1Link se pay ho sakta hai?",
    a: "Jee haan, PPSC ne 1Link PSID integration shuru kar di hai — aap JazzCash, Easypaisa ya banking app se fee ada kar sakte hain. NTS ke liye specific 1Link invoice number generate hota hai.",
  },
  {
    q: "Roll number slip par tasveer ya naam ghalat ho to kya karein?",
    a: "Agar slip par picture missing ho to apne sath 2 attested passport size photographs aur original CNIC le kar center pohnchein, aur test se 48 ghante pehle official helpline par call karein.",
  },
  {
    q: "Kya test center badla ja sakta hai?",
    a: "Roll slip jari hone ke baad aam taur par exam center tabdeel nahi hota. Sirf application submission ki aakhri tareekh tak portal par center edit ho sakta hai.",
  },
];

export function CommissionHubView({
  config,
  listings,
  total,
}: {
  config: CommissionConfig;
  listings: ListingSummary[];
  total: number;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "/" },
          { "@type": "ListItem", position: 2, name: "Commissions", item: "/commissions" },
          { "@type": "ListItem", position: 3, name: config.shortName, item: `/${config.slug}` },
        ],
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
    <div className="w-full max-w-5xl mx-auto px-4 md:px-8 pt-3 pb-24 md:pb-10 flex flex-col gap-6">
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        type="application/ld+json"
      />

      {/* Breadcrumbs & Synced Pulse */}
      <div className="flex flex-wrap items-center justify-between gap-y-2">
        <nav className="flex items-center gap-1.5 text-[12px] font-semibold text-on-surface-variant">
          <Link className="hover:text-primary flex items-center gap-1" href="/">
            <Home className="w-3.5 h-3.5" />
            <span>Home</span>
          </Link>
          <span className="text-outline-variant">/</span>
          <Link className="hover:text-primary" href="/commissions">
            Commissions
          </Link>
          <span className="text-outline-variant">/</span>
          <span className="text-primary">{config.shortName}</span>
        </nav>

        <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-surface-container-high text-primary text-[11px] font-semibold">
          <span className="w-2 h-2 rounded-full bg-primary" />
          <span>Official Portals Synced</span>
        </div>
      </div>

      {/* Civic Header Block */}
      <header className="flex flex-col gap-2">
        <h1 className="text-[24px] md:text-[32px] font-bold text-primary tracking-tight leading-tight">
          {config.shortName} Jobs 2026 – Online Apply, Roll Number Slip &amp; Results
        </h1>
        <p className="text-[14px] text-on-surface-variant">{config.description}</p>
        <div className="flex items-center gap-2 text-[12px] font-semibold text-on-surface-variant flex-wrap">
          <span className="text-on-surface">{total} Open Jobs</span>
          <span className="text-outline-variant">•</span>
          <a
            href={config.officialUrl}
            rel="noopener"
            target="_blank"
            className="text-primary hover:underline"
          >
            Official Site: {config.applyDomain}
          </a>
        </div>
      </header>

      {/* High-intent Alert Banner */}
      <section className="bg-secondary-container/30 rounded-xl p-4 shadow-sm">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-tertiary-fixed flex items-center justify-center flex-shrink-0 shadow-sm">
            <Megaphone className="w-5 h-5 text-tertiary" />
          </div>
          <div className="flex flex-col flex-1 min-w-0 gap-2">
            <div>
              <h2 className="text-[16px] md:text-[18px] font-semibold text-primary tracking-tight">
                Naye {config.shortName} Adverts aur Deadline ka Free Alert
              </h2>
              <p className="text-[14px] text-on-surface-variant mt-0.5">
                Nayi job aate hi aur aakhri tareekh se 2 din pehle email/push par baghair kisi fee ke paayein.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <AlertTriggerButton label="Free Alert Lagayein" variant="secondary" />
              <span className="text-[11px] font-semibold text-on-surface-variant flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-primary" />
                Zero spam · Sirf verified dates
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Testing Body Switcher */}
      <section className="flex flex-col gap-2">
        <span className="text-[12px] font-semibold text-on-surface-variant tracking-wider uppercase">
          Testing Bodies
        </span>
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {[
            { href: "/commissions", label: "All Commissions", active: config.slug === "commissions" },
            { href: "/nts", label: "NTS National", active: config.slug === "nts" },
            { href: "/ppsc", label: "PPSC Punjab", active: config.slug === "ppsc" },
            { href: "/fpsc", label: "FPSC Federal", active: config.slug === "fpsc" },
            { href: "/org/spsc", label: "SPSC Sindh", active: false },
            { href: "/org/kppsc", label: "KPPSC Khyber", active: false },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`flex-shrink-0 h-9 px-3.5 rounded-full text-[12px] font-semibold flex items-center transition-colors ${
                item.active
                  ? "bg-primary text-on-primary shadow-sm"
                  : "bg-surface-container-high text-on-surface hover:bg-secondary-fixed"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </div>
      </section>

      {/* Interactive Lifecycle Tracker + Real Listings */}
      <section className="flex flex-col gap-3">
        <div>
          <h2 className="text-[20px] font-semibold text-primary">
            Examination Lifecycle &amp; Open Posts
          </h2>
          <p className="text-[14px] text-on-surface-variant mt-0.5">
            Official portal (<span className="font-medium text-secondary">{config.applyDomain}</span>) se tasdeeq shuda listings.
          </p>
        </div>

        <CommissionLifecycleTabs
          commissionName={config.shortName}
          officialUrl={config.officialUrl}
          listings={listings}
        />
      </section>

      {/* 5-Step Online Apply Practical Guide */}
      <section className="bg-surface-container-low rounded-xl p-4 shadow-sm flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <ListChecks className="w-6 h-6 text-primary" />
          <h2 className="text-[20px] font-semibold text-primary">
            {config.shortName} Online Apply Kaise Karein?
          </h2>
        </div>
        <p className="text-[14px] text-on-surface-variant">
          5 aasan steps jin se aap baghair kisi agent ke mobile se apply kar sakte hain:
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {[
            {
              n: "1",
              t: "Challan Form download karein",
              d: "NBP, State Bank ya 1Link/JazzCash (PSID number) ke zariye fee ada karein.",
            },
            {
              n: "2",
              t: "Official portal par register karein",
              d: `${config.applyDomain} par ja kar apna CNIC aur Challan receipt details darj karein.`,
            },
            {
              n: "3",
              t: "Photo aur CNIC scan upload karein",
              d: "Tasveer aur CNIC ka size portal ki limit ke mutabiq rakhein.",
            },
            {
              n: "4",
              t: "Post aur Test Center muntakhib karein",
              d: "Apni qualification verify kar ke form finalize karein.",
            },
            {
              n: "5",
              t: "Application Summary PDF mehfooz karein",
              d: "Final screen par Application Number save karein jo roll slip ke waqt kaam aayega.",
            },
          ].map((s) => (
            <div key={s.n} className="flex items-start gap-3 bg-surface-container-lowest p-3 rounded-lg">
              <span className="w-6 h-6 rounded-full bg-primary text-on-primary text-[12px] font-semibold flex items-center justify-center flex-shrink-0">
                {s.n}
              </span>
              <div className="flex flex-col">
                <span className="text-[14px] font-semibold text-on-surface">{s.t}</span>
                <span className="text-[13px] text-on-surface-variant mt-0.5">{s.d}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Testing Agencies Directory */}
      <section className="flex flex-col gap-3">
        <div>
          <h2 className="text-[20px] font-semibold text-primary">Testing Agencies Directory</h2>
          <span className="text-[12px] font-semibold text-on-surface-variant">
            Pakistan ke tamaam public sector commissions
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {AGENCIES.map((a) => (
            <Link
              key={a.slug}
              href={a.slug}
              className="bg-surface-container-lowest p-3.5 rounded-xl shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow"
            >
              <div>
                <span className="text-[18px] font-semibold text-primary">{a.short}</span>
                <p className="text-[11px] font-semibold text-on-surface-variant mt-0.5">{a.full}</p>
              </div>
              <div className="mt-3 flex items-center justify-between text-[12px] font-semibold text-secondary">
                <span>View Hub</span>
                <ArrowUpRight className="w-4 h-4 text-primary" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* FAQs */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-primary" />
          <h2 className="text-[20px] font-semibold text-primary">
            {config.shortName} FAQs
          </h2>
        </div>
        <div className="flex flex-col gap-2">
          {FAQS.map((f, idx) => (
            <details
              key={f.q}
              open={idx === 0}
              className="group bg-surface-container-lowest rounded-xl p-3.5 shadow-sm"
            >
              <summary className="flex items-center justify-between cursor-pointer list-none select-none text-[14px] font-semibold text-on-surface">
                <span className="pr-2">{f.q}</span>
                <ChevronDown className="w-5 h-5 text-outline group-open:rotate-180 transition-transform flex-shrink-0" />
              </summary>
              <p className="mt-2 text-[14px] text-on-surface-variant">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Radical Honesty Notice */}
      <div className="p-4 rounded-xl bg-surface-container-low text-on-surface-variant text-[12px] leading-relaxed">
        <div className="flex items-center gap-1.5 font-semibold text-primary mb-1">
          <ShieldCheck className="w-4 h-4" />
          <span>Radical Honesty &amp; Civic Neutrality Notice</span>
        </div>
        <p>
          LastBell ek independent civic utility website hai. PPSC, NTS, FPSC ya kisi sarkari testing agency se koi commercial taaluq nahi. Hamesha official portal se roll slip aur challan receipt tasdeeq karein.
        </p>
      </div>

      {/* View All Link */}
      <div className="flex justify-center">
        <Link
          href="/jobs"
          className="text-[14px] font-semibold text-primary hover:underline inline-flex items-center gap-1"
        >
          <span>Sab active listings dekhein</span>
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
