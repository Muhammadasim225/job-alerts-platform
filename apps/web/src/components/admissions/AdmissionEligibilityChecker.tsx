"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Info } from "lucide-react";
import type { ProgramOut } from "@/lib/api/types";

const QUALIFICATION_OPTIONS = [
  { value: "matric", label: "Matric / O-Level" },
  { value: "inter", label: "F.Sc / FA / Intermediate" },
  { value: "bachelor", label: "Bachelor / BS / BA / B.Sc" },
  { value: "master", label: "Master / MS / M.Phil" },
];

const LEVEL_RANK: Record<string, number> = {
  matric: 1,
  ssc: 1,
  inter: 2,
  hssc: 2,
  fsc: 2,
  diploma: 2,
  bachelor: 3,
  bs: 3,
  bsn: 3,
  master: 4,
  ms: 4,
  mphil: 4,
  phd: 5,
};

function inferMinRank(program: ProgramOut): number {
  const haystack = [program.level ?? "", ...program.eligibility].join(" ").toLowerCase();
  if (haystack.includes("master") || haystack.includes("ms") || haystack.includes("mphil")) {
    return 3;
  }
  if (haystack.includes("bs") || haystack.includes("bachelor") || haystack.includes("fsc") || haystack.includes("inter")) {
    return 2;
  }
  if (haystack.includes("matric")) {
    return 1;
  }
  return 0;
}

function matchesProgram(program: ProgramOut, age: number, userRank: number): boolean {
  if (age > 0) {
    if (program.age_min !== null && age < program.age_min) return false;
    if (program.age_max !== null && age > program.age_max) return false;
  }
  const minRank = inferMinRank(program);
  if (userRank > 0 && minRank > 0 && userRank < minRank) return false;
  return true;
}

/**
 * Interactive eligibility checker for admission detail pages.
 * Matches the user's qualification and age against the announced programs'
 * own age limits and stated eligibility text. The result is only an
 * indication. Final eligibility is decided by the official prospectus.
 */
export function AdmissionEligibilityChecker({
  programs,
  provinces,
  orgShort,
}: {
  programs: ProgramOut[];
  provinces: string[];
  orgShort: string;
}) {
  const [qualification, setQualification] = useState("");
  const [domicile, setDomicile] = useState("");
  const [ageStr, setAgeStr] = useState("");

  const age = Number.parseInt(ageStr, 10) || 0;
  const userRank = qualification ? LEVEL_RANK[qualification] ?? 0 : 0;
  const hasInput = qualification !== "" || ageStr !== "";

  const matchedPrograms = useMemo(
    () => programs.filter((p) => matchesProgram(p, age, userRank)),
    [programs, age, userRank]
  );

  const provinceOptions = useMemo(() => {
    const base = ["All Pakistan", "Punjab", "Sindh", "KPK", "Balochistan", "AJK / GB"];
    return Array.from(new Set([...provinces, ...base]));
  }, [provinces]);

  const maxAgeAllowed = useMemo(() => {
    const ages = programs.map((p) => p.age_max).filter((a): a is number => a !== null);
    return ages.length > 0 ? Math.max(...ages) : null;
  }, [programs]);

  const isAgeOver = maxAgeAllowed !== null && age > maxAgeAllowed;
  const isEligible = !isAgeOver && (programs.length === 0 || matchedPrograms.length > 0);

  return (
    <section className="bg-surface-container-lowest p-5 md:p-6 rounded-lg border border-outline-variant flex flex-col gap-5">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary-fixed text-on-primary-fixed flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-[18px] font-bold text-on-surface">
              {orgShort} Admission Eligibility Checker
            </h2>
            <p className="text-[14px] text-on-surface-variant">
              Apni taleem aur umar darj karein. Ye sirf aik andaza hai, final eligibility official prospectus se tasdeeq karein
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <div className="flex flex-col gap-1">
          <label className="text-[14px] font-semibold text-on-surface" htmlFor="adm-qual">
            Qualification
          </label>
          <select
            id="adm-qual"
            value={qualification}
            onChange={(e) => setQualification(e.target.value)}
            className="h-11 px-3 bg-surface-container-low rounded-lg text-[14px] text-on-surface focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary"
          >
            <option value="">Select karein</option>
            {QUALIFICATION_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <span className="text-[14px] text-on-surface-variant">Apna result card check kar lein</span>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-[14px] font-semibold text-on-surface" htmlFor="adm-domicile">
            Domicile / Province
          </label>
          <select
            id="adm-domicile"
            value={domicile}
            onChange={(e) => setDomicile(e.target.value)}
            className="h-11 px-3 bg-surface-container-low rounded-lg text-[14px] text-on-surface focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary"
          >
            <option value="">Select karein</option>
            {provinceOptions.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          <span className="text-[14px] text-on-surface-variant">Domicile ki tafseel prospectus mein dekhein</span>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-[14px] font-semibold text-on-surface" htmlFor="adm-age">
            Umar (Age in Years)
          </label>
          <input
            id="adm-age"
            type="number"
            min={14}
            max={60}
            value={ageStr}
            onChange={(e) => setAgeStr(e.target.value)}
            placeholder="Masalan 19"
            className="h-11 px-3 bg-surface-container-low rounded-lg tabular-nums text-[14px] font-semibold text-on-surface placeholder:text-on-surface-variant placeholder:font-normal focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary"
          />
          <span className="text-[14px] text-on-surface-variant">
            {maxAgeAllowed ? `Max age: ${maxAgeAllowed} Years` : "As per official prospectus"}
          </span>
        </div>
      </div>

      {/* Result Banner */}
      {!hasInput ? (
        <div className="p-4 rounded-lg bg-surface-container-low flex items-start gap-3">
          <Info className="w-6 h-6 text-primary shrink-0 mt-1" />
          <div>
            <p className="text-[16px] font-bold text-on-surface">
              Apni taleem aur umar darj karein
            </p>
            <p className="text-[14px] text-on-surface-variant mt-1">
              Upar apni qualification aur umar muntakhab karein. Phir yahan andaza dikhaya jayega.
            </p>
          </div>
        </div>
      ) : isAgeOver ? (
        <div className="p-4 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-6 h-6 text-[#92400E] shrink-0 mt-1" />
            <div>
              <p className="text-[16px] font-bold text-[#92400E]">
                Age Limit Exceeded (General Quota)
              </p>
              <p className="text-[14px] text-[#92400E] mt-1">
                Announced programs ke mutabiq aam umar ki had {maxAgeAllowed} saal hai. Reserved ya in-service quota ki tafseel official notice mein dekhein. Ye sirf aik andaza hai.
              </p>
            </div>
          </div>
        </div>
      ) : isEligible ? (
        <div className="p-4 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 text-[#065F46] shrink-0 mt-1" />
            <div>
              <p className="text-[16px] font-bold text-[#065F46]">
                {programs.length > 0
                  ? `${matchedPrograms.length} of ${programs.length} announced programs match karte hain`
                  : "Aapka criteria buniyadi shart par pura utarta hai"}
              </p>
              <p className="text-[14px] text-on-surface-variant mt-1">
                Ye sirf aik andaza hai. Final eligibility, merit aur fee official prospectus se tasdeeq karein.
              </p>
              {age > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  <span className="text-[14px] tabular-nums bg-surface-container-lowest px-2 py-1 rounded text-secondary">
                    Age: {age} yrs
                  </span>
                </div>
              )}
            </div>
          </div>
          <a
            href="#schedule-table"
            className="shrink-0 h-11 px-4 inline-flex items-center bg-primary text-on-primary rounded-lg text-[14px] font-semibold hover:bg-ink transition-colors"
          >
            Schedule Dekhein
          </a>
        </div>
      ) : (
        <div className="p-4 rounded-lg bg-surface-container-low flex items-start gap-3">
          <AlertTriangle className="w-6 h-6 text-[#92400E] shrink-0 mt-1" />
          <div>
            <p className="text-[16px] font-bold text-on-surface">
              Selected Qualification Ke Liye Program Match Nahi Hua
            </p>
            <p className="text-[14px] text-on-surface-variant mt-1">
              Qualification ya age filter badal kar neeche programs table mein eligibility check karein. Ye sirf aik andaza hai. Final shart official prospectus mein hoti hai.
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
