"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  BellRing,
  ChevronDown,
  ChevronRight,
  Filter,
  HelpCircle,
  Home,
  Share2,
  ShieldCheck,
} from "lucide-react";
import type { ListingSummary } from "@/lib/api/types";
import { daysLeftPkt, formatFullDate } from "@/lib/domain/dates";
import { ListingCard } from "@/components/listing/ListingCard";
import { AlertTriggerButton } from "@/components/alerts/AlertTriggerButton";
import { SidebarAlertBox } from "@/components/listing/SidebarAlertBox";

type TimeWindow = "all" | "today" | "48h" | "week";
type Discipline = "all" | "federal_police" | "health" | "commissions" | "admissions";

const DEADLINE_FAQS = [
  {
    q: "Agar aakhri din Sunday ya public holiday ho tou?",
    a: "Official advert mein darj aakhri tareekh hi final hoti hai. Portal us tareekh par advert ke mutabiq band hota hai. Exact waqt ke liye official advert dekhein.",
  },
  {
    q: "Kya challan aakhri din jama karwaya ja sakta hai?",
    a: "Challan jama karwane ki aakhri tareekh aur tareeqa official advert mein darj hota hai. Bank counter ki timing bank par munhasir hoti hai, is liye challan aakhri din se pehle jama karwayein.",
  },
  {
    q: "Late fee submit karne se roll number slip aati hai?",
    a: "Late fee ya late submission ke usool har idare ke mukhtalif hote hain aur official advert mein darj hote hain. Roll number slip sirf official portal se hasil karein.",
  },
];

/** Match on the listing's org/source/kind fields. Never on title substrings. */
function orgHay(item: ListingSummary): string {
  return [item.org?.slug ?? "", item.org?.name ?? "", item.organization ?? "", item.source]
    .join(" ")
    .toLowerCase();
}

function matchesDiscipline(item: ListingSummary, discipline: Discipline): boolean {
  if (discipline === "all") return true;
  const hay = orgHay(item);
  if (discipline === "admissions") {
    return (
      item.kind === "admission" ||
      hay.includes("admission") ||
      hay.includes("university") ||
      hay.includes("aiou")
    );
  }
  if (discipline === "health") {
    return (
      hay.includes("health") ||
      hay.includes("nurse") ||
      hay.includes("nursing") ||
      hay.includes("nicvd") ||
      hay.includes("medical") ||
      hay.includes("doctor") ||
      hay.includes("hospital")
    );
  }
  if (discipline === "commissions") {
    return ["fpsc", "ppsc", "spsc", "kppsc", "bpsc", "nts", "pts"].some((s) =>
      hay.includes(s)
    );
  }
  // federal_police
  return ["police", "nadra", "fia", "army", "wapda", "federal"].some((s) => hay.includes(s));
}

/**
 * Closing Soon – Govt Jobs & Admissions Deadlines Hub (Next 7 Days).
 */
export function ClosingSoonView({
  listings,
  lastChecked,
}: {
  listings: ListingSummary[];
  lastChecked?: string | null;
}) {
  const [timeWindow, setTimeWindow] = useState<TimeWindow>("all");
  const [discipline, setDiscipline] = useState<Discipline>("all");
  const [query, setQuery] = useState("");

  let todayCount = 0;
  let criticalCount = 0;
  let weekCount = 0;
  for (const item of listings) {
    const d = daysLeftPkt(item.last_date, item.days_left);
    if (d === 0) todayCount++;
    else if (d !== null && d >= 1 && d <= 3) criticalCount++;
    else if (d !== null && d >= 4 && d <= 7) weekCount++;
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return listings.filter((item) => {
      const d = daysLeftPkt(item.last_date, item.days_left);
      if (timeWindow === "today" && d !== 0) return false;
      if (timeWindow === "48h" && (d === null || d < 1 || d > 2)) return false;
      if (timeWindow === "week" && (d === null || d < 3 || d > 7)) return false;
      if (!matchesDiscipline(item, discipline)) return false;
      if (!q) return true;
      const hay = [
        item.title,
        item.organization ?? "",
        item.external_id,
        ...item.cities,
        ...item.provinces,
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [listings, timeWindow, discipline, query]);

  const timeTabs: { id: TimeWindow; label: string }[] = [
    { id: "all", label: `All Urgent (${listings.length})` },
    { id: "today", label: `Aaj Aakhri Din (${todayCount})` },
    { id: "48h", label: `24-48 Ghante (${criticalCount})` },
    { id: "week", label: `Is Hafte (${weekCount})` },
  ];

  const disciplineTabs: { id: Discipline; label: string }[] = [
    { id: "all", label: "All Categories" },
    { id: "federal_police", label: "Federal & Police" },
    { id: "health", label: "Health & Nursing" },
    { id: "commissions", label: "Commissions & Tests" },
    { id: "admissions", label: "University Admissions" },
  ];

  const whatsappUrl =
    "https://api.whatsapp.com/send?text=" +
    encodeURIComponent(
      "Aakhri tareekhein (Closing Soon) – Govt Jobs & Admissions Deadlines next 7 days on DeadlineBell Pakistan: https://lastbell.pk/closing-soon"
    );

  const lastCheckedDate = lastChecked ? formatFullDate(lastChecked) : null;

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
            name: "Closing Soon (Aakhri Tareekhein)",
            item: "https://lastbell.pk/closing-soon",
          },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: DEADLINE_FAQS.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };

  return (
    <div className="w-full max-w-[1140px] mx-auto px-4 md:px-8 pb-8 md:pb-14 flex flex-col gap-6">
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
          <li aria-current="page" className="text-primary font-bold">
            Closing Soon (Aakhri Tareekhein)
          </li>
        </ol>
      </nav>

      {/* Header */}
      <header className="flex flex-col gap-2">
        <h1 className="text-[24px] md:text-[30px] font-bold text-ink tracking-tight leading-tight">
          Closing Soon – Govt Jobs &amp; Admissions Deadlines
        </h1>
        <p className="text-[18px] md:text-[20px] font-semibold text-on-surface leading-snug">
          Agly 7 Din Ki Aakhri Tareekhein
        </p>
        <p className="text-[16px] text-on-surface-variant leading-relaxed">
          Government vacancies, public service tests aur university admissions jo is hafte
          band ho rahe hain. Reminder lagayein aur time par apply karein.
        </p>
        <p className="tabular-nums text-[14px] text-on-surface-variant">
          {todayCount} aaj aakhri din · {criticalCount} 2–3 din baqi · {weekCount} is hafte
          closing
          {lastCheckedDate ? ` · Last checked ${lastCheckedDate}` : ""}
        </p>
      </header>

      {/* Main 12-Column Responsive Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Column */}
        <div className="lg:col-span-8 flex flex-col gap-6 min-w-0">
          {/* Filter & Search Toolbar */}
          <div className="bg-surface-container-lowest p-4 md:p-5 rounded-lg border border-surface-container flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="text-[14px] font-semibold text-on-surface-variant">
                Time Window:
              </span>
              <div className="flex flex-wrap gap-2 items-center">
                {timeTabs.map((t) => {
                  const active = timeWindow === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTimeWindow(t.id)}
                      className={`px-4 h-11 min-h-[44px] rounded-full text-[14px] font-semibold transition-colors flex items-center gap-2 ${
                        active
                          ? "bg-primary text-on-primary"
                          : "bg-surface-container-low text-on-surface hover:bg-surface-container"
                      }`}
                    >
                      <span>{t.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap gap-2 items-center">
              <span className="text-[14px] font-semibold text-on-surface-variant mr-1">
                Shoba (Discipline):
              </span>
              {disciplineTabs.map((d) => {
                const active = discipline === d.id;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setDiscipline(d.id)}
                    className={`px-4 h-11 min-h-[44px] rounded-lg text-[14px] font-semibold transition-colors ${
                      active
                        ? "bg-primary text-on-primary"
                        : "bg-surface-container-low text-on-surface hover:bg-surface-container"
                    }`}
                  >
                    {d.label}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full">
              <Filter className="w-4 h-4 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Closing posts filter karein"
                placeholder="Filter closing posts by organization, city or BPS (e.g. NICVD, Sindh Police, BPS-16)..."
                className="w-full h-11 pl-10 pr-4 bg-surface-container-low rounded-lg text-on-surface placeholder:text-on-surface-variant text-[16px] focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/20 focus:outline-none transition-all"
              />
            </div>
          </div>

          {/* Feed List */}
          {filtered.length === 0 ? (
            <div className="bg-surface-container-lowest p-6 rounded-lg border border-surface-container text-center flex flex-col items-center gap-3">
              <p className="text-[14px] text-on-surface-variant">
                Is filter mein koi closing-soon listing nahi mili. Filter reset karein ya free
                alert set karein.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setTimeWindow("all");
                    setDiscipline("all");
                    setQuery("");
                  }}
                  className="px-4 h-11 min-h-[44px] rounded-lg bg-surface-container text-primary text-[14px] font-semibold hover:bg-surface-container-low transition-colors"
                >
                  Reset Filters
                </button>
                <AlertTriggerButton label="Deadline Alert Lagayein" variant="hero" />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 border-t border-outline-variant">
              {filtered.map((item) => (
                <ListingCard headingLevel={2} key={item.id} item={item} />
              ))}
            </div>
          )}
        </div>

        {/* Sticky Right Sidebar */}
        <aside aria-label="Alert aur sawalat" className="lg:col-span-4 flex flex-col gap-5 lg:sticky lg:top-20">
          <SidebarAlertBox orgLabel="Closing Soon Deadlines" cityLabel="All Pakistan" />

          {/* 1-Tap WhatsApp Study Circle Share */}
          <div className="bg-surface-container-lowest p-5 rounded-lg border border-surface-container flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Share2 className="w-5 h-5 text-primary" />
              <h2 className="text-[20px] text-on-surface font-bold">
                Dostoun Ko Aakhri Tareekh Yaad Karwayein
              </h2>
            </div>
            <p className="text-[14px] text-on-surface-variant">
              Apnay study groups aur WhatsApp circles ko alert karein taake kisi ki application
              miss na ho.
            </p>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full h-11 px-4 rounded-lg bg-primary text-on-primary text-[14px] font-bold hover:bg-ink transition-colors flex items-center justify-center gap-2"
            >
              <Share2 className="w-4 h-4" />
              <span>Share on WhatsApp Study Circle</span>
            </a>
          </div>

          {/* Deadlines FAQ Accordion */}
          <div className="bg-surface-container-lowest p-5 rounded-lg border border-surface-container flex flex-col gap-3">
            <h2 className="text-[20px] text-on-surface font-bold flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-primary" />
              <span>Ahem Sawalat (Deadlines FAQ)</span>
            </h2>
            <div className="flex flex-col gap-2">
              {DEADLINE_FAQS.map((item) => (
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
      <p className="pt-3 mt-1 border-t border-outline-variant text-[14px] text-on-surface-variant leading-relaxed flex items-start gap-2">
        <ShieldCheck className="w-4 h-4 text-primary shrink-0 mt-1" />
        <span>
          DeadlineBell ek independent website hai, kisi sarkari idare se taaluq nahi. Hamesha
          official advert se confirm karein.
        </span>
      </p>

      {/* End-of-page alert CTA (in flow) */}
      <div className="md:hidden bg-surface border border-outline-variant rounded-lg px-4 py-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <BellRing className="w-4 h-4 text-tertiary-fixed-dim shrink-0" />
          <span className="text-[14px] text-on-surface truncate">
            Last date se pehle alert payein
          </span>
        </div>
        <AlertTriggerButton label="Alert On Karein" variant="secondary" />
      </div>
    </div>
  );
}
