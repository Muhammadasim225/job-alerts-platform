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
} from "lucide-react";
import type { ListingSummary } from "@/lib/api/types";
import { AlertTriggerButton } from "@/components/alerts/AlertTriggerButton";
import { SidebarAlertBox } from "@/components/listing/SidebarAlertBox";
import { CommissionLifecycleTabs } from "./CommissionLifecycleTabs";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://lastbell.pk";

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
    a: "Roll number slip ki tareekh har test aur advert ke mutabiq mukhtalif hoti hai. Apni slip ke liye mutaliqa commission ke official portal par apna CNIC darj kar ke check karein.",
  },
  {
    q: "NTS aur PPSC ka challan online JazzCash / 1Link se pay ho sakta hai?",
    a: "Fee ada karne ka tareeqa har advert mein likha hota hai. Challan par di gayi hidayat ke mutabiq adaigi karein aur official advert ya portal se confirm karein.",
  },
  {
    q: "Roll number slip par tasveer ya naam ghalat ho to kya karein?",
    a: "Slip par koi ghalti ho to test se pehle foran mutaliqa commission ki official helpline ya portal se rabta karein aur apna original CNIC sath rakhein.",
  },
  {
    q: "Kya test center badla ja sakta hai?",
    a: "Center tabdeeli ki policy har commission ki mukhtalif hoti hai. Official advert ya portal par di gayi hidayat se confirm karein.",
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
        itemListElement:
          config.slug === "commissions"
            ? [
                { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
                {
                  "@type": "ListItem",
                  position: 2,
                  name: "Commissions",
                  item: `${SITE_URL}/commissions`,
                },
              ]
            : [
                { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
                {
                  "@type": "ListItem",
                  position: 2,
                  name: "Commissions",
                  item: `${SITE_URL}/commissions`,
                },
                {
                  "@type": "ListItem",
                  position: 3,
                  name: config.shortName,
                  item: `${SITE_URL}/${config.slug}`,
                },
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
    <div className="w-full max-w-[1140px] mx-auto px-4 md:px-8 pt-4 pb-24 md:pb-12 flex flex-col gap-6">
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        type="application/ld+json"
      />

      {/* 1. TOP HEADER & BREADCRUMBS */}
      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-y-2">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-[14px] font-semibold text-on-surface-variant"
          >
            <Link className="hover:text-primary flex items-center gap-1" href="/">
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </Link>
            <span className="text-on-surface-variant">›</span>
            <Link className="hover:text-primary" href="/commissions">
              Commissions
            </Link>
            {config.slug !== "commissions" && (
              <>
                <span className="text-on-surface-variant">›</span>
                <span className="text-primary font-bold">{config.shortName}</span>
              </>
            )}
          </nav>
        </div>

        <header className="flex flex-col gap-2">
          <h1 className="text-[24px] md:text-[30px] font-bold text-ink tracking-tight leading-tight">
            {config.shortName} Jobs 2026 – Online Apply, Roll Number Slip &amp; Result
          </h1>
          <p className="text-[14px] text-on-surface-variant max-w-2xl">{config.description}</p>
          <div className="flex flex-wrap items-center gap-3 text-[14px] font-medium text-on-surface-variant pt-1">
            <span className="tabular-nums font-semibold text-on-surface">{total} open jobs</span>
            {config.officialUrl && (
              <>
                <span className="text-on-surface-variant">·</span>
                <a
                  href={config.officialUrl}
                  rel="noopener"
                  target="_blank"
                  className="text-primary hover:underline inline-flex items-center gap-1 min-h-6"
                >
                  <span>Official Site: {config.applyDomain}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </>
            )}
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
              className={`flex-shrink-0 h-11 px-4 rounded-full text-[14px] font-semibold flex items-center transition-colors ${
                item.active
                  ? "bg-primary text-on-primary"
                  : "bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container-low hover:text-primary border border-outline-variant"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </div>

        {/* Inline Alert Banner */}
        <div className="bg-surface-container-low rounded-lg p-4 md:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-outline-variant">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-lg bg-primary-fixed flex items-center justify-center shrink-0">
              <Megaphone className="w-5 h-5 text-on-primary-fixed" />
            </div>
            <div>
              <p className="text-[16px] md:text-[16px] font-bold text-on-surface">
                Naye {config.shortName} advert, roll slip aur result ka free alert
              </p>
              <p className="text-[14px] text-on-surface-variant">
                Email ya Web Push par barwaqt ittila hasil karein. Bilkul muft.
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
          <section className="bg-surface-container-lowest rounded-lg p-5 md:p-6 border border-outline-variant">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <span className="text-[14px] font-bold uppercase tracking-wider text-primary-container">
                  Step-by-Step Guide
                </span>
                <h2 className="text-[18px] md:text-[20px] font-bold text-on-surface mt-1">
                  {config.shortName} Online Apply Kaise Karein? (5 Aasan Marahil)
                </h2>
              </div>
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
                  className="flex flex-col gap-2 border-t border-outline-variant pt-3"
                >
                  <span className="w-7 h-7 rounded-full bg-primary text-on-primary tabular-nums text-[14px] font-bold flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <p className="text-[14px] text-on-surface font-medium leading-snug mt-1">
                    {stepText}
                  </p>
                </li>
              ))}
            </ol>

            <div className="flex flex-wrap items-center gap-3">
              {config.officialUrl && (
                <a
                  href={config.officialUrl}
                  rel="noopener"
                  target="_blank"
                  className="inline-flex items-center justify-center gap-2 px-4 h-11 rounded-lg bg-surface-container text-primary-container text-[14px] font-semibold hover:bg-primary-fixed transition-colors"
                >
                  <span>Official {config.shortName} Portal ↗</span>
                </a>
              )}
              <Link
                href="/jobs"
                className="inline-flex items-center justify-center gap-2 px-4 h-11 rounded-lg bg-surface-container text-primary-container text-[14px] font-semibold hover:bg-primary-fixed transition-colors"
              >
                <span>All Open Vacancies →</span>
              </Link>
            </div>
          </section>

          {/* Interactive Lifecycle Tracker + Real Listings */}
          <section className="flex flex-col gap-3">
            <div>
              <h2 className="text-[20px] font-bold text-on-surface">
                Examination Lifecycle &amp; Open Posts
              </h2>
              <p className="text-[14px] text-on-surface-variant mt-1">
                Har listing ke sath official source link diya gaya hai.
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
              <h2 className="text-[20px] font-bold text-on-surface">
                Testing Agencies Directory
              </h2>
              <span className="text-[14px] font-semibold text-on-surface-variant">
                Pakistan ke tamaam public sector commissions
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {AGENCIES.map((a) => (
                <Link
                  key={a.slug}
                  href={a.slug}
                  className="bg-surface-container-lowest p-4 rounded-lg border border-outline-variant flex flex-col justify-between"
                >
                  <div>
                    <span className="text-[18px] font-bold text-primary">{a.short}</span>
                    <p className="text-[14px] font-semibold text-on-surface-variant mt-1">
                      {a.full}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-[14px] font-semibold text-primary">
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
              <h2 className="text-[20px] font-bold text-on-surface">
                Aksar Pooche Jane Wale Sawalat ({config.shortName} FAQs)
              </h2>
            </div>
            <div className="flex flex-col gap-2">
              {FAQS.map((f, idx) => (
                <details
                  key={f.q}
                  open={idx === 0}
                  className="group bg-surface-container-lowest rounded-lg border border-outline-variant p-4"
                >
                  <summary className="flex items-center justify-between cursor-pointer list-none select-none text-[14px] font-bold text-on-surface">
                    <span className="pr-2">{f.q}</span>
                    <ChevronDown className="w-5 h-5 text-on-surface-variant group-open:rotate-180 transition-transform flex-shrink-0" />
                  </summary>
                  <p className="mt-3 text-[14px] text-on-surface-variant leading-relaxed">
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
          <div className="bg-surface-container-lowest rounded-lg p-5 border border-outline-variant">
            <h3 className="text-[16px] font-bold text-on-surface mb-3">Related Commissions</h3>
            <ul className="flex flex-col gap-1">
              {AGENCIES.map((a) => (
                <li key={a.slug}>
                  <Link
                    href={a.slug}
                    className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-surface-container-low transition-colors"
                  >
                    <span className="text-[14px] font-semibold text-on-surface">
                      {a.short} ({a.full.split(" ")[0]})
                    </span>
                    <ChevronRight className="w-4 h-4 text-primary-container" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Disclaimer Box */}
          <div className="bg-surface-container-low rounded-lg p-4 border border-outline-variant">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-primary-container shrink-0 mt-1" />
              <div>
                <h4 className="text-[14px] font-bold text-on-surface mb-1">
                  Ahem Note
                </h4>
                <p className="text-[14px] text-on-surface-variant leading-relaxed">
                  DeadlineBell ek independent website hai, kisi sarkari idare se taaluq nahi. Hamesha official advert se confirm karein.
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
