"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BellRing,
  Check,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  User,
  Users,
  X,
} from "lucide-react";
import { z } from "zod";
import type { ListingSummary } from "@/lib/api/types";
import { formatShortDate, listingHref } from "@/lib/domain/dates";
import { useUIStore } from "@/lib/store/ui";

const QUICK_LOCATIONS = [
  "Karachi",
  "Lahore",
  "Islamabad",
  "Rawalpindi",
  "Multan",
  "Punjab",
  "Sindh",
  "KPK",
  "Balochistan",
] as const;

const EDUCATION_BOXES = [
  { value: "matric", label: "Matric", sub: "10 Years" },
  { value: "inter", label: "Intermediate (FA / FSc)", sub: "12 Years" },
  { value: "bachelor", label: "Bachelor", sub: "14 / 16 Years" },
  { value: "master", label: "Master / M.Phil", sub: "16 / 18 Years" },
  { value: "diploma", label: "Diploma / DAE / Tech", sub: "Technical" },
  { value: "phd", label: "Ph.D / Research", sub: "Doctorate" },
] as const;

const FIELD_CHIPS = [
  "Health / Medical",
  "Education / Teaching",
  "Police & Forces",
  "IT & Computer",
  "Engineering",
  "Clerical / Admin",
  "Any / Sab Fields",
] as const;

const AGENCY_CHIPS = ["NTS", "PPSC", "FPSC", "Direct / Any"] as const;

const EmailSchema = z.string().trim().email("Valid email address darj karein");

// Backend PreferenceIn enums (apps/api/app/schemas_internal.py). Only these
// literal values may be sent; cities and "KPK" are not valid provinces.
const FIELD_VALUE_MAP: Record<string, string> = {
  "IT & Computer": "it",
  "Health / Medical": "health",
  "Education / Teaching": "education",
  "Police & Forces": "security",
  Engineering: "engineering",
  "Clerical / Admin": "clerical",
};

const PROVINCE_VALUE_MAP: Record<string, string> = {
  Punjab: "Punjab",
  Sindh: "Sindh",
  KPK: "Khyber Pakhtunkhwa",
  Balochistan: "Balochistan",
};

export function AlertModal() {
  const router = useRouter();
  const open = useUIStore((s) => s.alertModalOpen);
  const prefillCity = useUIStore((s) => s.alertPrefillCity);
  const close = useUIStore((s) => s.closeAlertModal);
  const pushToast = useUIStore((s) => s.pushToast);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [locations, setLocations] = useState<string[]>(() =>
    prefillCity ? [prefillCity] : []
  );
  const [locationQuery, setLocationQuery] = useState("");
  const [education, setEducation] = useState<string>("");
  const [fields, setFields] = useState<string[]>([]);
  const [agencies, setAgencies] = useState<string[]>([]);
  const [age, setAge] = useState("");
  const [experience, setExperience] = useState("0");
  const [genderQuota, setGenderQuota] = useState("any");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState<string[]>(["", "", "", "", "", ""]);
  const [cooldown, setCooldown] = useState(0);
  const [webPushEnabled, setWebPushEnabled] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [verified, setVerified] = useState(false);
  const [matches, setMatches] = useState<ListingSummary[]>([]);
  const [pushStatus, setPushStatus] = useState<"idle" | "granted" | "denied">("idle");
  const [isPending, startTransition] = useTransition();
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setInterval(() => {
      setCooldown((c) => (c > 0 ? c - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [cooldown]);

  if (!open) return null;

  function toggleList(list: string[], item: string, setter: (next: string[]) => void) {
    setter(list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);
  }

  function handleClose() {
    setStep(1);
    setError(null);
    setSent(false);
    setVerified(false);
    setOtp(["", "", "", "", "", ""]);
    setCooldown(0);
    close();
  }

  function sendCodeRequest() {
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
        setCooldown(45);
        pushToast("OTP Code Bhej Diya Gaya!", "Apna email inbox check karein.");
      } catch {
        setError("Network error. Dobara koshish karein.");
      }
    });
  }

  function handleSendOtp(e: React.FormEvent) {
    e.preventDefault();
    if (!sent) {
      sendCodeRequest();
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
        // Save the preferences chosen in steps 1–2 with the sign-in, so the
        // alert is actually set up. Only backend-valid enum values are sent;
        // cities, education and agencies have no PreferenceIn field and are
        // not saved (backend gap. See handfix log).
        const provinces = locations
          .map((l) => PROVINCE_VALUE_MAP[l])
          .filter((v): v is string => Boolean(v));
        const fieldValues = fields
          .map((f) => FIELD_VALUE_MAP[f])
          .filter((v): v is string => Boolean(v));
        const ageNum = age ? Number.parseInt(age, 10) : null;
        const expMap: Record<string, number | null> = {
          "0": 0,
          "1-2": 2,
          "3-5": 5,
          "5+": null,
        };
        const res = await fetch("/api/auth/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: email.trim(),
            code,
            preferences: {
              kinds: ["job"],
              provinces,
              fields: fieldValues,
              bps_min: null,
              bps_max: null,
              age: ageNum !== null && !Number.isNaN(ageNum) ? ageNum : null,
              max_experience_years: expMap[experience] ?? null,
              program_levels: [],
              keywords: [],
            },
          }),
        });
        if (!res.ok) {
          const data = (await res.json().catch(() => null)) as { detail?: string } | null;
          setError(data?.detail || "Code ghalat ya expire ho gaya hai.");
          return;
        }
        setVerified(true);
        pushToast(
          "Alert Activate Ho Gaya!",
          "Ab har nayi matching job aur deadline reminder milega."
        );
        if (webPushEnabled) {
          void requestBrowserPush();
        }
        const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
        fetch(`${apiBase}/v1/listings?limit=3&sort=closing_soon`)
          .then((r) => (r.ok ? r.json() : null))
          .then((data: { items?: ListingSummary[] } | null) => {
            if (data?.items) setMatches(data.items.slice(0, 3));
          })
          .catch(() => {});
        router.refresh();
      } catch {
        setError("Network error. Dobara koshish karein.");
      }
    });
  }

  async function requestBrowserPush() {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setPushStatus("denied");
      return;
    }
    const perm = await Notification.requestPermission();
    setPushStatus(perm === "granted" ? "granted" : "denied");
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

  const filteredLocations = locationQuery.trim()
    ? QUICK_LOCATIONS.filter((l) => l.toLowerCase().includes(locationQuery.toLowerCase()))
    : QUICK_LOCATIONS;

  return (
    <div
      aria-labelledby="alert-modal-heading"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-2 sm:p-6 bg-inverse-surface/60"
      role="dialog"
    >
      <div className="w-full max-w-[480px] bg-surface-container-lowest rounded-lg shadow-2xl flex flex-col max-h-[90vh] overflow-hidden border border-outline-variant">
        {/* Top Step & Progress Header */}
        <div className="bg-surface-container-lowest px-5 pt-5 pb-3 shrink-0 border-b border-surface-container">
          <div className="flex items-center justify-between gap-2 mb-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className={`h-1.5 flex-1 rounded-full transition-colors ${step >= n ? "bg-primary" : "bg-surface-container-low"
                  }`}
              />
            ))}
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-[14px] font-bold text-primary">
              <span className="w-5 h-5 rounded-full bg-primary text-on-primary flex items-center justify-center text-[14px]">
                {step}
              </span>
              <span>
                Step {step} of 3:{" "}
                {step === 1
                  ? "Alert Preferences"
                  : step === 2
                    ? "Umar & Quota"
                    : "Email Verification"}
              </span>
            </span>

            <button
              aria-label="Modal band karein"
              className="w-11 h-11 -mr-1 rounded-full flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
              onClick={handleClose}
              type="button"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="mt-2">
            <h2
              id="alert-modal-heading"
              className="text-[20px] font-bold text-on-surface tracking-tight"
            >
              {step === 1
                ? "Aap ko kaunsi jobs chahiye?"
                : step === 2
                  ? "Umar aur tajurba (optional)"
                  : "Free Email Alert Activate Karein"}
            </h2>
            <p className="text-[14px] text-on-surface-variant mt-1">
              {step === 1
                ? "Apni pasand ke mutabiq shehar, taleem aur field select karein."
                : step === 2
                  ? "(Optional) Apni umar aur experience darj karein taake over-age jobs filter ho jayein."
                  : "Sirf 6-digit email OTP code. Koi password ya CNIC nahi."}
            </p>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="px-5 py-4 space-y-5 overflow-y-auto flex-1">
          {step === 1 && (
            <>
              {/* Field Group 1: Shehar / Sooba */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[14px] font-bold text-on-surface">
                    Shehar / Sooba{" "}
                    <span className="text-on-surface-variant font-normal text-[14px]">
                      (Province &amp; City)
                    </span>
                  </label>
                  <span className="text-[14px] font-semibold text-primary-container">
                    {locations.length} Muntakhib
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {filteredLocations.map((loc) => {
                    const active = locations.includes(loc);
                    return (
                      <button
                        key={loc}
                        type="button"
                        onClick={() => toggleList(locations, loc, setLocations)}
                        className={`cursor-pointer inline-flex items-center gap-1 px-3 py-2 rounded-full text-[14px] font-semibold transition-all ${active
                          ? "bg-primary text-on-primary"
                          : "bg-surface-container text-on-surface hover:bg-surface-container-low"
                          }`}
                      >
                        {active && <Check className="w-3.5 h-3.5" />}
                        <span>{loc}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="relative">
                  <MapPin className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={locationQuery}
                    onChange={(e) => setLocationQuery(e.target.value)}
                    placeholder="Shehar talash karein (e.g. Multan, Lahore)..."
                    className="w-full h-10 pl-9 pr-3 rounded-lg bg-surface-container-low text-on-surface text-[14px] placeholder:text-on-surface-variant focus:outline-none focus:bg-surface-container-lowest focus:ring-1 focus:ring-primary-container"
                  />
                </div>
              </div>

              {/* Field Group 2: Taleem */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[14px] font-bold text-on-surface">
                    Taleem{" "}
                    <span className="text-on-surface-variant font-normal text-[14px]">
                      (Minimum Education)
                    </span>
                  </label>
                  <span className="text-[14px] text-on-surface-variant font-medium">Optional</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {EDUCATION_BOXES.map((ed) => {
                    const active = education === ed.value;
                    return (
                      <button
                        key={ed.value}
                        type="button"
                        onClick={() => setEducation(ed.value)}
                        className={`cursor-pointer text-left px-3 py-2 rounded-lg text-[14px] font-semibold flex items-center justify-between transition-colors ${active
                          ? "bg-primary text-on-primary"
                          : "bg-surface-container text-on-surface hover:bg-surface-container-low"
                          }`}
                      >
                        <div>
                          <p className="leading-tight">{ed.label}</p>
                          <span className="text-[14px] opacity-80 font-normal">{ed.sub}</span>
                        </div>
                        {active && <Check className="w-4 h-4 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Field Group 3: Field / Department */}
              <div className="space-y-2">
                <label className="text-[14px] font-bold text-on-surface block">
                  Field / Department
                </label>
                <div className="flex flex-wrap gap-2">
                  {FIELD_CHIPS.map((f) => {
                    const active = fields.includes(f);
                    return (
                      <button
                        key={f}
                        type="button"
                        onClick={() => toggleList(fields, f, setFields)}
                        className={`cursor-pointer inline-flex items-center gap-1 px-3 py-2 rounded-full text-[14px] font-semibold transition-colors ${active
                          ? "bg-primary text-on-primary"
                          : "bg-surface-container text-on-surface hover:bg-surface-container-low"
                          }`}
                      >
                        {active && <Check className="w-3.5 h-3.5" />}
                        <span>{f}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Field Group 4: Testing Agency */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[14px] font-bold text-on-surface">
                    Testing Agency / Commission
                  </label>
                  <span className="text-[14px] text-on-surface-variant">Optional</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {AGENCY_CHIPS.map((a) => {
                    const active = agencies.includes(a);
                    return (
                      <button
                        key={a}
                        type="button"
                        onClick={() => toggleList(agencies, a, setAgencies)}
                        className={`cursor-pointer inline-flex items-center gap-1 px-3 py-2 rounded-full text-[14px] font-semibold transition-colors ${active
                          ? "bg-primary text-on-primary"
                          : "bg-surface-container text-on-surface hover:bg-surface-container-low"
                          }`}
                      >
                        {active && <Check className="w-3.5 h-3.5" />}
                        <span>{a}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {step === 2 && (
            <div className="space-y-4">
              {/* Candidate Age Stepper */}
              <div className="space-y-2">
                <div className="flex items-baseline justify-between">
                  <label
                    htmlFor="modal-age-input"
                    className="text-[14px] font-bold text-on-surface"
                  >
                    Aap ki umar <span className="font-normal text-on-surface-variant">(Years)</span>
                  </label>
                  <span className="text-[14px] text-on-surface-variant">
                    Optional. Khali chhorein to sab umar ki jobs
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex-1 flex items-center bg-surface-container-low rounded-lg p-1">
                    <button
                      type="button"
                      aria-label="Umar kam karein"
                      onClick={() =>
                        setAge((prev) => String(Math.max(18, (parseInt(prev, 10) || 18) - 1)))
                      }
                      className="w-10 h-10 rounded-md bg-surface-container-lowest hover:bg-surface-container text-on-surface flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <input
                      id="modal-age-input"
                      type="number"
                      min={18}
                      max={65}
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      className="w-full text-center bg-transparent font-bold text-[18px] text-on-surface focus:outline-none"
                    />
                    <button
                      type="button"
                      aria-label="Umar barhayein"
                      onClick={() =>
                        setAge((prev) => String(Math.min(65, (parseInt(prev, 10) || 18) + 1)))
                      }
                      className="w-10 h-10 rounded-md bg-surface-container-lowest hover:bg-surface-container text-on-surface flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  <span className="tabular-nums text-[14px] font-semibold text-on-surface-variant px-1">
                    Saal
                  </span>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {[22, 25, 28, 30].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setAge(String(v))}
                      className={`px-3 py-1 rounded-full text-[14px] font-semibold transition-colors cursor-pointer ${age === String(v)
                        ? "bg-primary-fixed text-on-primary-fixed"
                        : "bg-surface-container hover:bg-surface-container-low text-on-surface"
                        }`}
                    >
                      {v} saal
                    </button>
                  ))}
                </div>

                <p className="text-[14px] text-on-surface-variant leading-relaxed">
                  Umar official advert mein di gayi hadd ke mutabiq check karein.
                </p>
              </div>

              {/* Experience Pills */}
              <div className="space-y-2">
                <div className="flex items-baseline justify-between">
                  <span className="text-[14px] font-bold text-on-surface">
                    Taleem ke baad ka tajurba{" "}
                    <span className="font-normal text-on-surface-variant">(Experience)</span>
                  </span>
                  <span className="text-[14px] text-on-surface-variant">Post-qualification</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { value: "0", label: "Fresh / 0 saal" },
                    { value: "1-2", label: "1-2 saal" },
                    { value: "3-5", label: "3-5 saal" },
                    { value: "5+", label: "5+ saal" },
                  ].map((opt) => {
                    const active = experience === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setExperience(opt.value)}
                        className={`flex items-center justify-between px-3 py-2 rounded-lg text-[14px] font-semibold transition-all cursor-pointer ${active
                          ? "bg-primary text-on-primary"
                          : "bg-surface-container hover:bg-surface-container-low text-on-surface"
                          }`}
                      >
                        <span>{opt.label}</span>
                        {active && <Check className="w-4 h-4" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Gender Quota */}
              <div className="space-y-2">
                <span className="text-[14px] font-bold text-on-surface block">
                  Jins <span className="font-normal text-on-surface-variant">(Gender Quota)</span>
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { value: "male", label: "Male", icon: User },
                    { value: "female", label: "Female", icon: User },
                    { value: "any", label: "Both / Any", icon: Users },
                  ].map((g) => {
                    const Icon = g.icon;
                    const active = genderQuota === g.value;
                    return (
                      <button
                        key={g.value}
                        type="button"
                        onClick={() => setGenderQuota(g.value)}
                        className={`relative flex flex-col items-center justify-center p-3 rounded-lg cursor-pointer transition-colors ${active
                          ? "bg-primary text-on-primary"
                          : "bg-surface-container hover:bg-surface-container-low text-on-surface"
                          }`}
                      >
                        <Icon className="w-4 h-4 mb-1" />
                        <span className="text-[14px] font-semibold">{g.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Domicile Confirmation Card */}
              <div className="p-3 rounded-lg bg-surface-container-low flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-surface-container-low flex items-center justify-center text-primary shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[14px] text-on-surface-variant">Domicile Status (Step 1 Se)</p>
                    <p className="text-[14px] font-semibold text-on-surface truncate">
                      {locations.length > 0 ? locations.join(", ") : "All Pakistan"}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-[14px] font-semibold text-primary hover:underline cursor-pointer px-2 py-1 shrink-0"
                >
                  Badlein
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <form id="modal-otp-form" onSubmit={handleSendOtp} className="space-y-4">
              {verified ? (
                <div className="space-y-4">
                  {/* Celebration Header */}
                  <div className="text-center">
                    <div className="w-14 h-14 rounded-full bg-secondary-fixed flex items-center justify-center mx-auto mb-3">
                      <CheckCircle2 className="w-8 h-8 text-primary" />
                    </div>
                    <h3 className="text-[20px] font-bold text-on-surface tracking-tight">
                      Aap ka alert lag gaya!
                    </h3>
                    <p className="text-[14px] text-on-surface-variant mt-1 leading-relaxed">
                      Aap ke email <strong className="text-on-surface">{email}</strong> par tasdeeqi email bhej di gayi hai.
                    </p>
                    <div className="mt-3 inline-flex flex-wrap items-center justify-center gap-2 px-3 py-1 rounded-full bg-surface-container text-on-surface-variant text-[14px] font-semibold">
                      {[
                        locations.length > 0 ? locations.join(", ") : "All Pakistan",
                        EDUCATION_BOXES.find((x) => x.value === education)?.label,
                        age ? `${age} Saal` : null,
                      ]
                        .filter(Boolean)
                        .map((part, i) => (
                          <span key={i} className="flex items-center gap-2">
                            {i > 0 && <span>•</span>}
                            <span>{part}</span>
                          </span>
                        ))}
                    </div>
                  </div>

                  {/* Browser Push Opt-in Card */}
                  <div className="bg-surface-container-low rounded-lg p-4 text-left space-y-3">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-primary-fixed flex items-center justify-center shrink-0">
                        <BellRing className="w-4 h-4 text-primary" />
                      </div>
                      <div>
                        <h4 className="text-[14px] font-bold text-on-surface">
                          Browser notifications on karein
                        </h4>
                        <p className="text-[14px] text-on-surface-variant mt-1 leading-snug">
                          Job aate hi seedha phone aur computer par notification milegi.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={requestBrowserPush}
                      disabled={pushStatus === "granted"}
                      className={`w-full h-10 rounded-lg text-[14px] font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                        pushStatus === "granted"
                          ? "bg-primary text-on-primary"
                          : "bg-primary hover:bg-ink text-on-primary"
                      }`}
                    >
                      <BellRing className="w-4 h-4" />
                      <span>
                        {pushStatus === "granted"
                          ? "Push Notifications Enabled"
                          : pushStatus === "denied"
                            ? "Browser Settings se Allow Karein"
                            : "Browser Notifications On Karein"}
                      </span>
                    </button>
                  </div>

                  {/* 3 Instant Matched Listings Preview */}
                  {matches.length > 0 && (
                    <div className="space-y-2 text-left">
                      <div className="flex items-center justify-between">
                        <h4 className="text-[14px] font-bold text-on-surface">
                          Aap ko aisi jobs milengi:
                        </h4>
                        <span className="tabular-nums text-[14px] text-primary font-semibold">
                          {matches.length} Active Matches
                        </span>
                      </div>
                      <div className="space-y-2">
                        {matches.map((m) => (
                          <Link
                            key={m.id}
                            href={listingHref(m)}
                            onClick={handleClose}
                            className="block p-3 rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[14px] text-on-surface-variant truncate">
                                {m.org?.short_name || m.organization || m.source.toUpperCase()}
                              </span>
                              {m.days_left !== null && !m.is_expired && (
                                <span
                                  className={`px-2 py-1 rounded-full border text-[14px] font-semibold shrink-0 ${
                                    m.days_left <= 3
                                      ? "bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]"
                                      : "bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]"
                                  }`}
                                >
                                  {m.days_left} din baqi
                                </span>
                              )}
                            </div>
                            <p className="text-[14px] font-semibold text-on-surface truncate mt-1">
                              {m.title}
                            </p>
                            <div className="flex items-center justify-between text-[14px] tabular-nums text-on-surface-variant mt-1">
                              <span>Last: {formatShortDate(m.last_date) ?? "Open"}</span>
                              <span className="text-primary">{m.cities[0] || "Pakistan"}</span>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Quick Links */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <Link
                      href="/jobs"
                      onClick={handleClose}
                      className="py-3 px-3 rounded-lg bg-surface-container-low hover:bg-surface-container-low text-on-surface text-[14px] font-bold text-center transition-colors"
                    >
                      Jobs Dekhein →
                    </Link>
                    <Link
                      href="/alerts"
                      onClick={handleClose}
                      className="py-3 px-3 rounded-lg bg-primary hover:bg-ink text-on-primary text-[14px] font-bold text-center transition-colors"
                    >
                      Saved Alerts →
                    </Link>
                  </div>
                </div>
              ) : !sent ? (
                <>
                  <div className="space-y-2">
                    <label
                      htmlFor="modal-email-input"
                      className="text-[14px] font-bold text-on-surface block"
                    >
                      Alert kahan bhejein? (Email OTP)
                    </label>
                    <p className="text-[14px] text-on-surface-variant">
                      Sirf email chahiye. Koi password, phone ya CNIC number nahi.
                    </p>
                    <div className="relative pt-1">
                      <Mail className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="modal-email-input"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@example.com"
                        className="w-full h-11 pl-9 pr-3 rounded-lg bg-surface-container-low text-on-surface text-[14px] placeholder:text-on-surface-variant focus:outline-none focus:ring-2 focus:ring-primary-container/30"
                      />
                    </div>
                    {error && <p className="text-[14px] font-semibold text-error">{error}</p>}
                  </div>
                </>
              ) : (
                <>
                  {/* Email Confirmation Pill */}
                  <div className="flex items-center justify-between bg-surface-container-low px-3 py-2 rounded-lg">
                    <div className="flex items-center gap-2 min-w-0">
                      <Mail className="w-4 h-4 text-primary shrink-0" />
                      <span className="text-[14px] text-on-surface truncate">
                        <span className="text-on-surface-variant">Email: </span>
                        <strong className="text-primary">{email}</strong>
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSent(false);
                        setError(null);
                      }}
                      className="text-[14px] font-semibold text-primary-container hover:underline shrink-0 cursor-pointer ml-2"
                    >
                      Badlein
                    </button>
                  </div>

                  {/* 6-Box OTP */}
                  <div className="space-y-2">
                    <label className="text-[14px] font-bold text-on-surface flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-primary" />
                      <span>Aap ke email par 6-digit code bheja gaya hai</span>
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
                          className="w-full h-12 text-center tabular-nums text-[20px] font-bold text-primary bg-surface-container-low rounded-lg border border-outline-variant focus:outline-none focus:ring-2 focus:ring-primary-container"
                        />
                      ))}
                    </div>
                    {error && <p className="text-[14px] font-semibold text-error">{error}</p>}

                    <div className="flex items-center justify-between text-[14px] pt-1">
                      <span className="text-on-surface-variant flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-on-surface-variant" />
                        <span>Code nahi mila?</span>
                      </span>
                      <div className="flex items-center gap-2">
                        {cooldown > 0 && (
                          <span className="tabular-nums text-on-surface-variant">
                            0:{cooldown < 10 ? `0${cooldown}` : cooldown}
                          </span>
                        )}
                        <button
                          type="button"
                          disabled={cooldown > 0 || isPending}
                          onClick={sendCodeRequest}
                          className="font-semibold text-primary-container hover:underline cursor-pointer disabled:opacity-50"
                        >
                          Resend
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* 5-Point Promise Box */}
              <div className="bg-surface-container-low rounded-lg p-3 space-y-2">
                <div className="text-[14px] font-bold uppercase tracking-wider text-on-surface">
                  DeadlineBell Alert Mein Kya Milta Hai
                </div>
                <ul className="space-y-1 text-[14px] text-on-surface-variant leading-snug">
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span>Nayi job ka alert. Sirf aap ke shehar aur taleem ki</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span>Last date se pehle reminder</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span>Aap ki pasand ke mutabiq posts</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span>Roll number slip, test date aur result updates</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span>Har job ka official link</span>
                  </li>
                </ul>
              </div>

              {/* Web Push Optional Toggle */}
              {!verified && (
                <label className="flex items-start gap-3 p-3 rounded-lg bg-surface-container-low cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={webPushEnabled}
                    onChange={(e) => setWebPushEnabled(e.target.checked)}
                    className="mt-1 w-4 h-4 rounded accent-primary-container cursor-pointer"
                  />
                  <div>
                    <span className="text-[14px] font-semibold text-on-surface flex items-center gap-2">
                      <BellRing className="w-3.5 h-3.5 text-primary" />
                      Browser Push Notification bhi enable karein (Optional)
                    </span>
                    <p className="text-[14px] text-on-surface-variant mt-1">
                      Sirf aakhri tareekh aur roll slip alerts.
                    </p>
                  </div>
                </label>
              )}
            </form>
          )}
        </div>

        {/* Footer Action Strip */}
        <div className="px-5 py-4 bg-surface-container-lowest shrink-0 space-y-3 border-t border-surface-container">
          <div className="flex items-center justify-center gap-2 text-[14px] font-semibold text-primary bg-surface-container px-3 py-2 rounded-full">
            <ShieldCheck className="w-4 h-4" />
            <span>Muft · No spam · Last-date reminder</span>
          </div>

          <div className="flex items-center gap-2">
            {step === 1 ? (
              <button
                type="button"
                onClick={handleClose}
                className="flex-1 h-11 px-4 rounded-lg bg-surface-container text-on-surface text-[14px] font-semibold hover:bg-surface-container-low transition-colors cursor-pointer"
              >
                Cancel
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
                className="flex-1 h-11 px-4 rounded-lg bg-surface-container text-on-surface text-[14px] font-semibold hover:bg-surface-container-low transition-colors cursor-pointer inline-flex items-center justify-center gap-1"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Pechay</span>
              </button>
            )}

            {step < 3 ? (
              <button
                type="button"
                onClick={() => setStep((s) => (s === 1 ? 2 : 3))}
                className="flex-[2] h-11 px-4 rounded-lg bg-primary text-on-primary text-[14px] font-bold hover:bg-ink transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Aage Chalein (Step {step + 1}/3)</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : verified ? (
              <button
                type="button"
                onClick={handleClose}
                className="flex-[2] h-11 px-4 rounded-lg bg-primary text-on-primary text-[14px] font-bold hover:bg-ink transition-colors cursor-pointer"
              >
                Done
              </button>
            ) : (
              <button
                type="submit"
                form="modal-otp-form"
                disabled={isPending}
                className="flex-[2] h-11 px-4 rounded-lg bg-primary text-on-primary text-[14px] font-bold hover:bg-ink transition-colors cursor-pointer disabled:opacity-60"
              >
                {isPending
                  ? "Process ho raha hai..."
                  : sent
                    ? "Confirm & Alert Lagayein"
                    : "Verification Code Bhejein"}
              </button>
            )}
          </div>

          {step === 2 && (
            <button
              type="button"
              onClick={() => setStep(3)}
              className="w-full text-center text-[14px] font-semibold text-on-surface-variant hover:text-on-surface cursor-pointer"
            >
              Skip karein <span className="font-normal">(Sab jobs dikhayein)</span>
            </button>
          )}

          <p className="text-center text-[14px] text-on-surface-variant leading-tight">
            Aap kisi bhi waqt 1-click unsubscribe kar sakte hain.
          </p>
        </div>
      </div>
    </div>
  );
}

export function ToastHost() {
  const toasts = useUIStore((s) => s.toasts);
  const dismiss = useUIStore((s) => s.dismissToast);
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-20 md:bottom-6 right-4 z-50 flex flex-col gap-2 max-w-sm">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="bg-on-surface text-surface rounded-lg px-4 py-3 shadow-lg flex items-start gap-3"
        >
          <CheckCircle2 className="w-5 h-5 text-tertiary-fixed-dim flex-shrink-0 mt-1" />
          <div className="flex-1 min-w-0">
            <p className="text-[14px] font-semibold">{t.title}</p>
            {t.description && (
              <p className="text-[14px] text-surface/80 mt-1">{t.description}</p>
            )}
          </div>
          <button
            aria-label="Close"
            className="text-surface/60 hover:text-surface cursor-pointer"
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
