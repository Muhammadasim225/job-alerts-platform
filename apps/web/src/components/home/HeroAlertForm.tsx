"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { CheckCircle2, Compass, GraduationCap, Mail, BellRing } from "lucide-react";
import { z } from "zod";
import { useUIStore } from "@/lib/store/ui";

const EmailSchema = z.object({
  email: z.string().trim().email("Valid email address darj karein"),
});

export function HeroAlertForm() {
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
      setErrorMsg(parsed.error.issues[0]?.message ?? "Valid email address darj karein");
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
        setEmail("");
        pushToast("OTP code bhej diya gaya hai! Inbox check karein.");
      } catch {
        setErrorMsg("Network error. Dobara koshish karein.");
      }
    });
  }

  return (
    <div className="p-4 rounded-xl bg-surface-container-lowest shadow-md space-y-3 border border-outline-variant/20">
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row items-stretch gap-2">
        <div className="relative flex-1">
          <Mail className="w-4 h-4 text-outline absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <label htmlFor="hero-sub-input" className="sr-only">
            Email address
          </label>
          <input
            id="hero-sub-input"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Apna email address darj karein..."
            required
            className="w-full h-12 pl-9 pr-3 rounded-lg bg-surface-container-low text-on-surface text-[14px] placeholder:text-outline focus:outline-none focus:bg-surface-container-lowest focus:ring-1 focus:ring-primary-container transition-all"
          />
        </div>
        <button
          type="submit"
          disabled={isPending}
          className="h-12 px-5 rounded-lg bg-primary-container hover:bg-primary text-on-primary text-[14px] font-semibold flex items-center justify-center gap-1.5 transition-colors shrink-0 shadow-sm cursor-pointer disabled:opacity-60"
        >
          <BellRing className="w-4 h-4 text-tertiary-fixed-dim" />
          <span>{isPending ? "Bhej rahe hain..." : "Free alert lagayein"}</span>
        </button>
      </form>

      {errorMsg && (
        <p className="text-[12px] font-semibold text-error">{errorMsg}</p>
      )}

      {sent && (
        <div className="text-[12px] font-semibold text-primary-container flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4 text-tertiary flex-shrink-0" />
          <span>
            Code bhej diya gaya hai!{" "}
            <Link href="/alerts/new" className="underline font-bold">
              Alerts setup mukammal karein →
            </Link>
          </span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] font-semibold text-on-surface-variant pt-0.5">
        <span className="flex items-center gap-1">
          <GraduationCap className="w-4 h-4 text-primary" />
          Matric se Masters tak
        </span>
        <span className="hidden sm:inline text-outline-variant">•</span>
        <span className="flex items-center gap-1">
          <Compass className="w-4 h-4 text-primary" />
          Karachi se Gilgit tak
        </span>
        <span className="hidden sm:inline text-outline-variant">•</span>
        <span className="text-on-secondary-container">100% Free Verification</span>
      </div>
    </div>
  );
}
