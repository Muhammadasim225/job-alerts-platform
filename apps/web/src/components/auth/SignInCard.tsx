"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BellRing,
  Check,
  CheckCircle2,
  History,
  Mail,
  ShieldCheck,
  X,
} from "lucide-react";
import { z } from "zod";
import { useUIStore } from "@/lib/store/ui";

const EmailSchema = z.string().trim().email("Valid email address darj karein");

export function SignInCard({ redirectTo = "/alerts" }: { redirectTo?: string }) {
  const router = useRouter();
  const pushToast = useUIStore((s) => s.pushToast);

  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [otp, setOtp] = useState<string[]>(["", "", "", "", "", ""]);
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setInterval(() => {
      setCooldown((c) => (c > 0 ? c - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [cooldown]);

  function sendCode() {
    const parsed = EmailSchema.safeParse(email);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Valid email address darj karein");
      return;
    }
    setError(null);

    startTransition(async () => {
      try {
        const res = await fetch("/api/auth/code", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: parsed.data }),
        });
        if (!res.ok) {
          setError("Code bhejne mein masla aaya. Dobara try karein.");
          return;
        }
        setSent(true);
        setCooldown(30);
        pushToast("6-Digit Code Bhej Diya Gaya!", "Apna email inbox check karein.");
      } catch {
        setError("Network error. Dobara koshish karein.");
      }
    });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!sent) {
      sendCode();
      return;
    }

    const code = otp.join("").trim();
    if (code.length !== 6) {
      setError("6-digit verification code mukammal darj karein.");
      return;
    }
    setError(null);

    startTransition(async () => {
      try {
        const res = await fetch("/api/auth/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.trim(), code }),
        });
        if (!res.ok) {
          const data = (await res.json().catch(() => null)) as { detail?: string } | null;
          setError(data?.detail || "Code ghalat ya expire ho gaya hai.");
          return;
        }
        pushToast("Sign-in Kamyab!", "Aap ke alerts aur saved jobs load ho rahe hain.");
        router.push(redirectTo);
        router.refresh();
      } catch {
        setError("Network error. Dobara koshish karein.");
      }
    });
  }

  function handleOtpChange(idx: number, val: string) {
    const digit = val.replace(/\D/g, "").slice(-1);
    setOtp((prev) => {
      const next = [...prev];
      next[idx] = digit;
      return next;
    });
    if (digit && idx < 5) {
      otpRefs.current[idx + 1]?.focus();
    }
  }

  function handleOtpKeyDown(idx: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !otp[idx] && idx > 0) {
      otpRefs.current[idx - 1]?.focus();
    }
  }

  function handleOtpPaste(e: React.ClipboardEvent<HTMLInputElement>) {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;
    e.preventDefault();
    const next = ["", "", "", "", "", ""];
    for (let i = 0; i < pasted.length; i++) next[i] = pasted[i];
    setOtp(next);
    otpRefs.current[Math.min(pasted.length, 5)]?.focus();
  }

  return (
    <div className="w-full max-w-[480px] bg-surface-container-lowest rounded-t-2xl sm:rounded-2xl shadow-2xl border border-outline-variant/20 overflow-hidden">
      {/* Mobile Bottom Sheet Drag Handle */}
      <div className="sm:hidden pt-3 flex justify-center">
        <div className="w-10 h-1 bg-outline-variant rounded-full" />
      </div>

      {/* Top Bar */}
      <div className="px-5 sm:px-6 pt-3 sm:pt-6 pb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="inline-flex items-center gap-1.5 bg-tertiary-fixed text-on-tertiary-fixed px-2.5 py-1 rounded-full">
            <BellRing className="w-3.5 h-3.5 text-tertiary-container" />
            <span className="text-[11px] tracking-wide uppercase font-bold">
              Passwordless Login
            </span>
          </div>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-surface-container-high text-primary text-[11px] font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            {sent ? "Step 2 / 2" : "Step 1 / 2"}
          </span>
        </div>

        <Link
          href="/"
          aria-label="Band karein"
          className="w-9 h-9 rounded-full flex items-center justify-center text-outline hover:text-on-surface hover:bg-surface-container transition-colors"
        >
          <X className="w-5 h-5" />
        </Link>
      </div>

      <div className="px-6 pb-6 flex flex-col gap-5">
        {/* Heading */}
        <div className="space-y-1">
          <h1 className="text-[22px] font-bold text-on-surface tracking-tight">
            Candidate Sign-in
          </h1>
          <p className="text-[13px] text-on-surface-variant leading-relaxed">
            Apne alerts, saved reminders aur inbox tak rasai ke liye apna email darj karein. Koi password ya CNIC number nahi.
          </p>
        </div>

        {/* Civic Safety Guarantee */}
        <div className="bg-surface-container-low rounded-lg p-3 flex items-start gap-2.5">
          <ShieldCheck className="w-5 h-5 text-primary-container shrink-0 mt-0.5" />
          <p className="text-[12px] text-on-secondary-fixed-variant leading-relaxed">
            <strong className="text-primary">100% Mehfooz:</strong> Hum kabhi password nahi maangte. Har login sirf aap ke verified email ke 6-digit code se hota hai.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {!sent ? (
            <div className="space-y-1.5">
              <label
                htmlFor="signin-email-input"
                className="text-[13px] font-semibold text-on-surface block"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-outline absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="signin-email-input"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full h-12 pl-9 pr-10 rounded-lg bg-surface-container-low text-on-surface text-[14px] placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary-container/30"
                />
                {email && (
                  <button
                    type="button"
                    aria-label="Email saaf karein"
                    onClick={() => setEmail("")}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-outline hover:text-on-surface cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              {error && <p className="text-[12px] font-semibold text-error">{error}</p>}
            </div>
          ) : (
            <>
              {/* Email Pill */}
              <div className="bg-surface-container rounded-lg p-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <CheckCircle2 className="w-5 h-5 text-primary-container shrink-0" />
                  <div className="min-w-0">
                    <span className="font-mono text-[13px] font-semibold text-on-surface truncate block">
                      {email}
                    </span>
                    <span className="text-[11px] text-secondary font-medium">
                      6-digit code bhej diya gaya
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSent(false);
                    setError(null);
                  }}
                  className="text-[12px] text-primary-container hover:text-primary font-bold underline shrink-0 cursor-pointer"
                >
                  Badlein
                </button>
              </div>

              {/* 6-Digit OTP */}
              <div className="space-y-2">
                <label className="text-[13px] font-semibold text-on-surface block">
                  Aap ke email par 6-digit verification code bheja gaya hai
                </label>
                <div className="grid grid-cols-6 gap-2">
                  {otp.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={(el) => {
                        otpRefs.current[idx] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(idx, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                      onPaste={idx === 0 ? handleOtpPaste : undefined}
                      aria-label={`OTP digit ${idx + 1}`}
                      className="w-full h-12 text-center bg-surface-container-low text-on-surface font-mono text-[20px] font-bold rounded-lg border border-outline-variant/30 focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary-container"
                    />
                  ))}
                </div>
                {error && <p className="text-[12px] font-semibold text-error">{error}</p>}

                <div className="flex items-center justify-between text-[12px] text-on-surface-variant pt-1">
                  <span className="flex items-center gap-1">
                    <History className="w-3.5 h-3.5 text-outline" />
                    <span>Code nahi mila?</span>
                  </span>
                  <button
                    type="button"
                    disabled={cooldown > 0 || isPending}
                    onClick={sendCode}
                    className="text-primary-container hover:text-primary font-bold cursor-pointer disabled:opacity-50"
                  >
                    {cooldown > 0
                      ? `Dobara bhejein in 0:${cooldown < 10 ? `0${cooldown}` : cooldown}`
                      : "Dobara bhejein (Resend)"}
                  </button>
                </div>
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={isPending}
            className="w-full h-12 bg-primary-container hover:bg-primary text-on-primary rounded-lg text-[14px] font-bold shadow-md flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
          >
            <span>
              {isPending
                ? "Process ho raha hai..."
                : sent
                  ? "Sign In Karein & Save Karein"
                  : "6-Digit Code Bhejein"}
            </span>
            <CheckCircle2 className="w-4 h-4" />
          </button>
        </form>

        {/* Guarantees */}
        <div className="bg-surface-container-low rounded-lg p-3 space-y-1.5 text-[12px] text-on-surface-variant">
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-primary-container shrink-0" />
            <span>
              <strong className="text-on-surface">Zero Spam:</strong> Kisi teesri party ko email nahi becha jata.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-primary-container shrink-0" />
            <span>
              <strong className="text-on-surface">Koi Fee Nahi:</strong> LastBell ke tamam alerts bilkul muft hain.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-primary-container shrink-0" />
            <span>
              <strong className="text-on-surface">1-Click Sign Out:</strong> Kisi bhi waqt device se logout karein.
            </span>
          </div>
        </div>

        {/* New Candidate CTA */}
        <div className="text-center">
          <Link
            href="/alerts/new"
            className="text-[12px] text-primary-container hover:text-primary font-bold inline-flex items-center gap-1 group"
          >
            <span>Naye candidate hain? Yahan se Free Alert lagayein</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </div>
    </div>
  );
}
