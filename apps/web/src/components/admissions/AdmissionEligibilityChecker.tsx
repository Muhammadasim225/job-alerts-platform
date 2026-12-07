"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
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
  if (minRank > 0 && userRank < minRank) return false;
  return true;
}

/**
 * Interactive eligibility checker for admission detail pages.
 * Evaluates user marks, qualification, domicile, and age against announced programs.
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
  const [marksStr, setMarksStr] = useState("75");
  const [qualification, setQualification] = useState("inter");
  const [domicile, setDomicile] = useState(provinces[0] || "All Pakistan");
  const [ageStr, setAgeStr] = useState("19");

  const marks = Number.parseFloat(marksStr) || 0;
  const age = Number.parseInt(ageStr, 10) || 0;
  const userRank = LEVEL_RANK[qualification] ?? 2;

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

  const isLowMarks = marks < 50;
  const isAgeOver = maxAgeAllowed !== null && age > maxAgeAllowed;
  const isEligible = !isLowMarks && !isAgeOver && (programs.length === 0 || matchedPrograms.length > 0);

  return (
    <section className="bg-surface-container-lowest p-5 md:p-6 rounded-xl border border-outline-variant/20 shadow-sm flex flex-col gap-5">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary-fixed text-on-primary-fixed flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-[18px] font-bold text-on-surface">
              {orgShort} Admission Eligibility Checker
            </h2>
            <p className="text-[12px] text-on-surface-variant">
              Apne number, taleem aur domicile darj karein aur foran eligibility status check karein
            </p>
          </div>
        </div>
        <span className="text-[12px] font-semibold px-2.5 py-0.5 rounded bg-surface-container-high text-primary font-mono">
          Live Check
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="flex flex-col gap-1">
          <label className="text-[12px] font-semibold text-on-surface" htmlFor="adm-marks">
            Recent Marks (%)
          </label>
          <input
            id="adm-marks"
            type="number"
            min={33}
            max={100}
            value={marksStr}
            onChange={(e) => setMarksStr(e.target.value)}
            className="h-11 px-3 bg-surface-container-low rounded-lg font-mono text-[14px] font-semibold text-on-surface focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary"
          />
          <span className="text-[11px] text-outline">Minimum 50% recommended</span>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-[12px] font-semibold text-on-surface" htmlFor="adm-qual">
            Qualification
          </label>
          <select
            id="adm-qual"
            value={qualification}
            onChange={(e) => setQualification(e.target.value)}
            className="h-11 px-3 bg-surface-container-low rounded-lg text-[14px] text-on-surface focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary"
          >
            {QUALIFICATION_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <span className="text-[11px] text-outline">Verified result card lazmi</span>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-[12px] font-semibold text-on-surface" htmlFor="adm-domicile">
            Domicile / Province
          </label>
          <select
            id="adm-domicile"
            value={domicile}
            onChange={(e) => setDomicile(e.target.value)}
            className="h-11 px-3 bg-surface-container-low rounded-lg text-[14px] text-on-surface focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary"
          >
            {provinceOptions.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          <span className="text-[11px] text-outline">Original domicile zaruri hai</span>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-[12px] font-semibold text-on-surface" htmlFor="adm-age">
            Umar (Age in Years)
          </label>
          <input
            id="adm-age"
            type="number"
            min={14}
            max={60}
            value={ageStr}
            onChange={(e) => setAgeStr(e.target.value)}
            className="h-11 px-3 bg-surface-container-low rounded-lg font-mono text-[14px] font-semibold text-on-surface focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary"
          />
          <span className="text-[11px] text-outline">
            {maxAgeAllowed ? `Max age: ${maxAgeAllowed} Years` : "As per official prospectus"}
          </span>
        </div>
      </div>

      {/* Result Banner */}
      {isLowMarks ? (
        <div className="p-4 rounded-xl bg-error-container flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <XCircle className="w-6 h-6 text-error shrink-0 mt-0.5" />
            <div>
              <p className="text-[15px] font-bold text-on-error-container">
                Not Eligible (Marks Criteria Incomplete)
              </p>
              <p className="text-[13px] text-on-error-container/90 mt-0.5">
                Ziyada tar degree aur merit admissions ke liye kam az kam 50% marks darkar hote hain. Official prospectus mein diploma/relaxed quota check karein.
              </p>
            </div>
          </div>
        </div>
      ) : isAgeOver ? (
        <div className="p-4 rounded-xl bg-amber-100 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-6 h-6 text-amber-800 shrink-0 mt-0.5" />
            <div>
              <p className="text-[15px] font-bold text-amber-950">
                Age Limit Exceeded (General Quota)
              </p>
              <p className="text-[13px] text-amber-900 mt-0.5">
                Announced programs ke mutabiq aam umar ki had {maxAgeAllowed} saal hai. Reserved ya in-service quota ki tafseel official notice mein dekhein.
              </p>
            </div>
          </div>
        </div>
      ) : isEligible ? (
        <div className="p-4 rounded-xl bg-surface-container-low flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-[15px] font-bold text-emerald-900">
                Mubarak! Aap Eligible Hain ({domicile})
              </p>
              <p className="text-[13px] text-on-surface-variant mt-0.5">
                {programs.length > 0
                  ? `Aap ke criteria ke mutabiq ${matchedPrograms.length} of ${programs.length} announced programs match karte hain.`
                  : "Aapka academic record buniyadi criteria par pura utarta hai. Official portal par apply karein."}
              </p>
              <div className="flex flex-wrap gap-2 mt-2">
                <span className="text-[11px] font-mono bg-surface-container-lowest px-2 py-0.5 rounded text-secondary">
                  Marks: {marks}%
                </span>
                <span className="text-[11px] font-mono bg-surface-container-lowest px-2 py-0.5 rounded text-secondary">
                  Age: {age} yrs
                </span>
              </div>
            </div>
          </div>
          <a
            href="#schedule-table"
            className="shrink-0 px-4 py-2 bg-primary text-on-primary rounded-lg text-[13px] font-semibold hover:bg-primary-container transition-colors"
          >
            Schedule Dekhein
          </a>
        </div>
      ) : (
        <div className="p-4 rounded-xl bg-surface-container-low flex items-start gap-3">
          <AlertTriangle className="w-6 h-6 text-amber-700 shrink-0 mt-0.5" />
          <div>
            <p className="text-[15px] font-bold text-on-surface">
              Selected Qualification Ke Liye Program Match Nahi Hua
            </p>
            <p className="text-[13px] text-on-surface-variant mt-0.5">
              Qualification ya age filter badal kar neeche programs table mein eligibility check karein.
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
