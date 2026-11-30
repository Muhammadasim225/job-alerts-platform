"use client";

import { useMemo, useState } from "react";
import { Filter, SlidersHorizontal } from "lucide-react";
import type { ProgramOut } from "@/lib/api/types";

export function AdmissionProgramsTable({
  programs,
  sessionLabel,
}: {
  programs: ProgramOut[];
  sessionLabel: string;
}) {
  const [levelFilter, setLevelFilter] = useState("all");
  const [subjectFilter, setSubjectFilter] = useState("all");

  const levels = useMemo(() => {
    const set = new Set<string>();
    for (const p of programs) {
      if (p.level) set.add(p.level);
    }
    return Array.from(set);
  }, [programs]);

  const subjects = useMemo(() => {
    const set = new Set<string>();
    for (const p of programs) {
      for (const s of p.subjects) set.add(s);
    }
    return Array.from(set).slice(0, 20);
  }, [programs]);

  const filtered = useMemo(() => {
    return programs.filter((p) => {
      const levelOk = levelFilter === "all" || p.level === levelFilter;
      const subjectOk = subjectFilter === "all" || p.subjects.includes(subjectFilter);
      return levelOk && subjectOk;
    });
  }, [programs, levelFilter, subjectFilter]);

  const feeBounds = useMemo(() => {
    const fees = filtered
      .map((p) => p.fee_pkr)
      .filter((f): f is number => f !== null && f > 0);
    if (fees.length === 0) return null;
    return { min: Math.min(...fees), max: Math.max(...fees) };
  }, [filtered]);

  if (programs.length === 0) return null;

  return (
    <div className="flex flex-col gap-6">
      {/* Interactive Eligibility Filter */}
      <div className="bg-surface-container-lowest p-5 rounded-xl border border-outline-variant/20 shadow-sm flex flex-col gap-4">
        <div className="flex items-center justify-between border-b border-surface-container pb-3">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-5 h-5 text-primary" />
            <h2 className="text-[18px] font-bold text-on-surface">
              Aap Kis Program Mein Eligible Hain?
            </h2>
          </div>
          <span className="text-[11px] font-bold text-secondary bg-secondary-fixed px-2.5 py-0.5 rounded-full">
            Instant Eligibility Filter
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex flex-col gap-1">
            <label
              htmlFor="adm-level-filter"
              className="text-[12px] font-semibold text-on-surface"
            >
              Program Level
            </label>
            <select
              id="adm-level-filter"
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              className="h-11 px-3 bg-surface-container-low rounded-lg text-on-surface text-[13px] focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="all">Tamam Levels ({programs.length})</option>
              {levels.map((lv) => (
                <option key={lv} value={lv}>
                  {lv}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="adm-subject-filter"
              className="text-[12px] font-semibold text-on-surface"
            >
              Shoba / Subject
            </label>
            <select
              id="adm-subject-filter"
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="h-11 px-3 bg-surface-container-low rounded-lg text-on-surface text-[13px] focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="all">Tamam Shobay (All Disciplines)</option>
              {subjects.map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="bg-surface-container px-4 py-2.5 rounded-lg flex flex-wrap items-center justify-between gap-2 text-[13px] font-semibold text-on-surface">
          <span className="flex items-center gap-1.5">
            <Filter className="w-4 h-4 text-primary" />
            <span>Kul {filtered.length} Matching Programs</span>
          </span>
          {feeBounds && (
            <span className="font-mono text-primary font-bold">
              Fee Range: Rs. {feeBounds.min.toLocaleString()}
              {feeBounds.max !== feeBounds.min ? ` – ${feeBounds.max.toLocaleString()}` : ""}
            </span>
          )}
        </div>
      </div>

      {/* Programs Offered Table (Desktop) + Cards (Mobile) */}
      <div
        id="programs-offered"
        className="bg-surface-container-lowest rounded-xl border border-outline-variant/20 shadow-sm overflow-hidden"
      >
        <div className="p-5 bg-surface-container-low flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-[18px] font-bold text-on-surface">Programs Offered</h2>
            <p className="text-[13px] text-on-surface-variant">
              Degree levels, minimum eligibility criteria aur fee tafseelat
            </p>
          </div>
          <span className="text-primary text-[11px] bg-primary-fixed px-3 py-1 rounded-full font-bold self-start sm:self-auto">
            {sessionLabel}
          </span>
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container text-on-surface-variant text-[12px] font-bold">
                <th className="py-3 px-4">Program Name</th>
                <th className="py-3 px-4">Level &amp; Duration</th>
                <th className="py-3 px-4">Minimum Eligibility</th>
                <th className="py-3 px-4 text-right">Fee</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container text-[13px] text-on-surface">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-surface-container-low/60 transition-colors">
                  <td className="py-3.5 px-4 align-top">
                    <span className="font-bold text-primary block">{p.name}</span>
                    {p.mode && (
                      <span className="inline-block mt-1 text-[11px] px-2 py-0.5 rounded bg-surface-container-high text-on-surface font-medium">
                        {p.mode}
                      </span>
                    )}
                    {p.via_nts && (
                      <span className="inline-block mt-1 ml-1 text-[11px] px-2 py-0.5 rounded bg-secondary-fixed text-on-secondary-fixed font-semibold">
                        NTS Test
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 align-top whitespace-nowrap">
                    <span className="font-semibold block">{p.level || "Program"}</span>
                    {p.duration && (
                      <span className="text-on-surface-variant font-mono text-[12px]">
                        {p.duration}
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 align-top text-on-surface-variant max-w-[300px]">
                    {p.eligibility.length > 0 ? p.eligibility.join(", ") : "Prospectus dekhein"}
                  </td>
                  <td className="py-3.5 px-4 align-top text-right font-mono font-bold text-primary whitespace-nowrap">
                    {p.fee_pkr !== null ? `Rs. ${p.fee_pkr.toLocaleString()}` : "Portal dekhein"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden divide-y divide-surface-container">
          {filtered.map((p) => (
            <div key={p.id} className="p-4 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-[15px] font-bold text-primary">{p.name}</h3>
                {p.fee_pkr !== null && (
                  <span className="font-mono text-[12px] font-bold text-primary shrink-0">
                    Rs. {p.fee_pkr.toLocaleString()}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
                {p.level && (
                  <span className="px-2 py-0.5 rounded bg-surface-container text-on-surface">
                    {p.level}
                  </span>
                )}
                {p.duration && (
                  <span className="px-2 py-0.5 rounded bg-surface-container-low text-on-surface-variant">
                    {p.duration}
                  </span>
                )}
                {p.mode && (
                  <span className="px-2 py-0.5 rounded bg-surface-container-high text-primary">
                    {p.mode}
                  </span>
                )}
              </div>
              {p.eligibility.length > 0 && (
                <p className="text-[12px] text-on-surface-variant">{p.eligibility.join(", ")}</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
