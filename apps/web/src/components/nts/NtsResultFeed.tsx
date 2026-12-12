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
import { formatFullDate, listingHref } from "@/lib/domain/dates";
import { AlertTriggerButton } from "@/components/alerts/AlertTriggerButton";

type ResultFilter = "all" | "recent" | "aptitude" | "cities";

/**
 * Interactive search and filter feed for NTS Results & Merit Lists.
 */
export function NtsResultFeed({ listings }: { listings: ListingSummary[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<ResultFilter>("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return listings.filter((item) => {
      const titleLower = item.title.toLowerCase();
      if (filter === "aptitude" && !titleLower.includes("nat") && !titleLower.includes("gat")) {
        return false;
      }
      if (filter === "cities" && item.cities.length === 0) {
        return false;
      }
      if (filter === "recent" && item.is_expired) {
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
  }, [listings, query, filter]);

  const pills: { id: ResultFilter; label: string }[] = [
    { id: "all", label: `All NTS Projects (${listings.length})` },
    { id: "recent", label: "Active / Recent" },
    { id: "aptitude", label: "NAT / GAT Aptitude" },
    { id: "cities", label: "City Centers Listed" },
  ];

  return (
    <div className="flex flex-col gap-5">
      {/* Search & Filter Controls Card */}
      <div className="bg-surface-container-lowest p-4 md:p-5 rounded-lg border border-outline-variant flex flex-col gap-3">
        <div className="relative w-full">
          <Search className="w-5 h-5 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="NTS results talash karein"
            placeholder="Apna project name, post, department ya test date darj karein (e.g. WAPDA, DRAP, NAT, Rescue 1122)..."
            className="w-full h-12 pl-10 pr-4 rounded-lg bg-surface-container-low text-on-surface placeholder:text-on-surface-variant text-[16px] focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {pills.map((pill) => {
            const active = filter === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => setFilter(pill.id)}
                className={`px-4 py-2 rounded-full text-[14px] font-semibold shrink-0 transition-colors cursor-pointer ${
                  active
                    ? "bg-primary-container text-on-primary"
                    : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container"
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Result Directory Listings */}
      {filtered.length > 0 ? (
        <div className="flex flex-col gap-4">
          {filtered.map((item) => {
            const orgLabel = item.org?.name || item.organization || "National Testing Service";
            const resultHref = "https://www.nts.org.pk/new/results.php";

            return (
              <article
                key={item.id}
                className="bg-surface-container-lowest p-5 rounded-lg border border-outline-variant transition- flex flex-col gap-3"
              >
                <div className="flex items-start justify-between gap-2 flex-wrap">
                  <span className="text-[14px] font-semibold text-secondary ">
                    {orgLabel}
                  </span>
                  <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[14px] font-semibold bg-open-bg text-open-text">
                    <span className="w-2 h-2 rounded-full bg-open-text" />
                    <span>Official Portal Synced</span>
                  </span>
                </div>

                <h2 className="text-[18px] font-bold text-primary leading-snug">
                  <Link href={listingHref(item)} className="hover:underline">
                    {item.title}
                  </Link>
                </h2>

                <div className="flex flex-wrap items-center gap-y-1 gap-x-3 text-[14px] font-semibold text-on-surface-variant">
                  <span>
                    Closing / Schedule:{" "}
                    <strong className="text-on-surface">
                      {formatFullDate(item.last_date) ?? "Official portal dekhein"}
                    </strong>
                  </span>
                  {item.posts_count > 0 && (
                    <>
                      <span aria-hidden="true" className="text-on-surface-variant self-center leading-none select-none">•</span>
                      <span className="tabular-nums">{item.posts_count} Posts</span>
                    </>
                  )}
                  <span className="inline-flex items-center gap-1 tabular-nums text-on-surface-variant">
                    <Pin className="w-3 h-3" />
                    {item.external_id}
                  </span>
                </div>

                <div className="pt-1 flex flex-wrap items-center gap-3">
                  <a
                    href={resultHref}
                    rel="noopener noreferrer"
                    target="_blank"
                    className="h-10 px-4 rounded-lg bg-primary text-on-primary text-[14px] font-semibold inline-flex items-center gap-2 hover:bg-ink transition-colors"
                  >
                    <span>Check Result on Official NTS Portal</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                  <Link
                    href={listingHref(item)}
                    className="h-10 px-4 rounded-lg bg-surface-container text-secondary text-[14px] font-semibold inline-flex items-center gap-2 hover:bg-surface-container-low transition-colors"
                  >
                    <FileText className="w-4 h-4" />
                    <span>Details &amp; Merit Info</span>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="bg-surface-container-lowest p-6 rounded-lg border border-outline-variant text-center flex flex-col items-center gap-3">
          <CheckCircle2 className="w-8 h-8 text-primary" />
          <p className="text-[14px] text-on-surface-variant max-w-md">
            Is search ke mutabiq koi project nahi mila. Aap seedha official NTS Results portal par
            apna 13-digit CNIC darj kar ke result check kar sakte hain.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <a
              href="https://www.nts.org.pk/new/results.php"
              rel="noopener noreferrer"
              target="_blank"
              className="px-4 py-2 rounded-lg bg-primary text-on-primary text-[14px] font-semibold inline-flex items-center gap-2"
            >
              <span>Open nts.org.pk/results</span>
              <ExternalLink className="w-4 h-4" />
            </a>
            <AlertTriggerButton label="Result Alert Lagayein" variant="secondary" />
          </div>
        </div>
      )}
    </div>
  );
}
