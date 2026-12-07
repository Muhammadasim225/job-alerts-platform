"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlarmClock,
  BellRing,
  CalendarClock,
  ExternalLink,
  FileText,
  Filter,
  MapPin,
} from "lucide-react";
import type { ListingSummary } from "@/lib/api/types";
import { daysLeftPkt, formatBpsRange, formatFullDate, listingHref } from "@/lib/domain/dates";
import { AlertTriggerButton } from "@/components/alerts/AlertTriggerButton";

type TimeWindow = "all" | "today" | "48h" | "week";
type Discipline = "all" | "federal_police" | "health" | "commissions" | "admissions";

function matchesDiscipline(item: ListingSummary, discipline: Discipline): boolean {
  if (discipline === "all") return true;
  const hay = [item.title, item.organization ?? "", item.source, item.kind ?? ""]
    .join(" ")
    .toLowerCase();

  if (discipline === "admissions") {
    return (
      item.kind === "admission" ||
      hay.includes("admission") ||
      hay.includes("university") ||
      hay.includes("aiou") ||
      hay.includes("bsn") ||
      hay.includes("nursing")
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
    return (
      hay.includes("fpsc") ||
      hay.includes("ppsc") ||
      hay.includes("spsc") ||
      hay.includes("kppsc") ||
      hay.includes("bpsc") ||
      hay.includes("nts") ||
      hay.includes("pts")
    );
  }
  // federal_police
  return (
    hay.includes("police") ||
    hay.includes("nadra") ||
    hay.includes("fia") ||
    hay.includes("army") ||
    hay.includes("wapda") ||
    hay.includes("federal")
  );
}

/**
 * Interactive countdown filter & listing feed for Closing Soon deadlines.
 */
export function ClosingSoonFeed({ listings }: { listings: ListingSummary[] }) {
  const [timeWindow, setTimeWindow] = useState<TimeWindow>("all");
  const [discipline, setDiscipline] = useState<Discipline>("all");
  const [query, setQuery] = useState("");

  const counts = useMemo(() => {
    let today = 0;
    let h48 = 0;
    let week = 0;
    for (const item of listings) {
      const d = daysLeftPkt(item.last_date, item.days_left);
      if (d === 0) today++;
      else if (d !== null && d >= 1 && d <= 2) h48++;
      else if (d !== null && d >= 3 && d <= 7) week++;
    }
    return { all: listings.length, today, h48, week };
  }, [listings]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return listings.filter((item) => {
      const d = daysLeftPkt(item.last_date, item.days_left);
      if (timeWindow === "today" && d !== 0) return false;
      if (timeWindow === "48h" && (d === null || d < 1 || d > 2)) {
        return false;
      }
      if (timeWindow === "week" && (d === null || d < 3 || d > 7)) {
        return false;
      }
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

  const timeTabs: { id: TimeWindow; label: string; dotClass?: string }[] = [
    { id: "all", label: `All Urgent (${counts.all})` },
    { id: "today", label: `Aaj Aakhri Din (${counts.today})`, dotClass: "bg-error" },
    { id: "48h", label: `24-48 Ghante (${counts.h48})`, dotClass: "bg-tertiary" },
    { id: "week", label: `Is Hafte (${counts.week})`, dotClass: "bg-secondary" },
  ];

  const disciplineTabs: { id: Discipline; label: string }[] = [
    { id: "all", label: "All Categories" },
    { id: "federal_police", label: "Federal & Police" },
    { id: "health", label: "Health & Nursing" },
    { id: "commissions", label: "Commissions & Tests" },
    { id: "admissions", label: "University Admissions" },
  ];

  return (
    <div className="flex flex-col gap-5">
      {/* Filter & Search Toolbar */}
      <div className="bg-surface-container-lowest p-4 md:p-5 rounded-xl shadow-sm border border-surface-container flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-outline">
            Tawaquf (Time Window):
          </span>
          <div className="flex flex-wrap gap-2 items-center">
            {timeTabs.map((t) => {
              const active = timeWindow === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTimeWindow(t.id)}
                  className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold transition-all flex items-center gap-1.5 ${
                    active
                      ? "bg-primary-container text-on-primary shadow-sm"
                      : "bg-surface-container-high text-on-surface hover:bg-surface-container-highest"
                  }`}
                >
                  {t.dotClass && <span className={`w-2 h-2 rounded-full ${t.dotClass}`} />}
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-outline mr-1">
            Shoba (Discipline):
          </span>
          {disciplineTabs.map((d) => {
            const active = discipline === d.id;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => setDiscipline(d.id)}
                className={`px-3 py-1 rounded-lg text-[12px] font-semibold transition-colors ${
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
          <Filter className="w-4 h-4 text-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter closing posts by organization, city or BPS (e.g. NICVD, Sindh Police, BPS-16)..."
            className="w-full h-11 pl-10 pr-4 bg-surface-container-low rounded-lg text-on-surface placeholder:text-outline text-[14px] focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/20 focus:outline-none transition-all"
          />
        </div>
      </div>

      {/* Feed List */}
      <div className="flex flex-col gap-4">
        {filtered.length === 0 ? (
          <div className="bg-surface-container-lowest p-6 rounded-xl shadow-sm border border-surface-container text-center flex flex-col items-center gap-3">
            <p className="text-[14px] text-on-surface-variant">
              Is filter mein koi closing-soon listing nahi mili. Filter reset karein ya free alert
              set karein.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setTimeWindow("all");
                  setDiscipline("all");
                  setQuery("");
                }}
                className="px-4 h-10 rounded-lg bg-surface-container text-primary text-[13px] font-semibold hover:bg-surface-container-high transition-colors"
              >
                Reset Filters
              </button>
              <AlertTriggerButton label="Deadline Alert Lagayein" variant="hero" />
            </div>
          </div>
        ) : (
          filtered.map((item, idx) => {
            const bps = formatBpsRange(item.bps_min, item.bps_max);
            const lastDateStr = formatFullDate(item.last_date);
            const locationText =
              [...item.cities, ...item.provinces].slice(0, 3).join(", ") || "All Pakistan";
            const applyUrl = item.apply_url || item.url;
            const daysLeft = daysLeftPkt(item.last_date, item.days_left);
            const isToday = daysLeft === 0;
            const isCritical = daysLeft !== null && daysLeft >= 1 && daysLeft <= 3;
            const stripeColor = isToday
              ? "bg-error"
              : isCritical
                ? "bg-tertiary"
                : "bg-secondary";

            return (
              <div key={item.id} className="flex flex-col gap-4">
                <article className="bg-surface-container-lowest p-4 md:p-5 rounded-xl shadow-sm hover:shadow-md transition-all flex flex-col gap-3 relative overflow-hidden border border-surface-container">
                  <div className={`absolute top-0 left-0 w-1.5 h-full ${stripeColor}`} />

                  <div className="flex flex-wrap items-center justify-between gap-2 pl-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">
                        {item.organization || item.source.toUpperCase()}
                      </span>
                      <span className="w-1 h-1 rounded-full bg-outline-variant" />
                      <span className="font-mono text-[11px] text-outline font-semibold inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {locationText}
                      </span>
                    </div>

                    {isToday ? (
                      <span className="px-3 py-1 rounded-full bg-error-container text-error font-semibold text-[11px] flex items-center gap-1 animate-pulse">
                        <AlarmClock className="w-3.5 h-3.5" />
                        <span>Aaj Aakhri Din (11:59 PM)</span>
                      </span>
                    ) : isCritical ? (
                      <span className="px-3 py-1 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-semibold text-[11px] flex items-center gap-1">
                        <CalendarClock className="w-3.5 h-3.5" />
                        <span>{daysLeft} din baqi</span>
                      </span>
                    ) : (
                      <span className="px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container font-semibold text-[11px] flex items-center gap-1">
                        <CalendarClock className="w-3.5 h-3.5" />
                        <span>
                          {daysLeft !== null && daysLeft >= 0 ? `${daysLeft} din baqi` : daysLeft !== null && daysLeft < 0 ? "Closed" : "Active"}
                        </span>
                      </span>
                    )}
                  </div>

                  <div className="pl-2 flex flex-col gap-1.5">
                    <Link href={listingHref(item)}>
                      <h2 className="text-[17px] md:text-[18px] font-bold text-on-surface hover:text-primary transition-colors leading-snug">
                        {item.title}
                      </h2>
                    </Link>
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] text-on-surface-variant">
                      {bps && (
                        <span className="px-2 py-0.5 rounded bg-surface-container text-primary font-semibold">
                          {bps}
                        </span>
                      )}
                      <span className="font-mono font-semibold text-on-surface">
                        {item.posts_count > 0 ? `${item.posts_count} Posts` : "Multiple Posts"}
                      </span>
                      <span>•</span>
                      <span className="uppercase font-mono text-[11px]">{item.source}</span>
                    </div>
                  </div>

                  <div className="pl-2 pt-2 flex flex-wrap items-center justify-between gap-2.5 bg-surface-container-low p-3 rounded-lg">
                    <div className="flex items-center gap-1.5 text-[12px] font-mono">
                      <CalendarClock
                        className={`w-4 h-4 ${isToday ? "text-error" : "text-tertiary"}`}
                      />
                      <span className={`font-bold ${isToday ? "text-error" : "text-on-surface"}`}>
                        {lastDateStr ? `Last Date: ${lastDateStr}` : "Closing This Week"}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      <Link
                        href={listingHref(item)}
                        className="px-3 py-1.5 rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-primary text-[12px] font-semibold transition-colors inline-flex items-center gap-1"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Details</span>
                      </Link>
                      <a
                        href={applyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3.5 py-1.5 rounded-lg bg-primary-container text-on-primary text-[12px] font-semibold hover:bg-primary transition-colors inline-flex items-center gap-1 shadow-sm"
                      >
                        <span>Apply Online</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                </article>

                {/* Inline Middle Alert Conversion Card after 2nd item */}
                {idx === 1 && (
                  <section className="w-full bg-tertiary-fixed/70 text-on-tertiary-fixed rounded-2xl p-5 shadow-sm border border-tertiary-fixed flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div className="flex items-start gap-3 max-w-xl">
                      <div className="w-11 h-11 rounded-xl bg-tertiary-container text-on-tertiary flex items-center justify-center shrink-0">
                        <BellRing className="w-5 h-5" />
                      </div>
                      <div className="flex flex-col gap-1">
                        <h3 className="text-[16px] md:text-[18px] font-bold text-tertiary leading-snug">
                          Kya aap ki kisi matlooba job ki last date qareeb hai?
                        </h3>
                        <p className="text-[13px] text-on-tertiary-fixed-variant leading-relaxed">
                          Aakhri tareekh se 2 din pehle WhatsApp aur SMS alert paayein taake challan
                          aur online apply miss na ho. Bilkul muft aur verified.
                        </p>
                      </div>
                    </div>
                    <div className="shrink-0">
                      <AlertTriggerButton
                        label="Free Deadline Reminder Lagayein"
                        variant="hero"
                      />
                    </div>
                  </section>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
