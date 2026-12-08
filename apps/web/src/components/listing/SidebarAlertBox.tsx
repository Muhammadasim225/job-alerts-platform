"use client";

import { useState, useTransition } from "react";
import { BellRing, Mail } from "lucide-react";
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
    <div className="rounded-lg border border-outline-variant bg-primary p-5 text-on-primary">
      <div className="flex items-start gap-3">
        <Mail className="mt-1 w-5 h-5 text-amber-300 shrink-0" aria-hidden="true" />
        <div>
          <p className="text-[16px] font-bold leading-snug text-on-primary">
            {orgLabel} &amp; {cityLabel} Email Alerts
          </p>
          <p className="mt-1 text-[14px] leading-relaxed text-on-primary">
            Roll number slip, interview date aur naye jobs ki email alert muft haasil karein.
          </p>
        </div>
      </div>

      {sent ? (
        <div className="mt-3 rounded-lg bg-ink p-3 text-[14px] text-on-primary">
          Verification code bhej diya gaya!{" "}
          <a href="/alerts/new" className="font-bold underline">
            Alerts setup complete karein
          </a>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-4 space-y-2">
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
            className="w-full h-11 rounded-lg border border-outline-variant bg-white px-3 py-2 text-[14px] text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none"
          />
          {errorMsg && (
            <p className="text-[14px] font-semibold text-white">{errorMsg}</p>
          )}
          <button
            type="submit"
            disabled={isPending}
            className="flex w-full min-h-11 items-center justify-center gap-2 rounded-lg bg-surface-container-lowest py-2 text-[14px] font-bold text-primary transition-colors hover:bg-surface-container disabled:opacity-60"
          >
            <BellRing className="w-4 h-4 shrink-0" aria-hidden="true" />
            {isPending ? "Bhej rahe hain..." : "Free Email Alert Lagayein"}
          </button>
        </form>
      )}
    </div>
  );
}
