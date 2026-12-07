"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlarmClock,
  CheckCircle2,
  ExternalLink,
  FileText,
  Pin,
  Search,
} from "lucide-react";
import type { ListingSummary } from "@/lib/api/types";
import { formatFullDate, listingHref } from "@/lib/domain/dates";
import { AlertTriggerButton } from "@/components/alerts/AlertTriggerButton";

type FilterChip = "all" | "closing_soon" | "has_cities" | "open";

/**
 * Interactive search and filter feed for NTS Roll Number Slip projects.
 */
export function NtsRollSlipFeed({ listings }: { listings: ListingSummary[] }) {
  const [query, setQuery] = useState("");
  const [chip, setChip] = useState<FilterChip>("all");

  const closingSoonCount = useMemo(
    () => listings.filter((item) => item.days_left !== null && item.days_left <= 7).length,
    [listings]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return listings.filter((item) => {
      if (chip === "closing_soon" && (item.days_left === null || item.days_left > 7)) {
        return false;
      }
      if (chip === "has_cities" && item.cities.length === 0) {
        return false;
      }
      if (chip === "open" && item.is_expired) {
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
  }, [listings, query, chip]);

  const chips: { id: FilterChip; label: string }[] = [
    { id: "all", label: `All Active Projects (${listings.length})` },
    { id: "open", label: "Open / Live" },
    { id: "has_cities", label: "City Centers Listed" },
    { id: "closing_soon", label: `Closing Within 7 Days (${closingSoonCount})` },
  ];

  return (
    <div className="flex flex-col gap-5">
      {/* Interactive Search & Filter Deck */}
      <div className="flex flex-col gap-3">
        <div className="p-3 rounded-xl bg-surface-container-lowest shadow-sm border border-outline-variant/20 flex flex-col md:flex-row items-center gap-3">
          <div className="relative w-full flex-1">
            <Search className="w-5 h-5 text-outline absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Apna project name, post, department ya paper code talash karein (e.g. NICVD, DRAP, WAPDA, NAT)..."
              className="w-full h-11 pl-10 pr-4 rounded-lg bg-surface-container-low text-on-surface text-[14px] placeholder:text-outline focus:outline-none focus:bg-surface-container"
            />
          </div>
          <a
            href="https://www.nts.org.pk"
            rel="noopener noreferrer"
            target="_blank"
            className="h-11 px-4 rounded-lg bg-primary text-on-primary text-[14px] font-semibold flex items-center justify-center gap-1.5 hover:bg-primary-container transition-colors shrink-0 w-full md:w-auto"
          >
            <span>Official nts.org.pk</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>

        {/* Quick Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {chips.map((c) => {
            const active = chip === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setChip(c.id)}
                className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? "bg-primary-container text-on-primary"
                    : c.id === "closing_soon"
                      ? "bg-tertiary-fixed text-on-tertiary-fixed hover:bg-tertiary-fixed-dim"
                      : "bg-surface-container-lowest text-on-surface-variant hover:text-primary border border-outline-variant/20"
                }`}
              >
                {c.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active NTS Roll Number Slips List Card */}
      <div className="rounded-xl bg-surface-container-lowest shadow-sm border border-outline-variant/20 overflow-hidden flex flex-col">
        <div className="p-4 md:p-5 bg-surface-container flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-[18px] font-bold text-primary">
              Active NTS Projects &amp; Roll Number Slips
            </h2>
            <p className="text-[13px] text-on-surface-variant">
              Direct official links. Apne 13-digit CNIC ke zariye official portal par slip check karein.
            </p>
          </div>
          <span className="font-mono text-[13px] font-semibold px-3 py-1 rounded-full bg-surface-container-lowest text-secondary shrink-0">
            {filtered.length} {filtered.length === 1 ? "Record" : "Records"} Found
          </span>
        </div>

        {filtered.length > 0 ? (
          <div className="divide-y divide-surface-container">
            {filtered.map((item) => {
              const centers =
                [...item.cities, ...item.provinces].slice(0, 4).join(", ") || "All Major Cities";
              const orgLabel = item.org?.name || item.organization || "National Testing Service";
              const slipHref = item.apply_url || item.url || "https://www.nts.org.pk";

              return (
                <article
                  key={item.id}
                  className="p-4 md:p-5 flex flex-col gap-3.5 bg-surface-container-lowest hover:bg-surface-container-low/60 transition-colors"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-secondary uppercase tracking-wider">
                      {orgLabel}
                    </span>
                    {item.days_left !== null && !item.is_expired ? (
                      <span className="px-2.5 py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed text-[11px] font-semibold inline-flex items-center gap-1">
                        <AlarmClock className="w-3.5 h-3.5" />
                        <span>
                          {item.days_left === 0 ? "Aaj aakhri din" : `${item.days_left} din baqi`}
                        </span>
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-[11px] font-semibold inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Official Portal Active</span>
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="text-[17px] font-bold text-primary leading-snug">
                      <Link href={listingHref(item)} className="hover:underline">
                        {item.title}
                      </Link>
                    </h3>
                    {item.posts_count > 0 && (
                      <p className="text-[13px] text-on-surface-variant mt-1">
                        Announced Vacancies:{" "}
                        <strong className="text-on-surface">{item.posts_count} Posts</strong>
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 rounded-lg bg-surface-container text-[13px]">
                    <div>
                      <span className="block text-[11px] font-semibold text-on-surface-variant">
                        Last Date / Schedule
                      </span>
                      <span className="font-mono font-bold text-primary">
                        {formatFullDate(item.last_date) ?? "Official portal dekhein"}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] font-semibold text-on-surface-variant">
                        Test Centers / Location
                      </span>
                      <span className="text-on-surface font-medium">{centers}</span>
                    </div>
                    <div>
                      <span className="block text-[11px] font-semibold text-on-surface-variant">
                        Verification Requirement
                      </span>
                      <span className="text-secondary font-medium">
                        Original CNIC + Printed A4 Slip
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex items-center gap-1.5 text-on-surface-variant font-mono text-[12px]">
                      <Pin className="w-3.5 h-3.5 text-secondary" />
                      <span>Ref: {item.external_id}</span>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <Link
                        href={listingHref(item)}
                        className="px-3.5 py-2 rounded-lg bg-surface-container text-primary text-[13px] font-semibold hover:bg-surface-container-high transition-colors inline-flex items-center gap-1.5"
                      >
                        <FileText className="w-4 h-4" />
                        <span>Details &amp; Syllabus</span>
                      </Link>
                      <a
                        href={slipHref}
                        rel="noopener noreferrer"
                        target="_blank"
                        className="px-4 py-2 rounded-lg bg-primary-container text-on-primary text-[13px] font-semibold hover:bg-primary transition-colors inline-flex items-center gap-1.5 shadow-sm"
                      >
                        <span>Download Slip (Official NTS)</span>
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="p-6 text-center flex flex-col items-center gap-3">
            <p className="text-[14px] text-on-surface-variant max-w-md">
              Is filter ke mutabiq koi active project nahi mila. Aap seedha official NTS portal par apna 13-digit CNIC darj kar ke roll number slip check kar sakte hain.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <a
                href="https://www.nts.org.pk"
                rel="noopener noreferrer"
                target="_blank"
                className="px-4 py-2 rounded-lg bg-primary text-on-primary text-[13px] font-semibold inline-flex items-center gap-1.5"
              >
                <span>Open nts.org.pk</span>
                <ExternalLink className="w-4 h-4" />
              </a>
              <AlertTriggerButton label="Slip Alert Lagayein" variant="secondary" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
