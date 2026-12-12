"use client";

import { useMemo, useState } from "react";
import { BellRing, ChevronDown, HelpCircle, Search, Share2 } from "lucide-react";
import type { ListingSummary } from "@/lib/api/types";
import { daysLeftPkt, formatFullDate } from "@/lib/domain/dates";
import { ListingCard } from "@/components/listing/ListingCard";
import { AlertTriggerButton } from "@/components/alerts/AlertTriggerButton";
import { SidebarAlertBox } from "@/components/listing/SidebarAlertBox";
import { Breadcrumb } from "@/components/common/Breadcrumb";
import { FilterGroup, FilterPill } from "@/components/common/FilterGroup";
import { EmptyState } from "@/components/common/EmptyState";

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

  const disciplineTabs: { id: Discipline; label: string }[] = (
    [
      { id: "all", label: "All Categories" },
      { id: "federal_police", label: "Federal & Police" },
      { id: "health", label: "Health & Nursing" },
      { id: "commissions", label: "Commissions & Tests" },
      { id: "admissions", label: "University Admissions" },
    ] as { id: Discipline; label: string }[]
  ).map((d) => ({
    ...d,
    label: `${d.label} (${listings.filter((item) => matchesDiscipline(item, d.id)).length})`,
  }));
  const filtersActive = timeWindow !== "all" || discipline !== "all" || query.trim() !== "";
  const clearFilters = () => {
    setTimeWindow("all");
    setDiscipline("all");
    setQuery("");
  };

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
    <div className="w-full max-w-[1140px] mx-auto px-4 md:px-8 py-5 pb-8 md:pb-14 flex flex-col gap-4">
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        type="application/ld+json"
      />

      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Jobs", href: "/jobs" },
          { label: "Closing Soon (Aakhri Tareekhein)" },
        ]}
      />

      {/* Header */}
      <header className="flex flex-col">
        <h1 className="text-[24px] md:text-[30px] font-bold text-ink tracking-tight leading-tight">
          Closing Soon – Govt Jobs &amp; Admissions Deadlines
        </h1>
        <p className="mt-1 text-[16px] font-semibold text-on-surface leading-snug">
          Agly 7 Din Ki Aakhri Tareekhein
        </p>
        <p className="mt-2 text-[16px] text-on-surface-variant leading-relaxed max-w-[75ch]">
          Government vacancies, public service tests aur university admissions jo is hafte
          band ho rahe hain. Reminder lagayein aur time par apply karein.
        </p>
        <p className="mt-2 tabular-nums text-[14px] text-on-surface-variant">
          {todayCount} aaj aakhri din · {criticalCount} 2–3 din baqi · {weekCount} is hafte
          closing
          {lastCheckedDate ? ` · Last checked ${lastCheckedDate}` : ""}
        </p>
      </header>

      {/* Main 12-Column Responsive Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Column */}
        <div className="lg:col-span-8 flex flex-col gap-6 min-w-0">
          {/* Filter & Search Toolbar: one filter-group pattern (C1) */}
          <div className="bg-surface p-4 md:p-5 rounded-lg border border-outline-variant flex flex-col gap-4">
            <FilterGroup label="Time Window">
              {timeTabs.map((t) => (
                <FilterPill key={t.id} active={timeWindow === t.id} onClick={() => setTimeWindow(t.id)}>
                  {t.label}
                </FilterPill>
              ))}
            </FilterGroup>

            <FilterGroup label="Shoba (Discipline)">
              {disciplineTabs.map((d) => (
                <FilterPill key={d.id} active={discipline === d.id} disabled={discipline !== d.id && listings.filter((item) => matchesDiscipline(item, d.id)).length === 0} onClick={() => setDiscipline(d.id)}>
                  {d.label}
                </FilterPill>
              ))}
            </FilterGroup>

            <div className="relative w-full">
              <Search aria-hidden="true" className="w-4 h-4 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Closing posts filter karein"
                placeholder="Idara, shehar ya BPS likhein (maslan NICVD, Police)"
                className="w-full h-11 pl-10 pr-4 bg-surface border border-outline-variant rounded-lg text-on-surface placeholder:text-on-surface-variant text-[16px] focus:border-primary focus:outline-none transition-colors"
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <p aria-live="polite" className="text-[14px] text-on-surface-variant tabular-nums">
                {filtered.length} {filtered.length === 1 ? "listing" : "listings"} dikh rahi hain
              </p>
              {filtersActive && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-[14px] font-semibold text-primary hover:underline min-h-[44px] inline-flex items-center cursor-pointer"
                >
                  Sab filter saaf karein
                </button>
              )}
            </div>
          </div>

          {/* Feed List */}
          {filtered.length === 0 ? (
            <EmptyState
              actions={
                <>
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="px-4 h-11 min-h-[44px] rounded-lg border border-outline-variant bg-surface text-primary text-[14px] font-semibold hover:border-primary transition-colors cursor-pointer"
                  >
                    Reset Filters
                  </button>
                  <AlertTriggerButton label="Deadline Alert Lagayein" variant="hero" />
                </>
              }
            >
              Is filter mein koi closing-soon listing nahi mili. Filter reset karein ya free
              alert set karein.
            </EmptyState>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 border-t border-outline-variant">
              {filtered.map((item) => (
                <ListingCard headingLevel={2} key={item.id} item={item} />
              ))}
            </div>
          )}
        </div>

        {/* Sticky Right Sidebar */}
        <aside aria-label="Alert aur sawalat" className="lg:col-span-4 flex flex-col gap-6 lg:sticky lg:top-20">
          <SidebarAlertBox orgLabel="Closing Soon Deadlines" cityLabel="All Pakistan" />

          {/* One quiet panel: share + FAQ, hairline between groups (C3) */}
          <div className="bg-surface p-5 rounded-lg border border-outline-variant flex flex-col gap-6">
            <section className="flex flex-col gap-3">
              <h2 className="text-[18px] font-semibold text-on-surface leading-snug flex items-start gap-2">
                <Share2 aria-hidden="true" className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                <span>Dostoun Ko Aakhri Tareekh Yaad Karwayein</span>
              </h2>
              <p className="text-[14px] text-on-surface-variant leading-relaxed">
                Apnay study groups aur WhatsApp circles ko alert karein taake kisi ki application
                miss na ho.
              </p>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[44px] px-4 rounded-lg border border-primary bg-surface text-primary text-[14px] font-semibold hover:bg-surface-container-low transition-colors flex items-center justify-center gap-2"
              >
                <Share2 aria-hidden="true" className="w-4 h-4" />
                <span>Share on WhatsApp Study Circle</span>
              </a>
            </section>

            <section className="border-t border-outline-variant pt-6 flex flex-col gap-2">
              <h2 className="text-[18px] font-semibold text-on-surface leading-snug flex items-start gap-2">
                <HelpCircle aria-hidden="true" className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                <span>Ahem Sawalat (Deadlines FAQ)</span>
              </h2>
              <div className="divide-y divide-outline-variant">
                {DEADLINE_FAQS.map((item) => (
                  <details key={item.q} className="group py-1">
                    <summary className="text-[14px] font-semibold text-on-surface cursor-pointer list-none flex items-center justify-between gap-2 min-h-[44px] py-2">
                      <span>{item.q}</span>
                      <ChevronDown aria-hidden="true" className="w-4 h-4 text-on-surface-variant shrink-0 transition-transform group-open:rotate-180" />
                    </summary>
                    <p className="pb-3 text-[14px] text-on-surface-variant leading-relaxed">
                      {item.a}
                    </p>
                  </details>
                ))}
              </div>
            </section>
          </div>
        </aside>
      </div>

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
