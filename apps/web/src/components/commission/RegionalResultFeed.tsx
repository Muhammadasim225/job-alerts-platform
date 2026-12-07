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

type CommissionTab = "all" | "ajkpsc" | "gbpsc";
type DisciplineFilter = "all" | "active" | "cce" | "bps16";

/**
 * Combined interactive result feed for AJKPSC and GBPSC regional commissions.
 */
export function RegionalResultFeed({
  ajkListings,
  gbListings,
}: {
  ajkListings: ListingSummary[];
  gbListings: ListingSummary[];
}) {
  const [commission, setCommission] = useState<CommissionTab>("all");
  const [discipline, setDiscipline] = useState<DisciplineFilter>("all");
  const [query, setQuery] = useState("");

  const combined = useMemo(() => [...ajkListings, ...gbListings], [ajkListings, gbListings]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return combined.filter((item) => {
      if (commission !== "all" && item.source.toLowerCase() !== commission) {
        return false;
      }
      if (discipline === "active" && item.is_expired) return false;
      if (
        discipline === "cce" &&
        !item.title.toLowerCase().includes("cce") &&
        !item.title.toLowerCase().includes("competitive")
      ) {
        return false;
      }
      if (discipline === "bps16" && (item.bps_min === null || item.bps_min < 16)) {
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
  }, [combined, commission, discipline, query]);

  return (
    <div className="flex flex-col gap-5">
      {/* Switcher + Search + Filter Controls */}
      <div className="bg-surface-container-lowest rounded-xl border border-outline-variant/40 p-4 shadow-sm flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 bg-surface-container p-1 rounded-lg overflow-x-auto no-scrollbar">
            {[
              { id: "all" as const, label: `All Regional (${combined.length})` },
              { id: "ajkpsc" as const, label: `AJKPSC (${ajkListings.length})` },
              { id: "gbpsc" as const, label: `GBPSC (${gbListings.length})` },
            ].map((tab) => {
              const active = commission === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCommission(tab.id)}
                  className={`px-3 py-1.5 rounded-md text-[13px] font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    active
                      ? "bg-primary text-on-primary shadow-sm"
                      : "text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Post, Dept, CCE, SST..."
              className="w-full h-10 pl-9 pr-3 rounded-lg border border-outline-variant bg-surface text-[13px] text-on-surface placeholder:text-on-surface-variant/70 focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-outline-variant/20">
          {[
            { id: "all" as const, label: "All" },
            { id: "active" as const, label: "Active / Recent" },
            { id: "cce" as const, label: "Combined Competitive (CCE)" },
            { id: "bps16" as const, label: "BPS-16 & Above" },
          ].map((pill) => {
            const active = discipline === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => setDiscipline(pill.id)}
                className={`px-3 py-1 rounded-full text-[12px] font-semibold transition-colors cursor-pointer ${
                  active
                    ? "bg-primary text-on-primary"
                    : "bg-surface-container text-on-surface-variant hover:bg-surface-container-high"
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Gazette Cards */}
      {filtered.length > 0 ? (
        <div className="flex flex-col gap-4">
          {filtered.map((item) => {
            const isGb = item.source.toLowerCase() === "gbpsc";
            const portalUrl = isGb ? "https://www.fpsc.gov.pk" : "https://ajkpsc.gov.pk";
            const badgeText = isGb ? "GBPSC Regional" : "AJKPSC Official";
            const bpsText = formatBpsRange(item.bps_min, item.bps_max);

            return (
              <article
                key={item.id}
                className="bg-surface-container-lowest rounded-xl border border-outline-variant/40 p-5 shadow-sm hover:border-primary/50 transition-colors flex flex-col gap-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[11px] px-2.5 py-0.5 rounded font-semibold uppercase ${
                        isGb ? "bg-secondary/10 text-secondary" : "bg-primary/10 text-primary"
                      }`}
                    >
                      {badgeText}
                    </span>
                    <span className="text-[11px] font-mono text-on-surface-variant inline-flex items-center gap-1">
                      <Pin className="w-3 h-3" />
                      {item.external_id}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-800 text-[11px] font-semibold px-3 py-1 rounded-full border border-emerald-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                    <span>Official Portal Synced</span>
                  </span>
                </div>

                <h2 className="text-[17px] md:text-[18px] text-on-surface font-semibold leading-snug">
                  <Link href={listingHref(item)} className="hover:text-primary transition-colors">
                    {item.title}
                  </Link>
                </h2>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-on-surface-variant">
                  <span>
                    Schedule:{" "}
                    <strong className="text-on-surface">
                      {formatFullDate(item.last_date) ?? "Official portal dekhein"}
                    </strong>
                  </span>
                  {item.posts_count > 0 && (
                    <>
                      <span>•</span>
                      <span className="font-mono font-semibold text-on-surface">
                        {item.posts_count} Vacancies
                      </span>
                    </>
                  )}
                  {bpsText && (
                    <>
                      <span>•</span>
                      <span className="font-mono font-semibold text-primary">{bpsText}</span>
                    </>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-outline-variant/20">
                  <a
                    href={portalUrl}
                    rel="noopener noreferrer"
                    target="_blank"
                    className="inline-flex items-center gap-1.5 bg-primary hover:bg-primary-container text-on-primary text-[13px] font-semibold px-4 py-2 rounded-lg transition-colors shadow-sm"
                  >
                    <span>Check Result / DMC ({isGb ? "GBPSC" : "AJKPSC"})</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                  <Link
                    href={listingHref(item)}
                    className="inline-flex items-center gap-1.5 border border-primary text-primary hover:bg-primary/5 text-[13px] font-semibold px-4 py-2 rounded-lg transition-colors"
                  >
                    <FileText className="w-4 h-4" />
                    <span>Details &amp; Cut-off</span>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant/40 text-center flex flex-col items-center gap-3">
          <CheckCircle2 className="w-8 h-8 text-primary" />
          <p className="text-[14px] text-on-surface-variant max-w-md">
            Is filter ke mutabiq koi AJKPSC ya GBPSC notice nahi mila. Aap seedha official portals
            par apna 13-digit CNIC enter kar ke result aur DMC check kar sakte hain.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <a
              href="https://ajkpsc.gov.pk"
              rel="noopener noreferrer"
              target="_blank"
              className="px-4 py-2 rounded-lg bg-primary text-on-primary text-[13px] font-semibold inline-flex items-center gap-1.5"
            >
              <span>ajkpsc.gov.pk</span>
              <ExternalLink className="w-4 h-4" />
            </a>
            <a
              href="https://www.fpsc.gov.pk"
              rel="noopener noreferrer"
              target="_blank"
              className="px-4 py-2 rounded-lg bg-secondary text-on-secondary text-[13px] font-semibold inline-flex items-center gap-1.5"
            >
              <span>fpsc.gov.pk/gbpsc</span>
              <ExternalLink className="w-4 h-4" />
            </a>
            <AlertTriggerButton label="Regional Alert Lagayein" variant="secondary" />
          </div>
        </div>
      )}
    </div>
  );
}
