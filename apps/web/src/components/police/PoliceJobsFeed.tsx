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

type ForceRegion = "all" | "punjab" | "sindh" | "balochistan" | "kp";
type CadreFilter = "all" | "constable" | "warden" | "operator" | "spu";

/**
 * Interactive search and regional/cadre filter feed for Police & Law Enforcement jobs.
 */
export function PoliceJobsFeed({ listings }: { listings: ListingSummary[] }) {
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState<ForceRegion>("all");
  const [cadre, setCadre] = useState<CadreFilter>("all");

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

      if (region !== "all") {
        if (region === "kp" && !haystack.includes("kp") && !haystack.includes("khyber") && !haystack.includes("peshawar")) {
          return false;
        }
        if (region !== "kp" && !haystack.includes(region)) {
          return false;
        }
      }

      if (cadre === "constable" && !haystack.includes("constable")) return false;
      if (cadre === "warden" && !haystack.includes("warden") && !haystack.includes("traffic")) return false;
      if (cadre === "operator" && !haystack.includes("wireless") && !haystack.includes("operator")) return false;
      if (cadre === "spu" && !haystack.includes("spu") && !haystack.includes("special protection")) return false;

      if (!q) return true;
      return haystack.includes(q);
    });
  }, [listings, query, region, cadre]);

  const regions: { id: ForceRegion; label: string }[] = [
    { id: "all", label: `All Forces (${listings.length})` },
    { id: "punjab", label: "Punjab Police" },
    { id: "sindh", label: "Sindh Police" },
    { id: "balochistan", label: "Balochistan Police" },
    { id: "kp", label: "Khyber Pakhtunkhwa Police" },
  ];

  const cadres: { id: CadreFilter; label: string }[] = [
    { id: "all", label: "All Cadres" },
    { id: "constable", label: "Constable (BPS-7)" },
    { id: "warden", label: "Traffic Warden (BPS-11)" },
    { id: "operator", label: "Wireless Operator" },
    { id: "spu", label: "SPU CPEC Security" },
  ];

  return (
    <div className="flex flex-col gap-5">
      {/* Filter & Search Sub-Bar */}
      <section
        aria-label="Filters and Search"
        className="bg-surface-container-lowest p-4 md:p-5 rounded-xl shadow-sm flex flex-col gap-4 border border-surface-container"
      >
        <div className="relative w-full">
          <Search className="w-5 h-5 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by District, Post, Force (e.g. Lahore Constable, Karachi SPU, Traffic Warden)..."
            className="w-full h-12 pl-11 pr-4 rounded-lg bg-surface-container-low text-on-surface text-[14px] placeholder:text-on-surface-variant focus:outline-none focus:ring-2 focus:ring-primary-container transition-all"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider">
            Regional Force Filter:
          </span>
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {regions.map((r) => {
              const active = region === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRegion(r.id)}
                  className={`px-3.5 py-1.5 rounded-full text-[13px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? "bg-primary text-on-primary shadow-sm"
                      : "bg-surface-container hover:bg-surface-container-high text-on-surface"
                  }`}
                >
                  {r.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-2 border-t border-surface-container text-[12px] font-semibold">
          <span className="text-on-surface-variant shrink-0">Cadre:</span>
          {cadres.map((c) => {
            const active = cadre === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setCadre(c.id)}
                className={`px-2.5 py-1 rounded shrink-0 transition-colors cursor-pointer ${
                  active
                    ? "bg-secondary-fixed text-on-secondary-fixed"
                    : "bg-surface-container hover:bg-surface-container-high text-on-surface"
                }`}
              >
                {c.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Listings */}
      {filtered.length > 0 ? (
        <div className="flex flex-col gap-4">
          {filtered.map((item) => {
            const orgLabel = item.org?.name || item.organization || "Police Department";
            const bpsText = formatBpsRange(item.bps_min, item.bps_max);
            const locationText = [...item.cities, ...item.provinces].slice(0, 4).join(", ") || "All Districts";
            const applyHref = item.apply_url || item.url;

            return (
              <article
                key={item.id}
                className="bg-surface-container-lowest p-5 md:p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow flex flex-col gap-3 border border-surface-container"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed text-[11px] font-semibold">
                      {orgLabel}
                    </span>
                    <span className="font-mono text-[11px] text-on-surface-variant">
                      Ref: {item.external_id}
                    </span>
                  </div>

                  {(() => {
                    const daysLeft = daysLeftPkt(item.last_date, item.days_left);
                    return daysLeft !== null && daysLeft >= 0 ? (
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-error-container text-on-error-container text-[11px] font-semibold">
                        <AlarmClock className="w-3.5 h-3.5" />
                        <span>{daysLeft === 0 ? "Aaj aakhri din" : `${daysLeft} din baqi`}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container text-[11px] font-semibold">
                        <span>{daysLeft !== null && daysLeft < 0 ? "Closed" : "Open"}</span>
                      </span>
                    );
                  })()}
                </div>

                <div>
                  <h3 className="text-[19px] font-bold text-on-surface leading-snug">
                    <Link href={listingHref(item)} className="hover:text-primary transition-colors">
                      {item.title}
                    </Link>
                  </h3>
                  <div className="flex flex-wrap items-center gap-3 text-[13px] font-semibold text-primary mt-1">
                    {item.posts_count > 0 && <span>{item.posts_count.toLocaleString()} Vacancies</span>}
                    {bpsText && <span className="font-mono">{bpsText}</span>}
                    <span className="text-on-surface-variant font-normal inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-primary" />
                      {locationText}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-surface-container">
                  <span className="font-mono text-[12px] text-on-surface-variant">
                    Last Date: {formatFullDate(item.last_date) ?? "Official advert dekhein"}
                  </span>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Link
                      href={listingHref(item)}
                      className="px-3.5 py-2 rounded-lg bg-surface-container hover:bg-surface-container-high text-primary text-[13px] font-semibold transition-colors inline-flex items-center gap-1.5"
                    >
                      <FileText className="w-4 h-4" />
                      <span>Criteria &amp; Details</span>
                    </Link>
                    <a
                      href={applyHref}
                      rel="noopener noreferrer"
                      target="_blank"
                      className="px-4 py-2 rounded-lg bg-primary-container hover:bg-primary text-on-primary text-[13px] font-semibold transition-colors inline-flex items-center gap-1.5"
                    >
                      <span>Apply / Official Portal</span>
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="bg-surface-container-lowest p-6 rounded-xl border border-surface-container text-center flex flex-col items-center gap-3">
          <CheckCircle2 className="w-8 h-8 text-primary" />
          <p className="text-[14px] text-on-surface-variant max-w-md">
            Is filter ke mutabiq koi active Police recruitment listing nahi mili. Aap free
            WhatsApp alert laga sakte hain taake nayi bharti aate hi khabar mil jaye.
          </p>
          <AlertTriggerButton label="Free Police Alert Lagayein" variant="hero" />
        </div>
      )}
    </div>
  );
}
