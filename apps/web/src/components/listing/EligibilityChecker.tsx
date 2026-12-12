"use client";

import { useMemo, useState } from "react";
import { AlertCircle, CheckCircle2, UserCheck } from "lucide-react";
import type { VacancyOut } from "@/lib/api/types";

const EDU_LEVELS = [
  { value: "matric", label: "Matric" },
  { value: "inter", label: "Intermediate / FA / FSc" },
  { value: "diploma", label: "DAE / Diploma" },
  { value: "bachelor", label: "Bachelor / BS (14-16 yrs)" },
  { value: "bsn", label: "BSc Nursing / RN" },
  { value: "master", label: "Master / MS / MPhil" },
];

const EDU_RANK: Record<string, number> = {
  middle: 1,
  matric: 2,
  inter: 3,
  dae: 3,
  diploma: 3,
  bachelor: 4,
  bsn: 4,
  bba: 4,
  bsc_eng: 4,
  master: 5,
  mphil: 6,
  phd: 7,
};

function matchesVacancy(v: VacancyOut, age: number, edu: string): boolean {
  if (age > 0) {
    if (v.age_min !== null && age < v.age_min) return false;
    if (v.age_max !== null && age > v.age_max) return false;
  }
  if (v.education_levels.length > 0) {
    if (v.education_levels.includes(edu)) return true;
    const userRank = EDU_RANK[edu] ?? 0;
    const minRequired = Math.min(...v.education_levels.map((e) => EDU_RANK[e] ?? 99));
    if (userRank > 0 && minRequired < 99 && userRank < minRequired) return false;
  }
  return true;
}

export function EligibilityChecker({ vacancies }: { vacancies: VacancyOut[] }) {
  const [ageStr, setAgeStr] = useState("");
  const [edu, setEdu] = useState("");

  const age = Number.parseInt(ageStr, 10) || 0;
  const hasInput = ageStr.trim() !== "" && edu !== "";

  const matched = useMemo(
    () => (hasInput ? vacancies.filter((v) => matchesVacancy(v, age, edu)) : []),
    [vacancies, age, edu, hasInput]
  );

  if (vacancies.length === 0) return null;

  const eligible = hasInput && age >= 14 && matched.length > 0;

  return (
    <section className="bg-surface-container-low rounded-lg p-4 flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center flex-shrink-0">
          <UserCheck className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-[20px] font-semibold text-on-surface leading-tight">
            Aap eligible hain? Check karein
          </h2>
          <p className="text-[14px] text-on-surface-variant">
            Apni umar aur taleem dakhil kar ke andaza lagayein. Final faisla official advert ka
            hoga
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 pt-1">
        <div className="flex flex-col gap-1">
          <label className="text-[14px] font-semibold text-on-surface-variant" htmlFor="eligibility-age">
            Umar (Years)
          </label>
          <input
            id="eligibility-age"
            type="number"
            min={14}
            max={65}
            value={ageStr}
            onChange={(e) => setAgeStr(e.target.value)}
            placeholder="Masalan 24"
            className="placeholder:text-on-surface-variant h-11 px-3 rounded-lg bg-surface-container-lowest text-on-surface tabular-nums text-[14px] font-semibold outline-none focus:ring-2 focus:ring-primary-container"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-[14px] font-semibold text-on-surface-variant" htmlFor="eligibility-edu">
            Taleem (Qualification)
          </label>
          <select
            id="eligibility-edu"
            value={edu}
            onChange={(e) => setEdu(e.target.value)}
            className="h-11 px-3 rounded-lg bg-surface-container-lowest text-on-surface text-[14px] outline-none focus:ring-2 focus:ring-primary-container"
          >
            <option value="">Taleem chunein</option>
            {EDU_LEVELS.map((l) => (
              <option key={l.value} value={l.value}>
                {l.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {!hasInput ? (
        <div className="p-3 rounded-lg bg-surface-container-lowest border border-outline-variant flex items-start gap-2">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-1 text-on-surface-variant" />
          <div className="flex flex-col">
            <span className="text-[14px] font-bold text-on-surface">
              Umar aur taleem dakhil karein
            </span>
            <span className="text-[14px] text-on-surface-variant">
              Phir is ishtihar ki sharaait se andaza dikhaya jayega. Ye sirf aik andaza hai, final
              eligibility official prospectus/advert se tasdeeq karein.
            </span>
          </div>
        </div>
      ) : eligible ? (
        <div className="p-3 rounded-lg bg-open-bg text-open-text flex items-start gap-2">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-1" />
          <div className="flex flex-col">
            <span className="text-[14px] font-bold">
              Andaza: aap {matched.length} {matched.length === 1 ? "post" : "posts"} ki sharaait
              se match karte hain
            </span>
            <span className="text-[14px]">
              {matched
                .slice(0, 4)
                .map((m) => (m.bps_min ? `${m.post_name} (BPS-${m.bps_min})` : m.post_name))
                .join(", ")}
              {matched.length > 4 ? ` aur ${matched.length - 4} mazeed` : ""}. Gender quota
              check nahi hua — kuch posts sirf male ya female candidates ke liye ho sakti
              hain. Ye sirf aik andaza hai, final eligibility official prospectus/advert se
              tasdeeq karein.
            </span>
          </div>
        </div>
      ) : (
        <div className="p-3 rounded-lg bg-urgent-bg text-urgent-text flex items-start gap-2">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-1" />
          <div className="flex flex-col">
            <span className="text-[14px] font-bold">Abhi koi post match nahi hui</span>
            <span className="text-[14px]">
              {age < 14
                ? "Umar kam az kam 14 saal honi chahiye."
                : "Di gayi umar ya taleem is ishtihar ki sharaait se match nahi karti (age relaxation alag ho sakti hai). Ye sirf aik andaza hai, final eligibility official prospectus/advert se tasdeeq karein."}
            </span>
          </div>
        </div>
      )}
    </section>
  );
}
