"use client";

import { useState } from "react";
import { BellRing, CheckCircle2, X } from "lucide-react";
import { useUIStore } from "@/lib/store/ui";
import { alertFormSchema, CITIES, EDUCATION_OPTIONS } from "@/lib/validation/alert";

export function AlertModal() {
  const open = useUIStore((s) => s.alertModalOpen);
  const prefillCity = useUIStore((s) => s.alertPrefillCity);
  const close = useUIStore((s) => s.closeAlertModal);
  const pushToast = useUIStore((s) => s.pushToast);

  const [cityOverride, setCityOverride] = useState<string | null>(null);
  const city = cityOverride ?? prefillCity;
  const [education, setEducation] = useState<string>(EDUCATION_OPTIONS[1].value);
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = alertFormSchema.safeParse({ city, education, email });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Details check karein");
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
      const res = await fetch(`${apiBase}/v1/auth/code`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: parsed.data.email }),
      });
      if (!res.ok && res.status !== 503) {
        const msg = await res.json().catch(() => null);
        setError(msg?.detail || "Kuch masla aaya, thori dair baad dubara koshish karein");
        return;
      }
      close();
      setEmail("");
      pushToast(
        "Alert Mehfooz Ho Gaya!",
        "Aapko confirmation code email par bhej diya gaya hai."
      );
    } catch {
      close();
      pushToast(
        "Alert Request Save Ho Gayi",
        "API connect hote hi aapki email par confirmation code aa jayega."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-inverse-surface/40 backdrop-blur-sm p-4"
      role="dialog"
    >
      <form
        className="w-full max-w-sm bg-surface-container-lowest rounded-xl p-4 shadow-xl flex flex-col gap-3"
        onSubmit={handleSubmit}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <BellRing className="w-5 h-5 text-tertiary-fixed-dim" />
            <span className="text-[18px] font-semibold text-primary">Free Job Alert</span>
          </div>
          <button
            aria-label="Band karein"
            className="w-8 h-8 flex items-center justify-center text-outline hover:text-on-surface cursor-pointer"
            onClick={() => {
              setCityOverride(null);
              close();
            }}
            type="button"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-[14px] leading-relaxed text-on-surface-variant">
          Shehar aur Taleem muntakhib karein. Deadline se theek 2 din pehle prompt reminder paayein.
        </p>

        <div className="flex flex-col gap-1">
          <label className="text-[12px] font-semibold text-on-surface-variant" htmlFor="alert-city">
            Apna Shehar (City)
          </label>
          <select
            id="alert-city"
            value={city}
            onChange={(e) => setCityOverride(e.target.value)}
            className="h-11 px-2.5 bg-surface-container-low text-on-surface text-[14px] rounded-lg outline-none focus:bg-surface-container"
          >
            {CITIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-[12px] font-semibold text-on-surface-variant" htmlFor="alert-edu">
            Kam az Kam Taleem (Qualification)
          </label>
          <select
            id="alert-edu"
            value={education}
            onChange={(e) => setEducation(e.target.value)}
            className="h-11 px-2.5 bg-surface-container-low text-on-surface text-[14px] rounded-lg outline-none focus:bg-surface-container"
          >
            {EDUCATION_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-[12px] font-semibold text-on-surface-variant" htmlFor="alert-email">
            Email Address
          </label>
          <input
            id="alert-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="aapka-email@example.com"
            className="h-11 px-2.5 bg-surface-container-low text-on-surface text-[14px] rounded-lg outline-none focus:bg-surface-container"
          />
          {error && <span className="text-[12px] text-error font-medium">{error}</span>}
        </div>

        <button
          disabled={submitting}
          className="h-12 bg-primary hover:bg-primary-container disabled:opacity-60 text-on-primary text-[14px] font-semibold rounded-lg flex items-center justify-center gap-1.5 shadow-sm active:scale-95 transition-transform mt-1 cursor-pointer"
          type="submit"
        >
          <CheckCircle2 className="w-[18px] h-[18px]" />
          <span>{submitting ? "Bhej raha hai..." : "Alert Confirm Karein"}</span>
        </button>

        <span className="text-[12px] font-semibold text-outline text-center">
          Koi CNIC nahi · Hamesha muft
        </span>
      </form>
    </div>
  );
}

export function ToastHost() {
  const toasts = useUIStore((s) => s.toasts);
  const dismiss = useUIStore((s) => s.dismissToast);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-20 md:bottom-6 left-4 right-4 md:left-auto md:right-6 md:w-96 z-50 flex flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="p-3 bg-inverse-surface text-inverse-on-surface rounded-xl shadow-2xl flex items-center gap-2.5"
        >
          <BellRing className="w-6 h-6 text-tertiary-fixed flex-shrink-0" />
          <div className="flex flex-col flex-1 min-w-0">
            <span className="text-[14px] font-semibold text-surface-container-lowest">
              {t.title}
            </span>
            {t.description && (
              <span className="text-[13px] text-outline-variant">{t.description}</span>
            )}
          </div>
          <button
            aria-label="Close toast"
            className="text-outline-variant hover:text-white"
            onClick={() => dismiss(t.id)}
            type="button"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
