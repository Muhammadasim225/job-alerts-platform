import Link from "next/link";
import {
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  HelpCircle,
  Home,
  Info,
  Megaphone,
  ShieldCheck,
} from "lucide-react";
import type { ListingSummary } from "@/lib/api/types";
import { AlertTriggerButton } from "@/components/alerts/AlertTriggerButton";
import { SidebarAlertBox } from "@/components/listing/SidebarAlertBox";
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
    <div className="w-full max-w-[1120px] mx-auto px-4 md:px-8 pt-4 pb-24 md:pb-12 flex flex-col gap-6">
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        type="application/ld+json"
      />

      {/* 1. TOP HEADER & BREADCRUMBS */}
      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-y-2">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-[12px] font-semibold text-on-surface-variant"
          >
            <Link className="hover:text-primary flex items-center gap-1" href="/">
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </Link>
            <span className="text-outline-variant">›</span>
            <Link className="hover:text-primary" href="/commissions">
              Commissions
            </Link>
            <span className="text-outline-variant">›</span>
            <span className="text-primary font-bold">{config.shortName}</span>
          </nav>

          <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-surface-container-high text-primary text-[11px] font-semibold">
            <span className="w-2 h-2 rounded-full bg-primary" />
            <span>Official Portals Synced</span>
          </div>
        </div>

        <header className="flex flex-col gap-2">
          <h1 className="text-[24px] md:text-[30px] font-bold text-primary-container tracking-tight leading-tight">
            {config.shortName} Jobs 2026 – Online Apply, Roll Number Slip &amp; Result
          </h1>
          <p className="text-[14px] text-on-surface-variant max-w-2xl">{config.description}</p>
          <div className="flex flex-wrap items-center gap-3 text-[13px] font-medium text-on-surface-variant pt-1">
            <span className="inline-flex items-center gap-1.5 text-primary font-semibold">
              <ShieldCheck className="w-4 h-4 text-primary-container" />
              <span>Verified Civic Feed</span>
            </span>
            <span className="text-outline-variant">·</span>
            <span className="font-mono font-semibold text-on-surface">{total} open jobs</span>
            <span className="text-outline-variant">·</span>
            <a
              href={config.officialUrl}
              rel="noopener"
              target="_blank"
              className="text-primary hover:underline inline-flex items-center gap-1"
            >
              <span>Official Site: {config.applyDomain}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </header>

        {/* Quick Testing Body Switcher */}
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
                  ? "bg-primary-container text-on-primary shadow-sm"
                  : "bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container-high hover:text-primary border border-outline-variant/25"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </div>

        {/* Inline Alert Banner */}
        <div className="bg-surface-container-low rounded-xl p-4 md:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm border border-outline-variant/20">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-lg bg-tertiary-fixed flex items-center justify-center shrink-0">
              <Megaphone className="w-5 h-5 text-on-tertiary-fixed-variant" />
            </div>
            <div>
              <p className="text-[15px] md:text-[16px] font-bold text-on-surface">
                Naye {config.shortName} advert, roll slip aur result ka free alert
              </p>
              <p className="text-[13px] text-on-surface-variant">
                Email ya Web Push par barwaqt ittila hasil karein — bilkul muft, zero spam.
              </p>
            </div>
          </div>
          <AlertTriggerButton label="Alert Lagayein" variant="secondary" />
        </div>
      </section>

      {/* 2. TWO-COLUMN DESKTOP POWER LAYOUT (8/4 Split) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-6 min-w-0">
          {/* Boxed 5-Step Online Apply Guide */}
          <section className="bg-surface-container-lowest rounded-xl p-5 md:p-6 shadow-sm border border-outline-variant/20">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-primary-container">
                  Step-by-Step Guide
                </span>
                <h2 className="text-[18px] md:text-[20px] font-bold text-on-surface mt-0.5">
                  {config.shortName} Online Apply Kaise Karein? (5 Aasan Marahil)
                </h2>
              </div>
              <svg
                aria-hidden="true"
                className="w-11 h-11 text-primary-container shrink-0 hidden sm:block"
                fill="none"
                viewBox="0 0 48 48"
              >
                <circle
                  cx="24"
                  cy="24"
                  r="20"
                  stroke="currentColor"
                  strokeOpacity="0.15"
                  strokeWidth="4"
                />
                <circle
                  cx="24"
                  cy="24"
                  r="20"
                  stroke="currentColor"
                  strokeDasharray="125.6"
                  strokeDashoffset="25"
                  strokeLinecap="round"
                  strokeWidth="4"
                  transform="rotate(-90 24 24)"
                />
                <text
                  fill="currentColor"
                  fontSize="12"
                  fontWeight="700"
                  textAnchor="middle"
                  x="24"
                  y="28"
                >
                  5/5
                </text>
              </svg>
            </div>

            <ol className="grid grid-cols-1 sm:grid-cols-5 gap-3 mb-5">
              {[
                "Official portal par account banayein",
                "PSID / 1Link challan fee jama karein",
                "CNIC aur documents scan upload karein",
                "Form submit kar ke tracking number save karein",
                "Roll number slip aur test date ka wait karein",
              ].map((stepText, idx) => (
                <li
                  key={stepText}
                  className="bg-surface-container-low rounded-lg p-3 flex flex-col gap-1.5"
                >
                  <span className="w-7 h-7 rounded-full bg-primary-container text-on-primary font-mono text-[13px] font-bold flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <p className="text-[13px] text-on-surface font-medium leading-snug mt-0.5">
                    {stepText}
                  </p>
                </li>
              ))}
            </ol>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={config.officialUrl}
                rel="noopener"
                target="_blank"
                className="inline-flex items-center justify-center gap-1.5 px-4 h-10 rounded-lg bg-surface-container text-primary-container text-[13px] font-semibold hover:bg-primary-fixed transition-colors"
              >
                <span>Official {config.shortName} Portal ↗</span>
              </a>
              <Link
                href="/jobs"
                className="inline-flex items-center justify-center gap-1.5 px-4 h-10 rounded-lg bg-surface-container text-primary-container text-[13px] font-semibold hover:bg-primary-fixed transition-colors"
              >
                <span>All Open Vacancies →</span>
              </Link>
            </div>
          </section>

          {/* Interactive Lifecycle Tracker + Real Listings */}
          <section className="flex flex-col gap-3">
            <div>
              <h2 className="text-[19px] md:text-[20px] font-bold text-on-surface">
                Examination Lifecycle &amp; Open Posts
              </h2>
              <p className="text-[13px] text-on-surface-variant mt-0.5">
                Official portal (<span className="font-medium text-secondary">{config.applyDomain}</span>) se tasdeeq shuda listings.
              </p>
            </div>

            <CommissionLifecycleTabs
              commissionName={config.shortName}
              officialUrl={config.officialUrl}
              listings={listings}
            />
          </section>

          {/* Testing Agencies Directory */}
          <section className="flex flex-col gap-3">
            <div>
              <h2 className="text-[19px] md:text-[20px] font-bold text-on-surface">
                Testing Agencies Directory
              </h2>
              <span className="text-[12px] font-semibold text-on-surface-variant">
                Pakistan ke tamaam public sector commissions
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {AGENCIES.map((a) => (
                <Link
                  key={a.slug}
                  href={a.slug}
                  className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant/20 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow"
                >
                  <div>
                    <span className="text-[18px] font-bold text-primary">{a.short}</span>
                    <p className="text-[11px] font-semibold text-on-surface-variant mt-0.5">
                      {a.full}
                    </p>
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
              <h2 className="text-[19px] md:text-[20px] font-bold text-on-surface">
                Aksar Pooche Jane Wale Sawalat ({config.shortName} FAQs)
              </h2>
            </div>
            <div className="flex flex-col gap-2">
              {FAQS.map((f, idx) => (
                <details
                  key={f.q}
                  open={idx === 0}
                  className="group bg-surface-container-lowest rounded-xl border border-outline-variant/20 p-4 shadow-sm"
                >
                  <summary className="flex items-center justify-between cursor-pointer list-none select-none text-[14px] font-bold text-on-surface">
                    <span className="pr-2">{f.q}</span>
                    <ChevronDown className="w-5 h-5 text-outline group-open:rotate-180 transition-transform flex-shrink-0" />
                  </summary>
                  <p className="mt-2.5 text-[13px] text-on-surface-variant leading-relaxed">
                    {f.a}
                  </p>
                </details>
              ))}
            </div>
          </section>
        </div>

        {/* RIGHT STICKY SIDEBAR (4 cols) */}
        <aside className="lg:col-span-4 flex flex-col gap-5 lg:sticky lg:top-20">
          {/* Commission Job Alert Card */}
          <SidebarAlertBox orgLabel={config.shortName} cityLabel="Commissions" />

          {/* Related Commissions Card */}
          <div className="bg-surface-container-lowest rounded-xl p-5 border border-outline-variant/20 shadow-sm">
            <h3 className="text-[16px] font-bold text-on-surface mb-3">Related Commissions</h3>
            <ul className="flex flex-col gap-1">
              {AGENCIES.map((a) => (
                <li key={a.slug}>
                  <Link
                    href={a.slug}
                    className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-surface-container-low transition-colors"
                  >
                    <span className="text-[13px] font-semibold text-on-surface">
                      {a.short} ({a.full.split(" ")[0]})
                    </span>
                    <ChevronRight className="w-4 h-4 text-primary-container" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Radical Honesty Disclaimer Box */}
          <div className="bg-surface-container-low rounded-xl p-4 border border-outline-variant/20">
            <div className="flex items-start gap-2.5">
              <Info className="w-5 h-5 text-primary-container shrink-0 mt-0.5" />
              <div>
                <h4 className="text-[13px] font-bold text-on-surface mb-1">
                  Radical Honesty Disclaimer
                </h4>
                <p className="text-[12px] text-on-surface-variant leading-relaxed">
                  LastBell ek independent civic utility hai, kisi sarkari idare ya {config.shortName} se commercial taaluq nahi. Hamesha official advert aur portal se tasdeeq karein.
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
