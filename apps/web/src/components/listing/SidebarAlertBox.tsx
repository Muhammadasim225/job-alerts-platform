"use client";

import { useState, useTransition } from "react";
import { BellRing, Mail } from "lucide-react";
import { z } from "zod";
import { useUIStore } from "@/lib/store/ui";
import { InlineOtpVerify } from "@/components/auth/InlineOtpVerify";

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
        <Mail className="mt-0.5 w-5 h-5 text-tertiary-fixed-dim shrink-0" aria-hidden="true" />
        <div>
          <h2 className="text-[18px] font-semibold leading-snug text-on-primary">
            {orgLabel} &amp; {cityLabel} Email Alerts
          </h2>
          <p className="mt-1 text-[14px] leading-relaxed text-on-primary">
            Roll number slip, interview date aur naye jobs ki email alert muft haasil karein.
          </p>
        </div>
      </div>

      {sent ? (
        <div className="mt-3">
          <InlineOtpVerify dark email={email.trim()} onChangeEmail={() => setSent(false)} />
        </div>
      ) : (
        <form noValidate onSubmit={handleSubmit} className="mt-4 space-y-2">
          <label htmlFor="sidebar-alert-email" className="sr-only">
            Email address
          </label>
          <input
            id="sidebar-alert-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            autoComplete="email"
            inputMode="email"
            aria-invalid={errorMsg ? true : undefined}
            aria-describedby={errorMsg ? "sidebar-email-error" : undefined}
            className="w-full h-11 rounded-lg border border-outline-variant bg-white px-3 py-2 text-[16px] text-on-surface placeholder:text-on-surface-variant focus:outline-none"
          />
          {errorMsg && (
            <p id="sidebar-email-error" role="alert" className="text-[14px] font-semibold text-white">
              {errorMsg}
            </p>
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
