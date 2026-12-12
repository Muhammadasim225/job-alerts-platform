"use client";

import { useId, useMemo, useState } from "react";
import { CheckCircle2, ClipboardCheck, Info } from "lucide-react";

const QUALIFICATIONS = [
  { value: "fsc_premed", label: "F.Sc Pre-Medical (12th Grade)" },
  { value: "matric_science", label: "Matriculation (Science)" },
  { value: "fsc_preeng", label: "F.Sc Pre-Engineering" },
  { value: "graduation", label: "BA / BSc / BS (14/16 Years)" },
] as const;

const PROVINCES = [
  "Punjab",
  "Sindh (Urban/Rural)",
  "Khyber Pakhtunkhwa",
  "Balochistan",
  "Islamabad / AJK",
] as const;

/**
 * Admissions eligibility helper for the admissions hub page.
 * It does NOT decide eligibility: there is no per-program data on this page,
 * so it only records what the user entered and points to the official
 * prospectus, where the real minimum marks, age and domicile rules live.
 */
export function AdmissionEligibilityWidget() {
  // Rendered twice on /admissions (mobile + desktop sidebar): ids must be
  // unique per instance.
  const uid = useId().replace(/:/g, "");
  const [qual, setQual] = useState<string>("");
  const [marksStr, setMarksStr] = useState<string>("");
  const [province, setProvince] = useState<string>("");

  const marks = Number.parseInt(marksStr, 10) || 0;
  const hasInput = qual !== "" || marksStr !== "" || province !== "";
  const qualLabel = QUALIFICATIONS.find((q) => q.value === qual)?.label;

  const result = useMemo(() => {
    if (!hasInput) {
      return {
        ok: false,
        title: "Apni taleem aur marks darj karein",
        body: "Upar apni qualification, marks aur domicile muntakhab karein. Phir yahan agla qadam dikhaya jayega.",
      };
    }
    if (marksStr !== "" && (marks < 33 || marks > 100)) {
      return {
        ok: false,
        title: "Sahi percentage (33–100) darj karein",
        body: "Marks percentage ke mutabiq eligibility calculate ki jati hai.",
      };
    }
    const parts = [
      qualLabel,
      marksStr !== "" ? `${marks}% marks` : null,
      province || null,
    ].filter(Boolean);
    return {
      ok: true,
      title: parts.length > 0 ? `Aapka criteria: ${parts.join(" · ")}` : "Aapka criteria darj ho gaya",
      body: "Final eligibility har program ke official prospectus mein darj hoti hai. Minimum marks, age aur domicile ki shart wahan se tasdeeq karein. Is tool ka natija faisla nahi, sirf rehnumai hai.",
    };
  }, [marks, marksStr, province, hasInput, qualLabel]);

  return (
    <section className="bg-surface-container-lowest text-on-surface rounded-lg border border-outline-variant p-4 md:p-5">
      <div className="flex items-center gap-2">
        <ClipboardCheck className="w-6 h-6 text-primary" />
        <h2 className="text-[18px] font-bold text-on-surface">
          Aap Eligible Hain? Check Karein
        </h2>
      </div>
      <p className="text-[14px] text-on-surface-variant mt-1">
        Apni taleem aur marks darj karein. Phir agle qadam ki rehnumai dikhayi jayegi.
      </p>

      <div className="mt-4 flex flex-col gap-3">
        <div>
          <label
            htmlFor={`widget-adm-qual-${uid}`}
            className="block text-[14px] text-on-surface font-semibold mb-1"
          >
            Current Qualification
          </label>
          <select
            id={`widget-adm-qual-${uid}`}
            value={qual}
            onChange={(e) => setQual(e.target.value)}
            className="w-full h-11 px-3 rounded-lg bg-surface-container-low text-on-surface text-[14px] focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="">Select karein</option>
            {QUALIFICATIONS.map((q) => (
              <option key={q.value} value={q.value}>
                {q.label}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor={`widget-adm-marks-${uid}`}
              className="block text-[14px] text-on-surface font-semibold mb-1"
            >
              Marks / % Percentage
            </label>
            <input
              id={`widget-adm-marks-${uid}`}
              type="number"
              min={33}
              max={100}
              value={marksStr}
              onChange={(e) => setMarksStr(e.target.value)}
              placeholder="Masalan 72"
              className="w-full h-11 px-3 rounded-lg bg-surface-container-low text-on-surface tabular-nums text-[14px] font-semibold placeholder:text-on-surface-variant placeholder:font-normal focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div>
            <label
              htmlFor={`widget-adm-prov-${uid}`}
              className="block text-[14px] text-on-surface font-semibold mb-1"
            >
              Domicile Province
            </label>
            <select
              id={`widget-adm-prov-${uid}`}
              value={province}
              onChange={(e) => setProvince(e.target.value)}
              className="w-full h-11 px-3 rounded-lg bg-surface-container-low text-on-surface text-[14px] focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">Select karein</option>
              {PROVINCES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-outline-variant">
        <div className="flex items-start gap-2">
          {result.ok ? (
            <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0 mt-1" />
          ) : (
            <Info className="w-5 h-5 text-primary flex-shrink-0 mt-1" />
          )}
          <div className="flex-1 text-[14px] leading-snug">
            <span className="font-bold text-on-surface block">{result.title}</span>
            <p className="text-[14px] text-on-surface-variant mt-1">{result.body}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
