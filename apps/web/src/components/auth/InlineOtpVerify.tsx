"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { OtpInput } from "@/components/auth/OtpInput";
import { useUIStore } from "@/lib/store/ui";

/**
 * In-place OTP verification for the hero/sidebar email forms (audit F3).
 * The code is entered where it was requested — no second code, no restart
 * of the wizard. On success the user lands on /alerts signed in.
 */
export function InlineOtpVerify({
  email,
  onChangeEmail,
  dark = false,
}: {
  email: string;
  onChangeEmail: () => void;
  dark?: boolean;
}) {
  const router = useRouter();
  const pushToast = useUIStore((s) => s.pushToast);
  const [otp, setOtp] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(30);
  const [isPending, startTransition] = useTransition();
  const otpRef = useRef<HTMLInputElement | null>(null);
  const errorId = dark ? "sidebar-otp-error" : "hero-otp-error";

  useEffect(() => {
    otpRef.current?.focus();
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setInterval(() => setCooldown((c) => (c > 0 ? c - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, [cooldown]);

  function verify(e: React.FormEvent) {
    e.preventDefault();
    if (otp.length !== 6) {
      setError("6-digit verification code mukammal darj karein.");
      return;
    }
    setError(null);
    startTransition(async () => {
      try {
        const res = await fetch("/api/auth/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, code: otp }),
        });
        if (!res.ok) {
          const data = (await res.json().catch(() => null)) as { detail?: string } | null;
          setError(data?.detail || "Code ghalat ya expire ho gaya hai.");
          return;
        }
        pushToast("Alert Lag Gaya!", "Aap ke alerts aur saved jobs load ho rahe hain.");
        router.push("/alerts");
        router.refresh();
      } catch {
        setError("Network error. Dobara koshish karein.");
      }
    });
  }

  function resend() {
    setError(null);
    startTransition(async () => {
      try {
        const res = await fetch("/api/auth/code", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        });
        if (!res.ok) {
          setError("Code dobara bhejne mein masla aaya.");
          return;
        }
        setCooldown(30);
        pushToast("Code Dobara Bhej Diya!", "Apna email inbox check karein.");
      } catch {
        setError("Network error. Dobara koshish karein.");
      }
    });
  }

  return (
    <form noValidate onSubmit={verify} className="space-y-2">
      <label
        htmlFor={dark ? "sidebar-otp-input" : "hero-otp-input"}
        className={`text-[14px] font-semibold block ${dark ? "text-on-primary" : "text-on-surface"}`}
      >
        {email} par 6-digit code bheja gaya hai
      </label>
      <div className="flex flex-col sm:flex-row items-stretch gap-2">
        <div className="flex-1">
          <OtpInput
            ref={otpRef}
            id={dark ? "sidebar-otp-input" : "hero-otp-input"}
            value={otp}
            onChange={setOtp}
            error={Boolean(error)}
            describedBy={error ? errorId : undefined}
          />
        </div>
        <button
          type="submit"
          disabled={isPending}
          className={`h-12 px-5 rounded-lg text-[14px] font-bold flex items-center justify-center transition-colors shrink-0 cursor-pointer disabled:opacity-60 ${
            dark
              ? "bg-surface-container-lowest text-primary hover:bg-surface-container"
              : "bg-primary hover:bg-ink text-on-primary"
          }`}
        >
          {isPending ? "Tasdeeq ho rahi hai..." : "Code Confirm Karein"}
        </button>
      </div>
      {error && (
        <p id={errorId} role="alert" className={`text-[14px] font-semibold ${dark ? "text-white" : "text-error-text"}`}>
          {error}
        </p>
      )}
      <div className={`flex items-center gap-4 text-[14px] ${dark ? "text-on-primary" : "text-on-surface-variant"}`}>
        <button
          type="button"
          disabled={cooldown > 0 || isPending}
          onClick={resend}
          className="font-semibold underline cursor-pointer disabled:opacity-50 min-h-[44px]"
        >
          {cooldown > 0 ? `Dobara bhejein (0:${String(cooldown).padStart(2, "0")})` : "Dobara bhejein"}
        </button>
        <button type="button" onClick={onChangeEmail} className="font-semibold underline cursor-pointer min-h-[44px]">
          Email badlein
        </button>
      </div>
    </form>
  );
}
