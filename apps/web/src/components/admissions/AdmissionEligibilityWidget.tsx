"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, ClipboardCheck } from "lucide-react";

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

export function AdmissionEligibilityWidget() {
  const [qual, setQual] = useState<string>("fsc_premed");
  const [marksStr, setMarksStr] = useState<string>("72");
  const [province, setProvince] = useState<string>("Punjab");

  const marks = Number.parseInt(marksStr, 10) || 0;

  const result = useMemo(() => {
    if (marks < 33 || marks > 100) {
      return {
        ok: false,
        title: "Sahi percentage (33–100) darj karein",
        body: "Marks percentage ke mutabiq eligibility calculate ki jati hai.",
      };
    }
    if (qual === "matric_science") {
      return {
        ok: true,
        title: `Status Checked (${marks}% · ${province}):`,
        body:
          marks >= 50
            ? "Aap AIOU FA/FSc, Diploma Courses aur Certified Nursing Assistant (LHV/CMW) ke liye eligible hain."
            : "Aap AIOU General I.Com aur Arts Programs mein daakhla le sakte hain.",
      };
    }
    if (qual === "fsc_premed") {
      return {
        ok: true,
        title: `Status Checked (${marks}% · ${province}):`,
        body:
          marks >= 50
            ? "Mubarak! Aap Generic BSN Nursing (50% min fulfilled) aur BS Allied Health / AIOU BS Programs ke liye qualified hain."
            : "Aap AIOU BS Social Sciences ya Distance Learning Degree Programs ke liye qualified hain.",
      };
    }
    if (qual === "fsc_preeng") {
      return {
        ok: true,
        title: `Status Checked (${marks}% · ${province}):`,
        body: "Aap Engineering / CS entry tests (NTS NAT-IE) aur AIOU BS programs ke liye eligible hain.",
      };
    }
    return {
      ok: true,
      title: `Status Checked (${marks}% · ${province}):`,
      body: "Aap University Post-Graduate (MS/MPhil), B.Ed (1.5 / 2.5 Years) aur Professional Certificates ke liye eligible hain.",
    };
  }, [qual, marks, province]);

  return (
    <section className="bg-primary text-on-primary rounded-xl p-4 md:p-5 shadow-md">
      <div className="flex items-center gap-2">
        <ClipboardCheck className="w-6 h-6 text-tertiary-fixed" />
        <h2 className="text-[18px] font-bold text-on-primary">
          Aap Eligible Hain? Check Karein
        </h2>
      </div>
      <p className="text-[13px] text-on-primary-container mt-1">
        Apni taleem aur marks darj karein, LastBell system aapko foran qualified programs batayega.
      </p>

      <div className="mt-4 flex flex-col gap-3 text-on-surface">
        <div>
          <label
            htmlFor="adm-qual"
            className="block text-[11px] text-on-primary-container uppercase font-semibold mb-1"
          >
            Current Qualification
          </label>
          <select
            id="adm-qual"
            value={qual}
            onChange={(e) => setQual(e.target.value)}
            className="w-full h-11 px-3 rounded-lg bg-surface-container-lowest text-on-surface text-[14px] shadow-inner focus:outline-none"
          >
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
              htmlFor="adm-marks"
              className="block text-[11px] text-on-primary-container uppercase font-semibold mb-1"
            >
              Marks / % Percentage
            </label>
            <input
              id="adm-marks"
              type="number"
              min={33}
              max={100}
              value={marksStr}
              onChange={(e) => setMarksStr(e.target.value)}
              className="w-full h-11 px-3 rounded-lg bg-surface-container-lowest text-on-surface font-mono text-[14px] font-semibold shadow-inner focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="adm-prov"
              className="block text-[11px] text-on-primary-container uppercase font-semibold mb-1"
            >
              Domicile Province
            </label>
            <select
              id="adm-prov"
              value={province}
              onChange={(e) => setProvince(e.target.value)}
              className="w-full h-11 px-3 rounded-lg bg-surface-container-lowest text-on-surface text-[14px] shadow-inner focus:outline-none"
            >
              {PROVINCES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="mt-4 p-3 rounded-lg bg-surface-container-lowest text-on-surface shadow-sm">
        <div className="flex items-start gap-2">
          <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
          <div className="flex-1 text-[13px] leading-snug">
            <span className="font-bold text-primary block">{result.title}</span>
            <p className="text-[12px] text-on-surface-variant mt-0.5">{result.body}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
