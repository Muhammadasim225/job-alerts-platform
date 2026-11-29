"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlarmClock,
  ArrowLeft,
  Bell,
  BellRing,
  Check,
  CheckCircle2,
  ChevronRight,
  Info,
  Loader2,
  Mail,
  RefreshCw,
  Shield,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import { z } from "zod";
import type { ListingSummary } from "@/lib/api/types";
import { formatFullDate, listingHref } from "@/lib/domain/dates";
import { useUIStore } from "@/lib/store/ui";

const PROVINCES = ["Punjab", "Sindh", "Khyber Pakhtunkhwa", "Balochistan"] as const;
const FIELDS = [
  { value: "it", label: "IT & Computer" },
  { value: "engineering", label: "Engineering" },
  { value: "health", label: "Health & Medical" },
  { value: "education", label: "Teaching & Education" },
  { value: "finance", label: "Finance & Accounts" },
  { value: "clerical", label: "Clerical & DEO" },
  { value: "admin", label: "Admin & Management" },
] as const;

const emailSchema = z.string().trim().email("Sahi email address likhein");

export function AlertWizard({
  initialListings,
  initialCount,
}: {
  initialListings: ListingSummary[];
  initialCount: number;
}) {
  const router = useRouter();
  const pushToast = useUIStore((s) => s.pushToast);

  const [step, setStep] = useState<1 | 2 | 3>(3);
  const [selectedProvinces, setSelectedProvinces] = useState<string[]>([]);
  const [selectedFields, setSelectedFields] = useState<string[]>([]);
  const [age, setAge] = useState<string>("26");
  const [experience, setExperience] = useState<string>("0");
  const [bpsMin, setBpsMin] = useState<string>("");
  const [bpsMax, setBpsMax] = useState<string>("");

  const [liveCount, setLiveCount] = useState<number>(initialCount);
  const [email, setEmail] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [otp, setOtp] = useState<string[]>(["", "", "", "", "", ""]);
  const [submitting, setSubmitting] = useState(false);
  const [sendingCode, setSendingCode] = useState(false);
  const [activated, setActivated] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pushState, setPushState] = useState<"idle" | "granted" | "denied">("idle");

  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

  // Resend countdown timer
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setInterval(() => setCooldown((c) => (c > 0 ? c - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [cooldown]);

  // Live match-count preview when Step 1/2 filters change
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
        const qs = new URLSearchParams();
        qs.append("kind", "job");
        for (const p of selectedProvinces) qs.append("province", p);
        for (const f of selectedFields) qs.append("field", f);
        if (age) qs.set("age", age);
        if (experience) qs.set("max_experience_years", experience);
        if (bpsMin) qs.set("bps_min", bpsMin);
        if (bpsMax) qs.set("bps_max", bpsMax);
        const res = await fetch(`${apiBase}/v1/match-count?${qs.toString()}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const data = (await res.json()) as { count: number };
          setLiveCount(data.count);
        }
      } catch {
        // Ignore abort / offline
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [selectedProvinces, selectedFields, age, experience, bpsMin, bpsMax]);

  const toggleItem = useCallback((list: string[], value: string, setter: (v: string[]) => void) => {
    setter(list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);
  }, []);

  const step1Summary = useMemo(() => {
    const loc = selectedProvinces.length > 0 ? selectedProvinces.join(", ") : "All Pakistan";
    return loc;
  }, [selectedProvinces]);

  const step2Summary = useMemo(() => {
    const expLabel = experience === "0" ? "Fresh" : `${experience}+ yr`;
    return `${age || "Any"} Saal · ${expLabel}`;
  }, [age, experience]);

  const prefSummary = useMemo(() => {
    const fieldsText =
      selectedFields.length > 0
        ? selectedFields
            .map((f) => FIELDS.find((x) => x.value === f)?.label.split(" ")[0] ?? f)
            .join(" & ")
        : "All Fields";
    return `${step1Summary} · ${fieldsText}`;
  }, [step1Summary, selectedFields]);

  async function requestOtp() {
    const parsed = emailSchema.safeParse(email);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Sahi email likhein");
      return;
    }
    setError(null);
    setSendingCode(true);
    try {
      const res = await fetch("/api/auth/code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: parsed.data }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.detail || "Code bhejne mein masla aaya.");
        return;
      }
      setCodeSent(true);
      setCooldown(60);
      pushToast("Verification Code Bhej Diya!", `${parsed.data} par 6-digit code check karein.`);
      otpRefs.current[0]?.focus();
    } finally {
      setSendingCode(false);
    }
  }

  function handleOtpChange(idx: number, raw: string) {
    const digits = raw.replace(/\D/g, "");
    if (!digits) {
      const next = [...otp];
      next[idx] = "";
      setOtp(next);
      return;
    }
    if (digits.length > 1) {
      const next = [...otp];
      for (let i = 0; i < 6 && idx + i < 6; i++) {
        next[idx + i] = digits[i] ?? "";
      }
      setOtp(next);
      const focusIdx = Math.min(idx + digits.length, 5);
      otpRefs.current[focusIdx]?.focus();
      return;
    }
    const next = [...otp];
    next[idx] = digits;
    setOtp(next);
    if (idx < 5) otpRefs.current[idx + 1]?.focus();
  }

  function handleOtpKeyDown(idx: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !otp[idx] && idx > 0) {
      otpRefs.current[idx - 1]?.focus();
    }
  }

  async function handleActivate() {
    const parsedEmail = emailSchema.safeParse(email);
    if (!parsedEmail.success) {
      setError(parsedEmail.error.issues[0]?.message ?? "Sahi email likhein");
      return;
    }
    const code = otp.join("");
    if (!/^\d{6}$/.test(code)) {
      setError("Pehle 6-digit verification code darj karein (Send Code dabayein).");
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: parsedEmail.data,
          code,
          preferences: {
            kinds: ["job"],
            provinces: selectedProvinces,
            fields: selectedFields,
            bps_min: bpsMin ? Number.parseInt(bpsMin, 10) : null,
            bps_max: bpsMax ? Number.parseInt(bpsMax, 10) : null,
            age: age ? Number.parseInt(age, 10) : null,
            max_experience_years: experience ? Number.parseInt(experience, 10) : null,
            program_levels: [],
            keywords: [],
          },
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.detail || "Code ghalat ya expire ho gaya hai.");
        return;
      }
      setActivated(true);
      pushToast("Alert Active Ho Gaya!", "Ab aapko har matching job aur reminder milega.");
      setTimeout(() => {
        router.push("/alerts");
        router.refresh();
      }, 900);
    } finally {
      setSubmitting(false);
    }
  }

  async function handlePushPermission() {
    if (typeof window === "undefined" || !("Notification" in window)) {
      pushToast("Browser Push Supported Nahi", "Aapko email par tamam alerts milte rahenge.");
      return;
    }
    const perm = await Notification.requestPermission();
    setPushState(perm === "granted" ? "granted" : "denied");
    if (perm === "granted") {
      pushToast("Mobile Push Allowed!", "Nayi job aate hi instant notification milega.");
    }
  }

  return (
    <div className="w-full max-w-[520px] mx-auto px-4 pt-4 pb-16 flex flex-col gap-5">
      {/* Sub-header back bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => (step > 1 ? setStep((step - 1) as 1 | 2) : router.back())}
          type="button"
          className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-on-surface hover:text-primary cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{step > 1 ? `Step ${step - 1}` : "Wapas Jayein"}</span>
        </button>
        <span className="text-[12px] font-semibold text-secondary bg-surface-container-highest px-2.5 py-0.5 rounded-full">
          Step {step} of 3
        </span>
      </div>

      {/* Trust Ribbon */}
      <div className="flex items-center justify-between bg-surface-container-low px-3.5 py-2 rounded-full">
        <div className="flex items-center gap-1.5">
          <ShieldCheck className="w-[18px] h-[18px] text-primary" />
          <span className="text-[12px] font-semibold text-primary">
            100% Free · Anti-Spam Guarantee
          </span>
        </div>
        <span className="font-mono text-[11px] font-bold text-secondary">
          {liveCount} open matches
        </span>
      </div>

      {/* Stepper & Progress Context */}
      <div className="bg-surface-container-lowest p-4 rounded-xl shadow-sm flex flex-col gap-3">
        <div className="grid grid-cols-3 gap-2">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`h-1.5 rounded-full ${
                s < step
                  ? "bg-primary-container"
                  : s === step
                    ? "bg-primary"
                    : "bg-surface-container-high"
              }`}
            />
          ))}
        </div>

        <div className="flex items-center justify-between text-[12px]">
          <button
            onClick={() => setStep(1)}
            type="button"
            className="flex items-center gap-1 text-on-surface-variant hover:text-primary cursor-pointer"
          >
            <span className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center">
              <Check className="w-3.5 h-3.5 text-primary" />
            </span>
            <span className="truncate max-w-[110px]">{step1Summary}</span>
          </button>

          <button
            onClick={() => setStep(2)}
            type="button"
            className="flex items-center gap-1 text-on-surface-variant hover:text-primary cursor-pointer"
          >
            <span className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center">
              <Check className="w-3.5 h-3.5 text-primary" />
            </span>
            <span>{step2Summary}</span>
          </button>

          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-primary" />
            <span className="text-primary font-semibold">Delivery</span>
          </div>
        </div>

        <div className="bg-surface-container px-3 py-2 rounded-lg flex items-center justify-between">
          <div className="flex items-center gap-1.5 truncate">
            <SlidersHorizontal className="w-4 h-4 text-secondary flex-shrink-0" />
            <span className="text-[12px] font-semibold text-on-secondary-container truncate">
              Preference: {prefSummary}
            </span>
          </div>
          <button
            onClick={() => setStep(step === 1 ? 3 : 1)}
            type="button"
            className="text-primary text-[12px] font-semibold shrink-0 underline ml-2 cursor-pointer"
          >
            {step === 1 ? "Done" : "Edit"}
          </button>
        </div>
      </div>

      {/* STEP 1: Province & Field */}
      {step === 1 && (
        <div className="bg-surface-container-lowest p-5 rounded-xl shadow-sm flex flex-col gap-4">
          <h1 className="text-[18px] font-semibold text-on-surface">
            1. Ilaqa aur Shoba Chunein
          </h1>

          <div className="flex flex-col gap-2">
            <span className="text-[12px] font-semibold text-on-surface-variant">
              Province (khali chhorein = All Pakistan)
            </span>
            <div className="flex flex-wrap gap-2">
              {PROVINCES.map((p) => {
                const active = selectedProvinces.includes(p);
                return (
                  <button
                    key={p}
                    onClick={() => toggleItem(selectedProvinces, p, setSelectedProvinces)}
                    type="button"
                    className={`px-3 py-1.5 rounded-full text-[13px] font-semibold cursor-pointer transition-colors ${
                      active
                        ? "bg-primary text-on-primary"
                        : "bg-surface-container text-on-surface hover:bg-surface-container-high"
                    }`}
                  >
                    {p}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-[12px] font-semibold text-on-surface-variant">
              Fields (khali chhorein = Sab fields)
            </span>
            <div className="flex flex-wrap gap-2">
              {FIELDS.map((f) => {
                const active = selectedFields.includes(f.value);
                return (
                  <button
                    key={f.value}
                    onClick={() => toggleItem(selectedFields, f.value, setSelectedFields)}
                    type="button"
                    className={`px-3 py-1.5 rounded-full text-[13px] font-semibold cursor-pointer transition-colors ${
                      active
                        ? "bg-primary text-on-primary"
                        : "bg-surface-container text-on-surface hover:bg-surface-container-high"
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            onClick={() => setStep(2)}
            type="button"
            className="w-full h-11 bg-primary text-on-primary text-[14px] font-semibold rounded-lg cursor-pointer"
          >
            Agla Step: Umar aur BPS →
          </button>
        </div>
      )}

      {/* STEP 2: Age, Experience, BPS */}
      {step === 2 && (
        <div className="bg-surface-container-lowest p-5 rounded-xl shadow-sm flex flex-col gap-4">
          <h1 className="text-[18px] font-semibold text-on-surface">
            2. Umar, Tajurba aur BPS Scale
          </h1>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-semibold text-on-surface-variant" htmlFor="wiz-age">
                Aapki Umar (Years)
              </label>
              <input
                id="wiz-age"
                type="number"
                min={16}
                max={65}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="h-11 px-3 rounded-lg bg-surface-container-low text-[14px] font-mono font-semibold outline-none"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-semibold text-on-surface-variant" htmlFor="wiz-exp">
                Max Experience (Years)
              </label>
              <select
                id="wiz-exp"
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                className="h-11 px-2.5 rounded-lg bg-surface-container-low text-[14px] outline-none"
              >
                <option value="0">Fresh (0 Saal)</option>
                <option value="1">1 Saal</option>
                <option value="2">2 Saal</option>
                <option value="3">3 Saal</option>
                <option value="5">5+ Saal</option>
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-semibold text-on-surface-variant" htmlFor="wiz-bmin">
                BPS Min (optional)
              </label>
              <input
                id="wiz-bmin"
                type="number"
                min={1}
                max={22}
                placeholder="e.g. 11"
                value={bpsMin}
                onChange={(e) => setBpsMin(e.target.value)}
                className="h-11 px-3 rounded-lg bg-surface-container-low text-[14px] font-mono outline-none"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-semibold text-on-surface-variant" htmlFor="wiz-bmax">
                BPS Max (optional)
              </label>
              <input
                id="wiz-bmax"
                type="number"
                min={1}
                max={22}
                placeholder="e.g. 17"
                value={bpsMax}
                onChange={(e) => setBpsMax(e.target.value)}
                className="h-11 px-3 rounded-lg bg-surface-container-low text-[14px] font-mono outline-none"
              />
            </div>
          </div>

          <button
            onClick={() => setStep(3)}
            type="button"
            className="w-full h-11 bg-primary text-on-primary text-[14px] font-semibold rounded-lg cursor-pointer"
          >
            Agla Step: Email Confirm Karein →
          </button>
        </div>
      )}

      {/* STEP 3: Email & 6-Digit OTP Verification */}
      {step === 3 && (
        <div className="bg-surface-container-lowest p-5 rounded-xl shadow-sm flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-1.5">
              <BellRing className="w-5 h-5 text-tertiary-container" />
              <h1 className="text-[18px] font-semibold text-on-surface">
                Apna Email Dakhil Karein
              </h1>
            </div>
            <p className="text-[14px] text-on-surface-variant">
              Nayi sarkari asami aate hi direct notification aur aakhri tareekh se 2 din pehle reminder paayein.
            </p>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              className="text-[14px] font-semibold text-on-surface flex items-center justify-between"
              htmlFor="subscriber-email"
            >
              <span>Email Address</span>
              <span className="text-[12px] text-secondary">Verified Candidate</span>
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1 flex items-center">
                <Mail className="w-5 h-5 text-secondary absolute left-3" />
                <input
                  id="subscriber-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. arslan.khan@gmail.com"
                  className="w-full h-12 pl-10 pr-3 rounded-lg bg-surface-container-low text-on-surface text-[14px] focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <button
                disabled={sendingCode || cooldown > 0}
                onClick={requestOtp}
                type="button"
                className="h-12 px-3.5 rounded-lg bg-primary-container hover:bg-primary disabled:opacity-60 text-on-primary text-[13px] font-semibold flex-shrink-0 cursor-pointer"
              >
                {sendingCode ? "..." : codeSent ? "Sent" : "Send Code"}
              </button>
            </div>
          </div>

          {/* Zero-Friction Trust Callout */}
          <div className="bg-surface-container px-3.5 py-2.5 rounded-lg flex items-start gap-2.5">
            <Shield className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <div className="flex flex-col gap-0.5">
              <span className="text-[12px] text-on-surface font-semibold">
                Sirf email chahiye. Koi password, phone number ya CNIC nahi.
              </span>
              <span className="text-[13px] text-on-surface-variant leading-snug">
                Hum kabhi bhi aap ki zaati maloomat kisi teesray idare ko nahi dete.
              </span>
            </div>
          </div>

          {/* 6-Digit OTP Boxes */}
          <div className="bg-surface-container-low p-4 rounded-xl flex flex-col gap-3">
            <div className="flex flex-col gap-0.5">
              <div className="flex items-center justify-between">
                <label className="text-[14px] font-semibold text-on-surface">
                  6-Digit Verification Code
                </label>
                <span className="font-mono text-[11px] font-semibold text-primary bg-primary-fixed px-2 py-0.5 rounded">
                  Instant Mail
                </span>
              </div>
              <p className="text-[12px] text-on-surface-variant">
                {codeSent
                  ? `Aap ke email ${email} par code bheja gaya hai.`
                  : "Email likh kar 'Send Code' dabayein, phir 6-digit code yahan darj karein."}
              </p>
            </div>

            <div className="grid grid-cols-6 gap-2">
              {otp.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => {
                    otpRefs.current[idx] = el;
                  }}
                  aria-label={`OTP digit ${idx + 1}`}
                  inputMode="numeric"
                  maxLength={6}
                  value={digit}
                  onChange={(e) => handleOtpChange(idx, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                  className="h-12 w-full rounded-lg bg-surface-container-lowest text-primary text-center font-mono text-[20px] font-semibold shadow-sm outline-none focus:ring-2 focus:ring-primary"
                />
              ))}
            </div>

            <div className="flex items-center justify-between text-[13px]">
              <span className="text-on-surface-variant">Code nahi mila?</span>
              <button
                disabled={cooldown > 0 || sendingCode}
                onClick={requestOtp}
                type="button"
                className="text-[12px] font-semibold text-primary disabled:opacity-60 flex items-center gap-1 hover:underline cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>
                  {cooldown > 0 ? `Dobara bhejein (0:${String(cooldown).padStart(2, "0")})` : "Dobara bhejein"}
                </span>
              </button>
            </div>
          </div>

          {error && <p className="text-[13px] font-medium text-error">{error}</p>}

          <button
            disabled={submitting || activated}
            onClick={handleActivate}
            type="button"
            className="w-full h-12 bg-primary hover:bg-primary-container disabled:opacity-70 active:scale-[0.99] transition-all rounded-lg text-on-primary text-[14px] font-semibold flex items-center justify-center gap-2 shadow-md cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Tasdeeq Ho Rahi Hai...</span>
              </>
            ) : activated ? (
              <>
                <CheckCircle2 className="w-5 h-5" />
                <span>Alert Active Ho Gaya!</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-5 h-5" />
                <span>Alert Activate Karein</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Push Notification Add-on Card */}
      <div className="bg-surface-container-low p-4 rounded-xl flex items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-full bg-tertiary-fixed flex items-center justify-center shrink-0">
            <Bell className="w-5 h-5 text-tertiary" />
          </div>
          <div className="flex flex-col min-w-0">
            <h3 className="text-[14px] font-semibold text-on-surface truncate">
              Instant Mobile Alert
            </h3>
            <p className="text-[12px] text-on-surface-variant truncate">
              Job aate hi phone screen par notification
            </p>
          </div>
        </div>
        <button
          onClick={handlePushPermission}
          type="button"
          className="shrink-0 bg-primary text-on-primary px-3.5 py-2 rounded-lg text-[12px] font-semibold cursor-pointer"
        >
          {pushState === "granted" ? "Allowed ✓" : "Allow"}
        </button>
      </div>

      {/* 5-Item Bundle Promise Preview */}
      <div className="bg-surface-container-lowest p-4 rounded-xl shadow-sm flex flex-col gap-3">
        <div className="flex items-center gap-1.5">
          <CheckCircle2 className="w-5 h-5 text-primary" />
          <h3 className="text-[14px] font-semibold text-on-surface">
            Alert lagne ke baad aap ko yeh 5 sahuliyat milengi:
          </h3>
        </div>
        <div className="flex flex-col gap-2">
          {[
            {
              n: "1.",
              t: "Nayi job ka alert",
              d: `Sirf aap ke muntakhab ilaqe (${step1Summary}) aur fields ki posts.`,
            },
            {
              n: "2.",
              t: "Last date se 2 din pehle LastBell",
              d: "Challan jama karwane aur form submit karne ka aakhri reminder.",
            },
            {
              n: "3.",
              t: "Zero irrelevant jobs",
              d: "Sirf woh vacancies jin ke liye aap umar aur criteria par poora utartay hain.",
            },
            {
              n: "4.",
              t: "Roll number slip & Test date updates",
              d: "NTS, PPSC aur FPSC ke imtihanat ki har nayi update.",
            },
            {
              n: "5.",
              t: "Asal official advert & apply link",
              d: "Bila kisi jhanjhat direct mehkama ki portal ka tasdeeq-shuda link.",
            },
          ].map((b) => (
            <div key={b.n} className="flex items-start gap-2.5 p-1.5 rounded-lg">
              <span className="text-[14px] font-bold text-primary mt-0.5">{b.n}</span>
              <div className="flex flex-col">
                <span className="text-[14px] font-semibold text-on-surface">{b.t}</span>
                <span className="text-[13px] text-on-surface-variant">{b.d}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Live Preview Matches */}
      {initialListings.length > 0 && (
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-[14px] font-semibold text-on-surface">
              Open jobs preview ({initialListings.length}):
            </h3>
            <span className="text-[12px] font-semibold text-secondary">Verified Feed</span>
          </div>

          {initialListings.map((item) => (
            <Link
              key={item.id}
              href={listingHref(item)}
              className="bg-surface-container-lowest p-3.5 rounded-xl shadow-sm flex flex-col gap-1.5 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] text-on-surface-variant truncate">
                  {item.org?.short_name || item.organization || item.source.toUpperCase()}
                </span>
                {item.days_left !== null && (
                  <span className="bg-tertiary-fixed text-on-tertiary-fixed text-[11px] font-semibold px-2.5 py-0.5 rounded-full flex items-center gap-1 flex-shrink-0">
                    <AlarmClock className="w-3 h-3" />
                    <span>{item.days_left} din baqi</span>
                  </span>
                )}
              </div>
              <h4 className="text-[16px] font-semibold text-on-surface">{item.title}</h4>
              <div className="flex items-center justify-between text-[12px]">
                <span className="font-mono text-on-surface-variant">
                  Last Date: {formatFullDate(item.last_date) ?? "Advert dekhein"}
                </span>
                <span className="font-semibold text-primary flex items-center">
                  View Details <ChevronRight className="w-4 h-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Civic Disclaimer */}
      <div className="p-3.5 rounded-xl bg-surface-container-low flex items-start gap-2.5">
        <Info className="w-5 h-5 text-secondary shrink-0 mt-0.5" />
        <p className="text-[12px] text-on-surface-variant leading-relaxed">
          <strong className="text-on-surface">Radical Transparency:</strong> LastBell ek independent awami sahulat hai. Hum kisi sarkari idare ke numainday nahi hain. Har ishtihar ka asal official advertisement lazmi check karein.
        </p>
      </div>
    </div>
  );
}
