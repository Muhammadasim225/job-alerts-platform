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
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = ReportSchema.safeParse({ ref, details });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Maloomat check karein");
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ref: parsed.data.ref, details: parsed.data.details }),
      });
      const data = (await res.json().catch(() => null)) as { detail?: string } | null;
      if (!res.ok) {
        setError(data?.detail || "Report bhejne mein masla aaya. Dobara try karein.");
        return;
      }
      setSubmitted(true);
      setRef("");
      setDetails("");
      pushToast("Report Bhej Di Gayi!", "Shukriya, aap ki report mil gayi hai.");
    } catch {
      setError("Network error. Dobara koshish karein.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="lg:col-span-5 p-5 sm:p-6 bg-surface-container rounded-lg flex flex-col gap-3">
      <div className="flex items-center gap-2 text-on-surface text-[18px] font-bold">
        <AlertTriangle className="w-5 h-5 text-primary shrink-0" />
        <span>Report an Error Directly</span>
      </div>
      <p className="text-[14px] text-on-surface-variant">
        Kisi post mein ghalati dekhi? Report bhejein, hum check karenge.
      </p>

      {submitted ? (
        <div className="p-4 rounded-lg bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0] text-[14px] font-semibold">
          Shukriya! Aap ki report mil gayi hai.
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div>
            <label
              htmlFor="about-report-ref"
              className="block text-[14px] text-on-surface-variant mb-1 font-semibold"
            >
              Vacancy Reference ID ya Link
            </label>
            <input
              id="about-report-ref"
              type="text"
              required
              value={ref}
              onChange={(e) => setRef(e.target.value)}
              placeholder="e.g. lastbell.pk/jobs/assistant-director-fpsc ya listing number"
              className="placeholder:text-on-surface-variant w-full h-11 px-3 rounded-lg bg-surface-container-lowest text-on-surface text-[14px] focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div>
            <label
              htmlFor="about-report-details"
              className="block text-[14px] text-on-surface-variant mb-1 font-semibold"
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
              className="placeholder:text-on-surface-variant w-full p-3 rounded-lg bg-surface-container-lowest text-on-surface text-[14px] focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          {error && <p className="text-[14px] font-semibold text-error">{error}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="w-full h-11 bg-primary text-on-primary text-[14px] font-bold rounded-lg hover:bg-ink transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <Send className="w-4 h-4" />
            <span>{submitting ? "Bhej rahe hain..." : "Report Bhejein"}</span>
          </button>
        </form>
      )}
    </div>
  );
}
