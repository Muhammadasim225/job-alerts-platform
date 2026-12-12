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
    return Array.from(set);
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
      <div className="bg-surface-container-lowest p-5 rounded-lg border border-outline-variant flex flex-col gap-4">
        <div className="flex items-center justify-between border-b border-outline-variant pb-3">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-5 h-5 text-primary" />
            <h2 className="text-[18px] font-bold text-on-surface">
              Aap Kis Program Mein Eligible Hain?
            </h2>
          </div>
          <span className="text-[14px] font-bold text-secondary bg-secondary-fixed px-3 py-1 rounded-full">
            Eligibility Filter
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex flex-col gap-1">
            <label
              htmlFor="adm-level-filter"
              className="text-[14px] font-semibold text-on-surface"
            >
              Program Level
            </label>
            <select
              id="adm-level-filter"
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              className="h-11 px-3 bg-surface-container-low rounded-lg text-on-surface text-[14px] focus:outline-none focus:ring-1 focus:ring-primary"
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
              className="text-[14px] font-semibold text-on-surface"
            >
              Shoba / Subject
            </label>
            <select
              id="adm-subject-filter"
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="h-11 px-3 bg-surface-container-low rounded-lg text-on-surface text-[14px] focus:outline-none focus:ring-1 focus:ring-primary"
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

        <div className="bg-surface-container px-4 py-3 rounded-lg flex flex-wrap items-center justify-between gap-2 text-[14px] font-semibold text-on-surface">
          <span className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-primary" />
            <span>Kul {filtered.length} Matching Programs</span>
          </span>
          {feeBounds && (
            <span className="tabular-nums text-primary font-bold">
              Fee Range: Rs. {feeBounds.min.toLocaleString()}
              {feeBounds.max !== feeBounds.min ? ` – ${feeBounds.max.toLocaleString()}` : ""}
            </span>
          )}
        </div>
      </div>

      {/* Programs Offered Table. Scrolls horizontally on mobile */}
      <div
        id="programs-offered"
        className="bg-surface-container-lowest rounded-lg border border-outline-variant overflow-hidden"
      >
        <div className="p-5 bg-surface-container-low flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-[18px] font-bold text-on-surface">Programs Offered</h2>
            <p className="text-[14px] text-on-surface-variant">
              Degree levels, minimum eligibility criteria aur fee tafseelat
            </p>
          </div>
          <span className="text-primary text-[14px] bg-primary-fixed px-3 py-1 rounded-full font-bold self-start sm:self-auto">
            {sessionLabel}
          </span>
        </div>

        <div aria-label="Programs table, horizontally scrollable" className="overflow-x-auto" tabIndex={0}>
          <table className="w-full min-w-[640px] text-left border-collapse">
            <thead>
              <tr className="bg-surface-container text-on-surface-variant text-[14px] font-bold">
                <th className="py-3 px-4">Program Name</th>
                <th className="py-3 px-4">Level &amp; Duration</th>
                <th className="py-3 px-4">Minimum Eligibility</th>
                <th className="py-3 px-4 text-right">Fee</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant text-[14px] text-on-surface">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-surface-container-low/60 transition-colors">
                  <td className="py-4 px-4 align-top">
                    <span className="font-bold text-on-surface block">{p.name}</span>
                    {p.mode && (
                      <span className="inline-block mt-1 text-[14px] px-2 py-1 rounded-full bg-surface-container-low text-on-surface font-medium">
                        {p.mode}
                      </span>
                    )}
                    {p.via_nts && (
                      <span className="inline-block mt-1 ml-1 text-[14px] px-2 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed font-semibold">
                        NTS Test
                      </span>
                    )}
                  </td>
                  <td className="py-4 px-4 align-top whitespace-nowrap">
                    <span className="font-semibold block">{p.level || "Program"}</span>
                    {p.duration && (
                      <span className="text-on-surface-variant tabular-nums text-[14px]">
                        {p.duration}
                      </span>
                    )}
                  </td>
                  <td className="py-4 px-4 align-top text-on-surface-variant max-w-[300px]">
                    {p.eligibility.length > 0 ? p.eligibility.join(", ") : "Prospectus dekhein"}
                  </td>
                  <td className="py-4 px-4 align-top text-right tabular-nums font-bold text-primary whitespace-nowrap">
                    {p.fee_pkr !== null ? `Rs. ${p.fee_pkr.toLocaleString()}` : "Portal dekhein"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
