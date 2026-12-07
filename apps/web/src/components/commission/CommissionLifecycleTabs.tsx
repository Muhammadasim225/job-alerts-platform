"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Award,
  BadgeCheck,
  Briefcase,
  Calendar,
  ExternalLink,
  Search,
} from "lucide-react";
import type { ListingSummary } from "@/lib/api/types";
import { daysLeftPkt, formatFullDate, listingHref } from "@/lib/domain/dates";
import { AlertTriggerButton } from "@/components/alerts/AlertTriggerButton";

type TabId = "jobs" | "slips" | "dates" | "results";

export function CommissionLifecycleTabs({
  commissionName,
  officialUrl,
  listings,
}: {
  commissionName: string;
  officialUrl: string;
  listings: ListingSummary[];
}) {
  const [tab, setTab] = useState<TabId>("jobs");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return listings;
    return listings.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        (item.organization || "").toLowerCase().includes(q) ||
        item.external_id.toLowerCase().includes(q)
    );
  }, [listings, query]);

  const tabs: { id: TabId; label: string; count?: number; icon: typeof Briefcase }[] = [
    { id: "jobs", label: `Open Jobs (${listings.length})`, icon: Briefcase },
    { id: "slips", label: "Roll Number Slip", icon: BadgeCheck },
    { id: "dates", label: "Test Dates", icon: Calendar },
    { id: "results", label: "Results", icon: Award },
  ];

  return (
    <div className="flex flex-col gap-4">
      {/* Interactive Lifecycle Pill Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              type="button"
              className={`flex-shrink-0 h-10 px-4 rounded-full text-[14px] font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                active
                  ? "bg-primary-container text-on-primary shadow-sm"
                  : "bg-surface-container-high text-on-surface hover:bg-secondary-fixed"
              }`}
            >
              <Icon className={`w-[18px] h-[18px] ${active ? "text-on-primary" : "text-primary"}`} />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Filter / Project Search Bar */}
      <div className="relative w-full">
        <Search className="w-5 h-5 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Project, department ya post talash karein..."
          className="w-full h-12 pl-10 pr-4 rounded-lg bg-surface-container-lowest text-on-surface text-[14px] shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
        />
      </div>

      {/* Tab Content */}
      {tab === "jobs" && (
        <div className="flex flex-col gap-3">
          {filtered.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filtered.map((item) => {
                const daysLeft = daysLeftPkt(item.last_date, item.days_left);
                return (
                <article
                  key={item.id}
                  className="bg-surface-container-lowest rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed">
                      {item.source.toUpperCase()}
                    </span>
                    {daysLeft !== null && daysLeft >= 0 && (
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                          daysLeft <= 3
                            ? "bg-error-container text-on-error-container"
                            : "bg-tertiary-fixed text-on-tertiary-fixed"
                        }`}
                      >
                        {daysLeft === 0 ? "Aaj aakhri din" : `${daysLeft} din baqi`}
                      </span>
                    )}
                  </div>

                  <h3 className="text-[17px] font-semibold text-on-surface leading-snug">
                    <Link className="hover:text-primary" href={listingHref(item)}>
                      {item.title}
                    </Link>
                  </h3>

                  <div className="flex items-center justify-between pt-2 border-t border-surface-container text-[13px]">
                    <span className="font-mono font-semibold text-primary">
                      Last Date: {formatFullDate(item.last_date) ?? "Advert dekhein"}
                    </span>
                    <Link
                      href={listingHref(item)}
                      className="text-[13px] font-semibold text-primary hover:underline"
                    >
                      Details &amp; Apply →
                    </Link>
                  </div>
                </article>
                );
              })}
            </div>
          ) : (
            <div className="p-4 bg-surface-container-lowest rounded-xl text-[14px] text-on-surface-variant">
              Is waqt {commissionName} ki koi matching open listing database mein mojood nahi. Official portal check karein ya free alert lagayein.
            </div>
          )}
        </div>
      )}

      {(tab === "slips" || tab === "dates" || tab === "results") && (
        <div className="bg-surface-container-lowest rounded-xl p-5 shadow-sm flex flex-col gap-3">
          <h3 className="text-[18px] font-semibold text-primary">
            {commissionName}{" "}
            {tab === "slips"
              ? "Roll Number Slip"
              : tab === "dates"
                ? "Test Dates"
                : "Results & Merit Lists"}
          </h3>
          <p className="text-[14px] text-on-surface-variant leading-relaxed">
            Automated roll-number slip aur result tracking agle phase mein shamil ki jayegi. Is waqt aap seedha{" "}
            <strong>{commissionName}</strong> ke official portal par apna CNIC darj kar ke tasdeeq kar sakte hain, ya free alert laga sakte hain.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            {commissionName === "NTS" && tab === "slips" && (
              <Link
                href="/nts/roll-number-slip"
                className="h-10 px-4 rounded-lg bg-primary-container text-on-primary text-[14px] font-semibold inline-flex items-center gap-1.5 shadow-sm hover:bg-primary"
              >
                <span>NTS Roll Number Slip Hub 2026</span>
                <BadgeCheck className="w-4 h-4" />
              </Link>
            )}
            {commissionName === "NTS" && tab === "results" && (
              <Link
                href="/nts/result"
                className="h-10 px-4 rounded-lg bg-primary-container text-on-primary text-[14px] font-semibold inline-flex items-center gap-1.5 shadow-sm hover:bg-primary"
              >
                <span>NTS Result 2026 (Check by CNIC)</span>
                <Award className="w-4 h-4" />
              </Link>
            )}
            {commissionName === "PPSC" && tab === "results" && (
              <Link
                href="/ppsc/result"
                className="h-10 px-4 rounded-lg bg-primary-container text-on-primary text-[14px] font-semibold inline-flex items-center gap-1.5 shadow-sm hover:bg-primary"
              >
                <span>PPSC Written Test Results 2026</span>
                <Award className="w-4 h-4" />
              </Link>
            )}
            {commissionName === "FPSC" && tab === "results" && (
              <Link
                href="/fpsc/result"
                className="h-10 px-4 rounded-lg bg-primary-container text-on-primary text-[14px] font-semibold inline-flex items-center gap-1.5 shadow-sm hover:bg-primary"
              >
                <span>FPSC CSS &amp; GR Results 2026</span>
                <Award className="w-4 h-4" />
              </Link>
            )}
            <a
              href={officialUrl}
              rel="noopener"
              target="_blank"
              className="h-10 px-4 rounded-lg bg-primary text-on-primary text-[14px] font-semibold inline-flex items-center gap-1.5 shadow-sm hover:bg-primary-container"
            >
              <span>Official {commissionName} Portal</span>
              <ExternalLink className="w-4 h-4" />
            </a>
            <AlertTriggerButton label="Alert Lagayein" variant="secondary" />
          </div>
        </div>
      )}
    </div>
  );
}
