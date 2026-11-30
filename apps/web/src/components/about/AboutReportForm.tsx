"use client";

import { useState } from "react";
import { AlertTriangle, Send } from "lucide-react";
import { z } from "zod";
import { useUIStore } from "@/lib/store/ui";

const ReportSchema = z.object({
  ref: z.string().trim().min(2, "Vacancy ID ya URL darj karein"),
  details: z.string().trim().min(8, "Tafseel kam az kam 8 huroof ki likhein"),
});

export function AboutReportForm() {
  const pushToast = useUIStore((s) => s.pushToast);
  const [ref, setRef] = useState("");
  const [details, setDetails] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = ReportSchema.safeParse({ ref, details });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Maloomat check karein");
      return;
    }
    setError(null);
    setSubmitted(true);
    setRef("");
    setDetails("");
    pushToast(
      "Report Register Ho Gayi!",
      "Hamari editorial verification team jald review karegi."
    );
  }

  return (
    <div className="lg:col-span-5 p-5 sm:p-6 bg-surface-container rounded-xl flex flex-col gap-3">
      <div className="flex items-center gap-2 text-on-surface text-[17px] font-bold">
        <AlertTriangle className="w-5 h-5 text-primary shrink-0" />
        <span>Report an Error Directly</span>
      </div>
      <p className="text-[13px] text-on-surface-variant">
        Kisi post mein ghalati dekhi? Seedha verification team ko notification bhejein.
      </p>

      {submitted ? (
        <div className="p-4 rounded-lg bg-[#DCFCE7] text-[#14532D] text-[13px] font-semibold">
          Shukriya! Aap ki report register ho chuki hai. Verification team jald update karegi.
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div>
            <label
              htmlFor="about-report-ref"
              className="block text-[12px] text-on-surface-variant mb-1 font-semibold"
            >
              Vacancy Reference ID ya Link
            </label>
            <input
              id="about-report-ref"
              type="text"
              required
              value={ref}
              onChange={(e) => setRef(e.target.value)}
              placeholder="e.g. FPSC-GR-104 ya listing URL"
              className="w-full h-11 px-3 rounded-lg bg-surface-container-lowest text-on-surface text-[13px] focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div>
            <label
              htmlFor="about-report-details"
              className="block text-[12px] text-on-surface-variant mb-1 font-semibold"
            >
              Masla ya Corrigendum Tafseel
            </label>
            <textarea
              id="about-report-details"
              required
              rows={3}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Extension notice ya ghalat tareekh ki nishandahi karein..."
              className="w-full p-3 rounded-lg bg-surface-container-lowest text-on-surface text-[13px] focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          {error && <p className="text-[12px] font-semibold text-error">{error}</p>}
          <button
            type="submit"
            className="w-full h-11 bg-primary text-on-primary text-[13px] font-bold rounded-lg hover:bg-primary-container transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>Report Bhejein</span>
          </button>
        </form>
      )}
    </div>
  );
}
