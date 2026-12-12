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

type PpscFilter = "all" | "active" | "gazetted" | "cities";

/**
 * Interactive search and filter feed for PPSC Written Test Results & DMC lookup.
 */
export function PpscResultFeed({ listings }: { listings: ListingSummary[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<PpscFilter>("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return listings.filter((item) => {
      if (filter === "active" && item.is_expired) return false;
      if (filter === "gazetted" && (item.bps_min === null || item.bps_min < 16)) return false;
      if (filter === "cities" && item.cities.length === 0) return false;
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

  const pills: { id: PpscFilter; label: string }[] = [
    { id: "all", label: `All Synced (${listings.length})` },
    { id: "active", label: "Active / Recent" },
    { id: "gazetted", label: "BPS-16 & Above" },
    { id: "cities", label: "District Centers Listed" },
  ];

  return (
    <div className="flex flex-col gap-5">
      {/* Search & Filter Controls */}
      <div className="bg-surface-container-lowest p-4 md:p-5 rounded-lg border border-surface-container flex flex-col gap-3">
        <div className="relative">
          <Search className="w-5 h-5 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="PPSC results talash karein"
            placeholder="Search by Post title, Department, Case Number (e.g. Tehsildar, Sub-Inspector, Lecturer)..."
            className="w-full h-12 pl-10 pr-4 bg-surface-container-low text-on-surface placeholder:text-on-surface-variant text-[16px] rounded-lg border border-surface-container focus:outline-none focus:border-primary-container focus:bg-surface-container-lowest transition-all"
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
                className={`px-4 py-2 rounded-full shrink-0 transition-colors cursor-pointer ${
                  active
                    ? "bg-primary text-on-primary"
                    : "bg-surface-container text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low"
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Feed */}
      {filtered.length > 0 ? (
        <div className="flex flex-col gap-4">
          {filtered.map((item) => {
            const orgLabel = item.org?.name || item.organization || "Punjab Public Service Commission";
            const bpsText = formatBpsRange(item.bps_min, item.bps_max);

            return (
              <article
                key={item.id}
                className="bg-surface-container-lowest rounded-lg border border-surface-container p-5 hover:border-primary-container transition-all flex flex-col gap-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[14px] font-bold text-primary ">
                    {orgLabel}
                  </span>
                  <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-open-bg text-open-text text-[14px] font-semibold border border-open-border">
                    <span className="w-1.5 h-1.5 rounded-full bg-open-text" />
                    <span>Official PPSC Portal</span>
                  </span>
                </div>

                <h2 className="text-[18px] font-bold text-on-surface leading-snug">
                  <Link href={listingHref(item)} className="hover:text-primary transition-colors">
                    {item.title}
                  </Link>
                </h2>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[14px] text-on-surface-variant pb-2 border-b border-surface-container">
                  <span className="tabular-nums text-on-surface inline-flex items-center gap-1">
                    <Pin className="w-3 h-3 text-primary" />
                    <strong className="text-primary">Ref:</strong> {item.external_id}
                  </span>
                  <span aria-hidden="true" className="text-on-surface-variant self-center leading-none select-none">•</span>
                  <span>
                    Schedule / Last Date:{" "}
                    <strong className="text-on-surface">
                      {formatFullDate(item.last_date) ?? "ppsc.gop.pk dekhein"}
                    </strong>
                  </span>
                  {bpsText && (
                    <>
                      <span aria-hidden="true" className="text-on-surface-variant self-center leading-none select-none">•</span>
                      <span className="tabular-nums font-semibold text-primary">{bpsText}</span>
                    </>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                  <a
                    href="https://www.ppsc.gop.pk"
                    rel="noopener noreferrer"
                    target="_blank"
                    className="h-11 px-4 bg-primary hover:bg-ink text-on-primary text-[14px] font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors"
                  >
                    <span>Check Result / DMC on PPSC</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                  <Link
                    href={listingHref(item)}
                    className="h-11 px-4 bg-transparent hover:bg-surface-container text-primary border border-primary text-[14px] font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors"
                  >
                    <FileText className="w-4 h-4" />
                    <span>Vacancy &amp; Merit Details</span>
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
            Is search ke mutabiq koi PPSC listing nahi mili. Aap seedha official PPSC portal par apna
            CNIC aur Case Number darj kar ke Single DMC ya Written Test Result check kar sakte hain.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <a
              href="https://www.ppsc.gop.pk"
              rel="noopener noreferrer"
              target="_blank"
              className="px-4 py-2 rounded-lg bg-primary text-on-primary text-[14px] font-semibold inline-flex items-center gap-2"
            >
              <span>Open ppsc.gop.pk</span>
              <ExternalLink className="w-4 h-4" />
            </a>
            <AlertTriggerButton label="Result Alert Lagayein" variant="secondary" />
          </div>
        </div>
      )}
    </div>
  );
}
