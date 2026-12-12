"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ExternalLink,
  FileText,
  Pin,
  Search,
} from "lucide-react";
import type { ListingSummary } from "@/lib/api/types";
import { formatBpsRange, formatFullDate, listingHref } from "@/lib/domain/dates";
import { AlertTriggerButton } from "@/components/alerts/AlertTriggerButton";

type FeedFilter = "all" | "active" | "css" | "bps17";

/**
 * Parameterized interactive search and filter feed for commission result pages.
 */
export function CommissionResultFeed({
  listings,
  commissionShort,
  portalUrl,
  portalCtaLabel,
  searchPlaceholder,
}: {
  listings: ListingSummary[];
  commissionShort: string;
  portalUrl: string;
  portalCtaLabel: string;
  searchPlaceholder: string;
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FeedFilter>("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return listings.filter((item) => {
      const titleLower = item.title.toLowerCase();
      if (filter === "active" && item.is_expired) return false;
      if (filter === "css" && !titleLower.includes("css") && !titleLower.includes("mpt")) {
        return false;
      }
      if (filter === "bps17" && (item.bps_min === null || item.bps_min < 17)) return false;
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
  }, [listings, query, filter]);

  const pills: { id: FeedFilter; label: string }[] = [
    { id: "all", label: `All Declared (${listings.length})` },
    { id: "active", label: "Active / Recent" },
    { id: "css", label: "CSS / MPT" },
    { id: "bps17", label: "BPS-17 & Above" },
  ];

  return (
    <div className="flex flex-col gap-5">
      {/* Search & Filter Bar */}
      <div className="bg-surface-container-lowest p-4 md:p-5 rounded-lg border border-surface-container flex flex-col gap-3">
        <div className="relative">
          <Search className="w-5 h-5 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Results talash karein"
            placeholder={searchPlaceholder}
            className="w-full h-11 pl-11 pr-4 bg-surface-container-low text-on-surface placeholder:text-on-surface-variant text-[16px] rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:bg-surface-container-lowest transition-all"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 text-[14px] font-semibold">
          {pills.map((pill) => {
            const active = filter === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => setFilter(pill.id)}
                className={`px-3 py-2 rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? "bg-primary text-on-primary"
                    : "bg-surface-container-low hover:bg-surface-container text-on-surface-variant"
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Stream */}
      {filtered.length > 0 ? (
        <div className="flex flex-col gap-4">
          {filtered.map((item) => {
            const orgLabel = item.org?.name || item.organization || commissionShort;
            const bpsText = formatBpsRange(item.bps_min, item.bps_max);

            return (
              <article
                key={item.id}
                className="bg-surface-container-lowest rounded-lg border border-surface-container p-5 transition- flex flex-col gap-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-3 py-1 rounded-full bg-surface-container text-[14px] text-primary font-semibold">
                      {orgLabel}
                    </span>
                    <span className="tabular-nums text-[14px] text-on-surface-variant inline-flex items-center gap-1">
                      <Pin className="w-3 h-3" />
                      {item.external_id}
                    </span>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-open-bg text-open-text text-[14px] inline-flex items-center gap-2 font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-open-text" />
                    <span>Official Gazette Synced</span>
                  </span>
                </div>

                <h2 className="text-[18px] font-bold text-on-surface hover:text-primary transition-colors leading-snug">
                  <Link href={listingHref(item)}>{item.title}</Link>
                </h2>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[14px] text-on-surface-variant">
                  <span>
                    Schedule:{" "}
                    <strong className="text-on-surface">
                      {formatFullDate(item.last_date) ?? "Official portal dekhein"}
                    </strong>
                  </span>
                  {item.posts_count > 0 && (
                    <>
                      <span aria-hidden="true" className="text-on-surface-variant self-center leading-none select-none">•</span>
                      <span className="tabular-nums font-semibold text-on-surface">
                        {item.posts_count} Vacancies
                      </span>
                    </>
                  )}
                  {bpsText && (
                    <>
                      <span aria-hidden="true" className="text-on-surface-variant self-center leading-none select-none">•</span>
                      <span className="tabular-nums font-semibold text-primary">{bpsText}</span>
                    </>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href={portalUrl}
                    rel="noopener noreferrer"
                    target="_blank"
                    className="h-11 px-4 bg-primary hover:bg-ink text-on-primary text-[14px] font-semibold rounded-lg inline-flex items-center gap-2 transition-colors"
                  >
                    <span>{portalCtaLabel}</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                  <Link
                    href={listingHref(item)}
                    className="h-11 px-4 bg-surface-container-low hover:bg-surface-container text-primary text-[14px] font-semibold rounded-lg inline-flex items-center gap-2 transition-colors"
                  >
                    <FileText className="w-4 h-4" />
                    <span>Check Details &amp; Cut-off</span>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="bg-surface-container-lowest p-6 rounded-lg border border-surface-container text-center flex flex-col items-center gap-3">
          <CheckCircle2 className="w-8 h-8 text-primary" />
          <p className="text-[14px] text-on-surface-variant max-w-md">
            Is search ke mutabiq koi {commissionShort} notice nahi mila. Aap seedha official portal
            par apna CNIC ya Case Number darj kar ke result aur DMC check kar sakte hain.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <a
              href={portalUrl}
              rel="noopener noreferrer"
              target="_blank"
              className="px-4 py-2 rounded-lg bg-primary text-on-primary text-[14px] font-semibold inline-flex items-center gap-2"
            >
              <span>Open Official Portal</span>
              <ExternalLink className="w-4 h-4" />
            </a>
            <AlertTriggerButton label="Result Alert Lagayein" variant="secondary" />
          </div>
        </div>
      )}
    </div>
  );
}
