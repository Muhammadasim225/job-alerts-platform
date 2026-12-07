"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlarmClock,
  CheckCircle2,
  ExternalLink,
  FileText,
  MapPin,
  Search,
} from "lucide-react";
import type { ListingSummary } from "@/lib/api/types";
import { daysLeftPkt, formatBpsRange, formatFullDate, listingHref } from "@/lib/domain/dates";
import { AlertTriggerButton } from "@/components/alerts/AlertTriggerButton";

type OrgFilter = "all" | "nadra" | "army" | "fia" | "wapda" | "mod";

/**
 * Interactive search and organization filter feed for Federal Organizations (NADRA, Pak Army, FIA, WAPDA, MoD).
 */
export function FederalOrgsFeed({ listings }: { listings: ListingSummary[] }) {
  const [query, setQuery] = useState("");
  const [orgFilter, setOrgFilter] = useState<OrgFilter>("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return listings.filter((item) => {
      const haystack = [
        item.title,
        item.organization ?? "",
        item.external_id,
        ...item.cities,
        ...item.provinces,
      ]
        .join(" ")
        .toLowerCase();

      if (orgFilter === "nadra" && !haystack.includes("nadra")) return false;
      if (
        orgFilter === "army" &&
        !haystack.includes("army") &&
        !haystack.includes("pma") &&
        !haystack.includes("armed") &&
        !haystack.includes("ghq")
      ) {
        return false;
      }
      if (orgFilter === "fia" && !haystack.includes("fia") && !haystack.includes("investigation")) {
        return false;
      }
      if (orgFilter === "wapda" && !haystack.includes("wapda") && !haystack.includes("power")) {
        return false;
      }
      if (
        orgFilter === "mod" &&
        !haystack.includes("defence") &&
        !haystack.includes("defense") &&
        !haystack.includes("mod")
      ) {
        return false;
      }

      if (!q) return true;
      return haystack.includes(q);
    });
  }, [listings, query, orgFilter]);

  const orgTabs: { id: OrgFilter; label: string; badge?: string }[] = [
    { id: "all", label: `All Federal Idare (${listings.length})` },
    { id: "nadra", label: "NADRA" },
    { id: "army", label: "Pak Army / Armed Forces", badge: "Breakout" },
    { id: "fia", label: "FIA" },
    { id: "wapda", label: "WAPDA" },
    { id: "mod", label: "Ministry of Defence (MoD)" },
  ];

  return (
    <div className="flex flex-col gap-5">
      {/* Sticky/Clean Filter & Search Bar */}
      <section
        aria-label="Organization Filters and Search"
        className="bg-surface-container-lowest p-4 md:p-5 rounded-xl shadow-sm flex flex-col gap-3.5 border border-surface-container"
      >
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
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
          <div className="hidden md:flex items-center shrink-0 text-[12px] font-mono text-on-surface-variant">
            Sort: <strong className="text-on-surface ml-1">Urgent Closing</strong>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {orgTabs.map((tab) => {
            const active = orgFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setOrgFilter(tab.id)}
                className={`px-3.5 h-9 rounded-full text-[13px] font-semibold whitespace-nowrap shrink-0 transition-colors flex items-center gap-1.5 ${
                  active
                    ? "bg-primary text-on-primary shadow-sm"
                    : "bg-surface-container-high text-on-surface-variant hover:text-on-surface hover:bg-surface-container"
                }`}
              >
                <span>{tab.label}</span>
                {tab.badge && (
                  <span className="px-1.5 py-0.5 text-[10px] uppercase font-bold bg-tertiary-fixed text-tertiary-container rounded">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Verified Listings Feed */}
      <section aria-label="Direct Recruitment Opportunities" className="flex flex-col gap-3.5">
        <div className="flex items-center justify-between">
          <h2 className="text-[18px] md:text-[20px] font-semibold text-on-surface">
            Direct Recruitment Opportunities ({filtered.length})
          </h2>
          <span className="text-[12px] font-semibold text-on-surface-variant">
            Official Gazettes Indexed
          </span>
        </div>

        {filtered.length === 0 ? (
          <div className="bg-surface-container-lowest p-6 rounded-xl shadow-sm border border-surface-container text-center flex flex-col items-center gap-3">
            <p className="text-[14px] text-on-surface-variant">
              Is waqt muntakhib federal idare mein koi matching live listing database mein nahi mili.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setOrgFilter("all");
                }}
                className="px-4 h-10 rounded-lg bg-surface-container text-primary text-[13px] font-semibold hover:bg-surface-container-high transition-colors"
              >
                Reset Filters
              </button>
              <AlertTriggerButton label="Federal Jobs Alert Lagayein" variant="hero" />
            </div>
          </div>
        ) : (
          filtered.map((item) => {
            const bps = formatBpsRange(item.bps_min, item.bps_max);
            const lastDateStr = formatFullDate(item.last_date);
            const locationText =
              [...item.cities, ...item.provinces].slice(0, 3).join(", ") || "All Pakistan Quota";
            const daysLeft = daysLeftPkt(item.last_date, item.days_left);
            const isClosingSoon = daysLeft !== null && daysLeft >= 0 && daysLeft <= 7;
            const applyUrl = item.apply_url || item.url;

            return (
              <article
                key={item.id}
                className="bg-surface-container-lowest p-4 md:p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow border border-surface-container flex flex-col gap-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded bg-secondary-container text-on-secondary-container text-[11px] font-bold uppercase tracking-wide">
                      {item.organization || item.source.toUpperCase()}
                    </span>
                    {bps && (
                      <span className="font-mono text-[11px] font-semibold text-on-surface-variant">
                        {bps}
                      </span>
                    )}
                  </div>

                  {isClosingSoon ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-error-container text-on-error-container text-[11px] font-bold">
                      <AlarmClock className="w-3.5 h-3.5" />
                      <span>{daysLeft === 0 ? "Aaj Akhri Din" : `${daysLeft} din baqi`}</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-[11px] font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5 text-primary" />
                      <span>Registration Open</span>
                    </span>
                  )}
                </div>

                <div>
                  <Link href={listingHref(item)}>
                    <h3 className="text-[17px] md:text-[18px] font-bold text-primary hover:underline leading-snug">
                      {item.title}
                    </h3>
                  </Link>

                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 mt-2 text-[13px] font-mono text-on-surface-variant">
                    <span className="font-semibold text-primary">
                      {item.posts_count > 0 ? `${item.posts_count} Seats` : "Multiple Posts"}
                    </span>
                    <span className="text-outline-variant">•</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {locationText}
                    </span>
                    {lastDateStr && (
                      <>
                        <span className="text-outline-variant">•</span>
                        <span className="text-tertiary-container font-semibold">
                          Last Date: {lastDateStr}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-3 border-t border-surface-container-high">
                  <a
                    href={applyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-11 rounded-lg bg-primary text-on-primary text-[13px] font-semibold flex items-center justify-center gap-1.5 px-3 hover:bg-primary-container transition-colors"
                  >
                    <span>Apply Online (Official Portal)</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                  <Link
                    href={listingHref(item)}
                    className="h-11 rounded-lg bg-surface-container text-primary text-[13px] font-semibold flex items-center justify-center gap-1.5 px-3 hover:bg-surface-container-high transition-colors"
                  >
                    <FileText className="w-4 h-4" />
                    <span>Form &amp; Guidelines</span>
                  </Link>
                </div>
              </article>
            );
          })
        )}
      </section>
    </div>
  );
}
