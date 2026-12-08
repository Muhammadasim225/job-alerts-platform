"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  BellRing,
  Building2,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  ExternalLink,
  HelpCircle,
  Home,
  Search,
  Share2,
  ShieldCheck,
} from "lucide-react";
import type { ListingSummary } from "@/lib/api/types";
import { formatFullDate } from "@/lib/domain/dates";
import { ListingCard } from "@/components/listing/ListingCard";
import { AlertTriggerButton } from "@/components/alerts/AlertTriggerButton";
import { SidebarAlertBox } from "@/components/listing/SidebarAlertBox";

type OrgFilter = "all" | "nadra" | "army" | "fia" | "wapda" | "mod";

const OFFICIAL_PORTALS = [
  { name: "NADRA", portalLabel: "careers.nadra.gov.pk", portalUrl: "https://careers.nadra.gov.pk" },
  { name: "Pak Army", portalLabel: "joinpakarmy.gov.pk", portalUrl: "https://joinpakarmy.gov.pk" },
  { name: "FIA", portalLabel: "fia.gov.pk", portalUrl: "https://fia.gov.pk" },
  { name: "WAPDA", portalLabel: "wapda.gov.pk", portalUrl: "https://wapda.gov.pk" },
];

const REGISTRATION_STEPS = [
  {
    step: "01",
    title: "Advert Verify Karein",
    body: "Newspaper advert ko idare ki official .gov.pk domain se match karein aur apni taleem aur umar ki sharaait advert se confirm karein.",
  },
  {
    step: "02",
    title: "Fee Sirf Official Tareeqe Se",
    body: "Fee sirf us tareeqe se ada karein jo official advert mein darj ho, aur receipt mehfooz rakhein.",
  },
  {
    step: "03",
    title: "Official Portal Par Apply Karein",
    body: "Official portal par apni tafseel darj karein aur form submit karne se pehle tamam maloomat dobara check karein.",
  },
  {
    step: "04",
    title: "Roll No Slip Sirf Official Portal Se",
    body: "Roll number slip aur test ki tareekh sirf official portal ya official advert se hasil karein. Kisi agent ko fee na dein.",
  },
];

const FAQS = [
  {
    q: "NADRA, FIA ya Pak Army ki bharti ki tafseel kahan se milegi?",
    a: "Har bharti ki mukammal tafseel. Taleem, umar, fee aur aakhri tareekh. Us idare ke official advert mein darj hoti hai. Neeche di gayi listing par click kar ke official source link se confirm karein.",
  },
  {
    q: "Kya female candidates apply kar sakti hain?",
    a: "Female eligibility har post ke liye mukhtalif hoti hai aur official advert mein darj hoti hai. Listing ki tafseel mein gender ki shart check karein.",
  },
  {
    q: "Age relaxation ya quota ke usool kya hain?",
    a: "Age relaxation aur quota ke usool har idare aur har advert ke liye mukhtalif hote hain. Ye sirf official advert se confirm kiye ja sakte hain.",
  },
  {
    q: "Fee kis ko ada karni hai?",
    a: "Fee sirf us bank ya tareeqe se ada karein jo official advert mein darj ho. Kisi agent ya ghair-sarkari shakhs ko fee na dein.",
  },
];

/** Match on the listing's org/source fields. Never on title substrings. */
function orgHay(item: ListingSummary): string {
  return [item.org?.slug ?? "", item.org?.name ?? "", item.organization ?? "", item.source]
    .join(" ")
    .toLowerCase();
}

/**
 * Federal Organizations Jobs 2026 Hub (NADRA, Pak Army, FIA & WAPDA).
 */
export function FederalOrgsHubView({
  listings,
  total,
  lastChecked,
}: {
  listings: ListingSummary[];
  total: number;
  lastChecked?: string | null;
}) {
  const [query, setQuery] = useState("");
  const [orgFilter, setOrgFilter] = useState<OrgFilter>("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return listings.filter((item) => {
      const hay = orgHay(item);
      if (orgFilter === "nadra" && !hay.includes("nadra")) return false;
      if (
        orgFilter === "army" &&
        !hay.includes("army") &&
        !hay.includes("pma") &&
        !hay.includes("armed") &&
        !hay.includes("ghq")
      ) {
        return false;
      }
      if (orgFilter === "fia" && !hay.includes("fia") && !hay.includes("investigation")) {
        return false;
      }
      if (orgFilter === "wapda" && !hay.includes("wapda") && !hay.includes("power")) {
        return false;
      }
      if (
        orgFilter === "mod" &&
        !hay.includes("defence") &&
        !hay.includes("defense") &&
        !hay.includes("mod")
      ) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        item.title,
        item.organization ?? "",
        item.external_id,
        ...item.cities,
        ...item.provinces,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [listings, query, orgFilter]);

  const orgTabs: { id: OrgFilter; label: string }[] = [
    { id: "all", label: `All Federal Idare (${listings.length})` },
    { id: "nadra", label: "NADRA" },
    { id: "army", label: "Pak Army / Armed Forces" },
    { id: "fia", label: "FIA" },
    { id: "wapda", label: "WAPDA" },
    { id: "mod", label: "Ministry of Defence (MoD)" },
  ];

  const whatsappUrl =
    "https://api.whatsapp.com/send?text=" +
    encodeURIComponent(
      "NADRA, FIA aur Pak Army 2026 recruitment advert aur direct online registration LastBell par check karein: https://lastbell.pk/idare"
    );

  const lastCheckedDate = lastChecked ? formatFullDate(lastChecked) : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://lastbell.pk/" },
          { "@type": "ListItem", position: 2, name: "Idare", item: "https://lastbell.pk/idare" },
          {
            "@type": "ListItem",
            position: 3,
            name: "Federal Organizations Jobs 2026",
            item: "https://lastbell.pk/idare",
          },
        ],
      },
      {
        "@type": "HowTo",
        name: "Official Registration & Verification Steps",
        step: REGISTRATION_STEPS.map((s, idx) => ({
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
            <Link href="/idare" className="hover:text-primary transition-colors">
              Idare (Organizations)
            </Link>
          </li>
          <li>
            <ChevronRight className="w-3.5 h-3.5 text-on-surface-variant" />
          </li>
          <li aria-current="page" className="text-primary font-bold truncate">
            NADRA, FIA &amp; Armed Forces Hub 2026
          </li>
        </ol>
      </nav>

      {/* Header */}
      <header className="flex flex-col gap-2">
        <h1 className="text-[24px] md:text-[30px] font-bold text-[#0B3F5C] tracking-tight leading-tight">
          Federal Organizations Jobs 2026 – NADRA, FIA &amp; Pak Army Online Registration &amp;
          Recruitment
        </h1>
        <p className="text-[16px] text-on-surface-variant leading-relaxed">
          Federal idaron ki latest bharti listings aur un ke official portals ke links. Har
          listing ki tafseel, aakhri tareekh aur sharaait official advert se confirm karein.
        </p>
        <p className="tabular-nums text-[14px] text-on-surface-variant">
          {total > 0 ? `${total} open posts` : "Is waqt koi open post nahi"}
          {lastCheckedDate ? ` · Last checked ${lastCheckedDate}` : ""}
        </p>
      </header>

      {/* Main Two-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Main Column */}
        <div className="lg:col-span-8 flex flex-col gap-6 min-w-0">
          {/* Official Portals */}
          <section aria-label="Official Portals" className="flex flex-col gap-3">
            <h2 className="text-[20px] font-semibold text-on-surface flex items-center gap-2">
              <Building2 className="w-5 h-5 text-primary" />
              <span>Official Portals</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {OFFICIAL_PORTALS.map((portal) => (
                <a
                  key={portal.name}
                  href={portal.portalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-surface-container-lowest p-4 rounded-lg border border-surface-container flex items-center justify-between gap-2 hover:bg-surface-container transition-colors"
                >
                  <span className="text-[14px] font-bold text-on-surface">{portal.name}</span>
                  <span className="text-[14px] font-semibold text-primary inline-flex items-center gap-1">
                    <span>{portal.portalLabel}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </span>
                </a>
              ))}
            </div>
          </section>

          {/* Search + Org Tabs + Feed */}
          <section aria-label="Federal Listings" className="flex flex-col gap-4">
            <div className="bg-surface-container-lowest p-4 md:p-5 rounded-lg flex flex-col gap-4 border border-surface-container">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Idara ya post talash karein (e.g. NADRA Junior Executive, PMA, FIA ASI, WAPDA)..."
                  className="w-full h-11 pl-10 pr-4 rounded-lg bg-surface-container-low text-on-surface text-[14px] placeholder:text-on-surface-variant focus:outline-none focus:ring-2 focus:ring-primary-container transition-all"
                />
              </div>
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                {orgTabs.map((tab) => {
                  const active = orgFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setOrgFilter(tab.id)}
                      className={`px-4 h-11 min-h-[44px] rounded-full text-[14px] font-semibold whitespace-nowrap shrink-0 transition-colors flex items-center gap-2 ${
                        active
                          ? "bg-primary text-on-primary"
                          : "bg-surface-container-low text-on-surface-variant hover:text-on-surface hover:bg-surface-container"
                      }`}
                    >
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <h2 className="text-[20px] font-semibold text-on-surface">
              Federal Recruitment Opportunities ({filtered.length})
            </h2>

            {filtered.length === 0 ? (
              <div className="bg-surface-container-lowest p-6 rounded-lg border border-surface-container text-center flex flex-col items-center gap-3">
                <p className="text-[14px] text-on-surface-variant">
                  Is waqt muntakhib federal idare mein koi matching live listing database mein
                  nahi mili.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      setOrgFilter("all");
                    }}
                    className="px-4 h-11 min-h-[44px] rounded-lg bg-surface-container text-primary text-[14px] font-semibold hover:bg-surface-container-low transition-colors"
                  >
                    Reset Filters
                  </button>
                  <AlertTriggerButton label="Federal Jobs Alert Lagayein" variant="hero" />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filtered.map((item) => (
                  <ListingCard key={item.id} item={item} />
                ))}
              </div>
            )}
          </section>

          {/* Retention Hook Card */}
          <section className="bg-surface-container-lowest rounded-lg p-5 md:p-6 border border-surface-container flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-full bg-surface-container text-primary flex items-center justify-center shrink-0">
                <BellRing className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-[18px] font-bold text-on-surface">
                  NADRA, Pak Army ya FIA ki kisi bharti ka intezar kar rahe hain?
                </h3>
                <p className="text-[14px] text-on-surface-variant mt-1 leading-relaxed">
                  Naya advert aate hi free alert paayein.
                </p>
              </div>
            </div>
            <div className="shrink-0">
              <AlertTriggerButton label="Free Idara Alert Lagayein" variant="hero" />
            </div>
          </section>

          {/* 4-Step Official Registration & Verification */}
          <section className="bg-surface-container-lowest rounded-lg p-5 md:p-6 border border-surface-container flex flex-col gap-4">
            <div>
              <h2 className="text-[20px] font-semibold text-on-surface flex items-center gap-2">
                <ClipboardCheck className="w-5 h-5 text-primary" />
                <span>Official Registration &amp; Verification Steps</span>
              </h2>
              <p className="text-[14px] text-on-surface-variant mt-1">
                Fake agents aur bogus fee slips se bachne ke liye is checklist ko follow karein.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {REGISTRATION_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="p-4 bg-surface-container-low rounded-lg flex flex-col gap-2"
                >
                  <span className="tabular-nums text-[16px] font-bold text-primary">
                    {item.step}
                  </span>
                  <h3 className="text-[14px] font-semibold text-on-surface">{item.title}</h3>
                  <p className="text-[14px] text-on-surface-variant leading-relaxed">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right Sticky Sidebar */}
        <aside className="lg:col-span-4 flex flex-col gap-5 lg:sticky lg:top-20">
          <SidebarAlertBox orgLabel="NADRA, FIA & Pak Army" cityLabel="All Pakistan" />

          {/* WhatsApp Study Group Share */}
          <div className="bg-surface-container-lowest p-5 rounded-lg border border-surface-container space-y-3">
            <h3 className="text-[18px] font-bold text-on-surface">Share with Study Groups</h3>
            <p className="text-[14px] text-on-surface-variant leading-relaxed">
              Apne WhatsApp groups aur dostoun ko official links forward karein taake koi
              aspirant fake agents ke hath na lagay.
            </p>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full h-11 bg-primary text-on-primary rounded-lg text-[14px] font-semibold flex items-center justify-center gap-2 hover:bg-ink transition-colors"
            >
              <Share2 className="w-4 h-4" />
              <span>WhatsApp par Share Karein</span>
            </a>
          </div>

          {/* Candidate FAQs Accordion */}
          <div className="bg-surface-container-lowest p-5 rounded-lg border border-surface-container space-y-3">
            <h3 className="text-[18px] font-bold text-on-surface flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-primary" />
              <span>Ahem Sawalat (FAQ)</span>
            </h3>
            <div className="space-y-2">
              {FAQS.map((item) => (
                <details
                  key={item.q}
                  className="group bg-surface-container-low rounded-lg p-3 open:bg-surface-container transition-colors"
                >
                  <summary className="text-[14px] font-bold text-on-surface cursor-pointer list-none flex items-center justify-between gap-2">
                    <span>{item.q}</span>
                    <ChevronDown className="w-4 h-4 text-on-surface-variant shrink-0 transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="mt-2 pt-2 border-t border-surface-container-high text-[14px] text-on-surface-variant leading-relaxed">
                    {item.a}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {/* Disclaimer */}
      <p className="pt-3 mt-1 border-t border-[#E2E8F0] text-[14px] text-on-surface-variant leading-relaxed flex items-start gap-2">
        <ShieldCheck className="w-4 h-4 text-primary shrink-0 mt-1" />
        <span>
          LastBell ek independent website hai, kisi sarkari idare se taaluq nahi. Hamesha
          official advert se confirm karein.
        </span>
      </p>

      {/* Mobile Sticky Bottom Alert Hook Bar */}
      <aside className="md:hidden fixed bottom-16 left-0 right-0 z-30 bg-[#FFFFFF] border-t border-[#E2E8F0] px-4 py-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <BellRing className="w-4 h-4 text-[#F59E0B] shrink-0" />
          <span className="text-[14px] text-on-surface truncate">
            Bharti aate hi alert payein
          </span>
        </div>
        <AlertTriggerButton label="Alert On Karein" variant="secondary" />
      </aside>
    </div>
  );
}
