"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, History, Mail, X } from "lucide-react";
import { OtpInput } from "@/components/auth/OtpInput";
import { z } from "zod";
import { useUIStore } from "@/lib/store/ui";

const EmailSchema = z.string().trim().email("Valid email address darj karein");

export function SignInCard({ redirectTo = "/alerts" }: { redirectTo?: string }) {
  const router = useRouter();
  const pushToast = useUIStore((s) => s.pushToast);

  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const otpRef = useRef<HTMLInputElement | null>(null);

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
        requestAnimationFrame(() => otpRef.current?.focus());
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

    const code = otp.trim();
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

  return (
    <div className="w-full max-w-[480px] bg-surface-container-lowest rounded-lg shadow-2xl border border-outline-variant overflow-hidden">
      <div className="px-5 sm:px-6 pt-3 sm:pt-6 pb-2 flex items-center justify-between gap-2">
        <span className="text-[14px] font-semibold text-on-surface-variant">
          {sent ? "Step 2 / 2 — Code darj karein" : "Step 1 / 2 — Email darj karein"}
        </span>
        <Link
          href="/"
          aria-label="Band karein"
          className="w-11 h-11 -mr-2 rounded-full flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors"
        >
          <X aria-hidden="true" className="w-5 h-5" />
        </Link>
      </div>

      <div className="px-6 pb-6 flex flex-col gap-5">
        {/* Heading */}
        <div className="space-y-1">
          <h1 className="text-[24px] md:text-[30px] font-bold text-on-surface tracking-tight">
            Candidate Sign-in
          </h1>
          <p className="text-[14px] text-on-surface-variant leading-relaxed">
            Apne alerts, saved reminders aur inbox tak rasai ke liye apna email darj karein. Koi password ya CNIC number nahi.
          </p>
        </div>

        {/* Form */}
        <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
          {!sent ? (
            <div className="space-y-2">
              <label
                htmlFor="signin-email-input"
                className="text-[14px] font-semibold text-on-surface block"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="signin-email-input"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? "signin-form-error" : undefined}
                  className="w-full h-12 pl-9 pr-10 rounded-lg bg-surface-container-low text-on-surface text-[16px] placeholder:text-on-surface-variant focus:outline-none"
                />
                {email && (
                  <button
                    type="button"
                    aria-label="Email saaf karein"
                    onClick={() => setEmail("")}
                    className="absolute right-1 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center text-on-surface-variant hover:text-on-surface cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              {error && (
                <p id="signin-form-error" role="alert" className="text-[14px] font-semibold text-error-text">
                  {error}
                </p>
              )}
            </div>
          ) : (
            <>
              {/* Email Pill */}
              <div className="bg-surface-container rounded-lg p-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <CheckCircle2 className="w-5 h-5 text-primary-container shrink-0" />
                  <div className="min-w-0">
                    <span className="tabular-nums text-[14px] font-semibold text-on-surface truncate block">
                      {email}
                    </span>
                    <span className="text-[14px] text-secondary font-medium">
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
                  className="text-[14px] text-primary font-bold underline shrink-0 cursor-pointer min-h-[44px] px-2"
                >
                  Badlein
                </button>
              </div>

              <div className="space-y-2">
                <label htmlFor="signin-otp-input" className="text-[14px] font-semibold text-on-surface block">
                  Aap ke email par 6-digit verification code bheja gaya hai
                </label>
                <OtpInput
                  ref={otpRef}
                  id="signin-otp-input"
                  value={otp}
                  onChange={setOtp}
                  error={Boolean(error)}
                  describedBy={error ? "signin-form-error" : undefined}
                />
                {error && (
                  <p id="signin-form-error" role="alert" className="text-[14px] font-semibold text-error-text">
                    {error}
                  </p>
                )}
                <div className="flex items-center justify-between text-[14px] text-on-surface-variant pt-1">
                  <span className="flex items-center gap-1">
                    <History aria-hidden="true" className="w-3.5 h-3.5 text-on-surface-variant" />
                    <span>Code nahi mila?</span>
                  </span>
                  <button
                    type="button"
                    disabled={cooldown > 0 || isPending}
                    onClick={sendCode}
                    className="text-primary hover:underline font-bold cursor-pointer disabled:opacity-50 min-h-[44px] px-2"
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
            className="w-full h-12 bg-primary hover:bg-ink text-on-primary rounded-lg text-[14px] font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
          >
            <span>
              {isPending
                ? "Process ho raha hai..."
                : sent
                  ? "Sign In Karein"
                  : "6-Digit Code Bhejein"}
            </span>
            <CheckCircle2 className="w-4 h-4" />
          </button>
        </form>

        <p className="text-[14px] text-on-surface-variant leading-relaxed">
          Koi fee nahi, koi spam nahi. Email kisi teesri party ko nahi diya jata, aur
          aap kisi bhi waqt sign out kar sakte hain.
        </p>

        {/* New Candidate CTA */}
        <div className="text-center">
          <Link
            href="/alerts/new"
            className="text-[14px] text-primary hover:underline font-bold inline-flex items-center gap-1 min-h-[44px]"
          >
            <span>Naye candidate hain? Yahan se Free Alert lagayein</span>
            <ArrowRight aria-hidden="true" className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
