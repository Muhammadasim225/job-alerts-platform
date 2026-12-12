"use client";

import { useState } from "react";
import { Flag, X } from "lucide-react";
import { z } from "zod";
import { useUIStore } from "@/lib/store/ui";

const reportSchema = z.object({
  reason: z.string().min(2),
  details: z.string().max(1000).optional(),
  email: z.string().email("Sahi email likhein").optional().or(z.literal("")),
});

const REASONS = [
  { value: "wrong_deadline", label: "Last date ghalat hai" },
  { value: "wrong_posts", label: "Posts / BPS ghalat hain" },
  { value: "broken_link", label: "Apply link ya PDF khul nahi raha" },
  { value: "duplicate", label: "Duplicate listing hai" },
  { value: "other", label: "Koi aur masla" },
];

export function ReportErrorButton({ listingId }: { listingId: number }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("wrong_deadline");
  const [details, setDetails] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const pushToast = useUIStore((s) => s.pushToast);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = reportSchema.safeParse({ reason, details, email });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Details check karein");
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
      const res = await fetch(`${apiBase}/v1/reports`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listing_id: listingId,
          reason: parsed.data.reason,
          details: parsed.data.details || undefined,
          email: parsed.data.email || undefined,
        }),
      });
      if (!res.ok) {
        setError("Report bhejne mein masla aaya, dubara koshish karein.");
        return;
      }
      setOpen(false);
      setDetails("");
      pushToast("Shukriya! Ghalti Report Ho Gayi", "Hamari team isay verify karegi.");
    } catch {
      setError("Server se rabta nahi ho saka.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        type="button"
        className="text-[14px] font-medium text-on-surface-variant hover:text-on-surface hover:underline min-h-[44px] inline-flex items-center gap-1 cursor-pointer"
      >
        <Flag className="w-3.5 h-3.5" />
        <span>Ghalti batayein</span>
      </button>

      {open && (
        <div
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-inverse-surface/40 p-4"
          role="dialog"
        >
          <form
            onSubmit={submit}
            className="w-full max-w-sm bg-surface-container-lowest rounded-lg p-4 shadow-xl flex flex-col gap-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-[16px] font-semibold text-primary">Ghalti Batayein</span>
              <button
                aria-label="Close"
                onClick={() => setOpen(false)}
                type="button"
                className="w-11 h-11 -mr-2 flex items-center justify-center text-on-surface-variant hover:text-on-surface"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[14px] font-semibold text-on-surface-variant" htmlFor="rep-reason">
                Kya ghalat hai?
              </label>
              <select
                id="rep-reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="h-11 px-3 bg-surface-container-low text-on-surface text-[14px] rounded-lg outline-none"
              >
                {REASONS.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[14px] font-semibold text-on-surface-variant" htmlFor="rep-details">
                Mazeed tafseel (optional)
              </label>
              <textarea
                id="rep-details"
                rows={3}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Sahi tareekh ya post ki detail likhein..."
                className="placeholder:text-on-surface-variant p-3 bg-surface-container-low text-on-surface text-[14px] rounded-lg outline-none"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[14px] font-semibold text-on-surface-variant" htmlFor="rep-email">
                Email (optional)
              </label>
              <input
                id="rep-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="aapka-email@example.com"
                className="placeholder:text-on-surface-variant h-11 px-3 bg-surface-container-low text-on-surface text-[14px] rounded-lg outline-none"
              />
              {error && <span className="text-[14px] text-error">{error}</span>}
            </div>

            <button
              disabled={submitting}
              type="submit"
              className="h-11 bg-primary text-on-primary text-[14px] font-semibold rounded-lg disabled:opacity-60 cursor-pointer"
            >
              {submitting ? "Bhej raha hai..." : "Report Bhejein"}
            </button>
          </form>
        </div>
      )}
    </>
  );
}
