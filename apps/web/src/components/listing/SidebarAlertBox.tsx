"use client";

import { useState, useTransition } from "react";
import { z } from "zod";
import { useUIStore } from "@/lib/store/ui";

const EmailSchema = z.object({
  email: z.string().trim().email("Valid email address likhein"),
});

export function SidebarAlertBox({
  orgLabel,
  cityLabel,
}: {
  orgLabel: string;
  cityLabel: string;
}) {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const pushToast = useUIStore((s) => s.pushToast);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    const parsed = EmailSchema.safeParse({ email });
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? "Valid email likhein");
      return;
    }

    startTransition(async () => {
      try {
        const res = await fetch("/api/auth/code", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: parsed.data.email }),
        });
        if (!res.ok) {
          setErrorMsg("Code bhejne mein masla aaya. Dobara try karein.");
          return;
        }
        setSent(true);
        pushToast("OTP code aap ki email par bhej diya gaya hai.");
      } catch {
        setErrorMsg("Network error. Dobara koshish karein.");
      }
    });
  }

  return (
    <div className="rounded-xl border border-primary/15 bg-gradient-to-br from-primary-container to-primary p-5 text-on-primary shadow-sm">
      <div className="flex items-start gap-2.5">
        <span
          className="material-symbols-outlined mt-0.5 text-[20px] text-amber-300"
          aria-hidden="true"
        >
          mark_email_unread
        </span>
        <div>
          <h3 className="text-sm font-bold leading-snug text-on-primary">
            {orgLabel} &amp; {cityLabel} Email Alerts
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-on-primary/80">
            Roll number slip, interview date aur naye jobs ki email alert muft haasil karein.
          </p>
        </div>
      </div>

      {sent ? (
        <div className="mt-3 rounded-lg bg-white/10 p-3 text-xs text-on-primary">
          Verification code bhej diya gaya!{" "}
          <a href="/alerts/new" className="font-bold underline">
            Alerts setup complete karein
          </a>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-3.5 space-y-2">
          <label htmlFor="sidebar-alert-email" className="sr-only">
            Email address
          </label>
          <input
            id="sidebar-alert-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            required
            className="w-full rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-xs text-on-primary placeholder:text-on-primary/60 focus:border-white focus:outline-none"
          />
          {errorMsg && (
            <p className="text-[11px] font-medium text-amber-200">{errorMsg}</p>
          )}
          <button
            type="submit"
            disabled={isPending}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-surface-container-lowest py-2 text-xs font-bold text-primary transition-colors hover:bg-surface-container disabled:opacity-60"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              notifications_active
            </span>
            {isPending ? "Bhej rahe hain..." : "Free Email Alert Lagayein"}
          </button>
        </form>
      )}
    </div>
  );
}
