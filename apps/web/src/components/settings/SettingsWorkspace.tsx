"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  BellRing,
  Bookmark,
  Building2,
  Check,
  CheckCircle2,
  ExternalLink,
  Inbox,
  Info,
  MapPin,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";
import { pushConfigured, subscribeToPush, type PushResult } from "@/lib/push";
import type { ListingSummary } from "@/lib/api/types";
import { formatShortDate, listingHref } from "@/lib/domain/dates";
import { useUIStore } from "@/lib/store/ui";
import { LogoutButton } from "@/components/alerts/LogoutButton";

// Backend PreferenceOut shape (GET /v1/me returns this as .preference).
export interface PreferenceOut {
  kinds: string[];
  fields: string[];
  provinces: string[];
  program_levels: string[];
  keywords: string[];
  bps_min: number | null;
  bps_max: number | null;
  age: number | null;
  max_experience_years: number | null;
}

// Only provinces persist (backend PreferenceIn). City / education / agency /
// gender / digest controls were removed in pass 3 — they looked saved under
// a success toast but were silently dropped.
const PROVINCES = [
  "Punjab",
  "Sindh",
  "Khyber Pakhtunkhwa",
  "Balochistan",
  "Islamabad",
  "Gilgit-Baltistan",
  "Azad Kashmir",
] as const;

const FIELDS = [
  "IT & Computer",
  "Health & Medical",
  "Education / Teaching",
  "Police & Forces",
  "Engineering",
  "Clerical / Admin",
  "General Administration",
] as const;

// Backend PreferenceIn enums (apps/api/app/schemas_internal.py). Only these
// literal values may be sent to PUT /v1/me/preferences.
const FIELD_VALUE_MAP: Record<string, string> = {
  "IT & Computer": "it",
  "Health & Medical": "health",
  "Education / Teaching": "education",
  "Police & Forces": "security",
  Engineering: "engineering",
  "Clerical / Admin": "clerical",
  "General Administration": "admin",
};

const FIELD_LABEL_MAP: Record<string, string> = Object.fromEntries(
  Object.entries(FIELD_VALUE_MAP).map(([label, value]) => [value, label])
);

function expRangeFromYears(v: number | null | undefined): string {
  if (v === null || v === undefined) return "";
  if (v <= 1) return "0-1";
  if (v <= 3) return "2-3";
  return "5+";
}

function expRangeToYears(v: string): number | null {
  if (v === "0-1") return 1;
  if (v === "2-3") return 3;
  // 40 = backend cap. "5+ saal" must save explicitly, never silently as
  // null ("any") the way it did before pass 3.
  if (v === "5+") return 40;
  return null; // "any" — chosen explicitly
}

export function SettingsWorkspace({
  email,
  alertsEnabled,
  savedItems,
  preference,
}: {
  email: string;
  alertsEnabled: boolean;
  savedItems: { listing: ListingSummary; remind: boolean; created_at: string }[];
  preference: PreferenceOut | null;
}) {
  const pushToast = useUIStore((s) => s.pushToast);

  // Initialised from the real saved preference; empty when the user has
  // never saved one. Nothing here is a hardcoded "default preference".
  const [selectedLocations, setSelectedLocations] = useState<string[]>(
    () => preference?.provinces ?? []
  );
  const [selectedFields, setSelectedFields] = useState<string[]>(() =>
    (preference?.fields ?? [])
      .map((f) => FIELD_LABEL_MAP[f])
      .filter((l): l is string => Boolean(l))
  );
  const [age, setAge] = useState(
    preference?.age !== null && preference?.age !== undefined
      ? String(preference.age)
      : ""
  );
  const [expRange, setExpRange] = useState(() =>
    expRangeFromYears(preference?.max_experience_years)
  );
  const [pushState, setPushState] = useState<PushResult | "idle">("idle");
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isSaving, startSave] = useTransition();

  function toggleList(list: string[], val: string, setter: (next: string[]) => void) {
    setter(list.includes(val) ? list.filter((x) => x !== val) : [...list, val]);
  }

  function handleSave() {
    setSaveError(null);
    startSave(async () => {
      const provinces = selectedLocations;
      const fields = selectedFields
        .map((f) => FIELD_VALUE_MAP[f])
        .filter((v): v is string => Boolean(v));
      const ageNum = age ? Number.parseInt(age, 10) : null;
      try {
        const res = await fetch("/api/me/preferences", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            // Preserve values this screen does not edit, so saving never
            // wipes a BPS range, keywords or program levels set elsewhere.
            kinds: preference?.kinds?.length ? preference.kinds : ["job"],
            provinces,
            fields,
            program_levels: preference?.program_levels ?? [],
            keywords: preference?.keywords ?? [],
            bps_min: preference?.bps_min ?? null,
            bps_max: preference?.bps_max ?? null,
            age: ageNum !== null && !Number.isNaN(ageNum) ? ageNum : null,
            max_experience_years: expRangeToYears(expRange),
          }),
        });
        if (!res.ok) {
          const data = (await res.json().catch(() => null)) as { detail?: string } | null;
          setSaveError(data?.detail || "Preferences save nahi ho sakeen. Dobara try karein.");
          return;
        }
        pushToast(
          "Preferences Save Ho Gayin",
          "Sooba, field, umar aur tajurba update kar diya gaya hai."
        );
      } catch {
        setSaveError("Network error. Dobara koshish karein.");
      }
    });
  }

  async function handleEnablePush() {
    const result = await subscribeToPush();
    setPushState(result);
    if (result === "subscribed") {
      pushToast("Push Notifications On!", "Is browser par notification milegi. Email alerts bhi jaari hain.");
    } else if (result === "not-configured") {
      pushToast("Push Jald Aa Raha Hai", "Abhi tamam alerts aap ke email par milenge.");
    } else if (result === "denied") {
      pushToast("Permission Blocked", "Browser settings se notifications allow karein.");
    } else if (result === "unsupported") {
      pushToast("Push Supported Nahi", "Is browser mein Web Push dastiyab nahi hai. Email alerts jaari hain.");
    } else {
      pushToast("Push On Nahi Ho Saka", "Dobara koshish karein. Email alerts jaari hain.");
    }
  }

  return (
    <div className="max-w-[1140px] mx-auto px-4 md:px-8 py-6 w-full flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-outline-variant">
        <div className="max-w-3xl">
          <h1 className="text-[24px] md:text-[30px] font-bold text-ink tracking-tight">
            Settings &amp; Alert Preferences
          </h1>
          <p className="text-[14px] text-on-surface-variant mt-1 leading-relaxed">
            Apni job alert preferences aur saved reminders manage karein. Koi password ya CNIC nahi.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <Link
            href="/alerts"
            className="inline-flex items-center justify-center h-11 px-4 rounded-lg border border-primary/30 text-primary hover:bg-surface-container-low transition-colors text-[14px] font-semibold gap-2"
          >
            <Inbox className="w-4 h-4" />
            <span>Inbox Dekhein →</span>
          </Link>
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="inline-flex items-center justify-center h-11 px-5 rounded-lg bg-primary text-on-primary text-[14px] font-bold hover:bg-ink transition-colors gap-2 cursor-pointer disabled:opacity-60"
          >
            <Check className="w-4 h-4" />
            <span>{isSaving ? "Saving..." : "Changes Save Karein"}</span>
          </button>
        </div>
      </div>

      {saveError && (
        <p className="text-[14px] font-semibold text-error-text" role="alert">
          {saveError}
        </p>
      )}

      {/* Main Two-Column Desktop Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Column (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-6 min-w-0">
          {/* Card 1: Alert Preferences */}
          <section className="bg-surface-container-lowest rounded-lg p-5 sm:p-6 border border-outline-variant">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-outline-variant">
              <div>
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-lg bg-secondary-container/50 text-primary flex items-center justify-center">
                    <SlidersHorizontal className="w-4 h-4" />
                  </span>
                  <h2 className="text-[18px] md:text-[20px] font-bold text-on-surface">
                    Alert Preferences (Job Criteria)
                  </h2>
                </div>
                <p className="text-[14px] text-on-surface-variant mt-2">
                  Aap ko sirf in filters ke mutabiq nayi jobs aur last-date se pehle reminders milenge.
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-6">
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-[14px] font-bold text-on-surface flex items-center gap-2" id="settings-province-label">
                    <MapPin aria-hidden="true" className="w-4 h-4 text-primary" />
                    <span>Sooba (Province)</span>
                  </span>
                  <span className="text-[14px] text-on-surface-variant">
                    {selectedLocations.length} Selected
                  </span>
                </div>
                <p className="text-[14px] text-on-surface-variant">
                  Khali chhorein to All Pakistan ki jobs milengi.
                </p>
                <div aria-labelledby="settings-province-label" className="flex flex-wrap gap-2" role="group">
                  {PROVINCES.map((loc) => {
                    const active = selectedLocations.includes(loc);
                    return (
                      <button
                        key={loc}
                        aria-pressed={active}
                        type="button"
                        onClick={() => toggleList(selectedLocations, loc, setSelectedLocations)}
                        className={`inline-flex items-center gap-1 px-3 min-h-[44px] rounded-full text-[14px] font-semibold transition-colors cursor-pointer ${
                          active
                            ? "bg-primary text-on-primary hover:bg-ink"
                            : "bg-surface-container-low text-on-surface hover:bg-surface-container"
                        }`}
                      >
                        {active && <Check aria-hidden="true" className="w-3.5 h-3.5" />}
                        <span>{loc}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Field / Department */}
              <div className="flex flex-col gap-3 pt-4 border-t border-outline-variant">
                <span className="text-[14px] font-bold text-on-surface flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-primary" />
                  <span>Field / Department</span>
                </span>
                <div className="flex flex-wrap gap-2">
                  {FIELDS.map((f) => {
                    const active = selectedFields.includes(f);
                    return (
                      <button
                        key={f}
                        aria-pressed={active}
                        type="button"
                        onClick={() => toggleList(selectedFields, f, setSelectedFields)}
                        className={`inline-flex items-center gap-1 px-3 min-h-[44px] rounded-full text-[14px] font-semibold transition-colors cursor-pointer ${
                          active
                            ? "bg-primary text-on-primary"
                            : "bg-surface-container-low text-on-surface hover:bg-surface-container-low"
                        }`}
                      >
                        {active && <Check className="w-3.5 h-3.5" />}
                        <span>{f}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Age & Experience */}
              <div className="flex flex-col gap-4 pt-4 border-t border-outline-variant">
                <div className="grid grid-cols-1 gap-4">
                  <div className="p-4 rounded-lg bg-surface-container-low flex flex-col gap-2">
                    <label
                      htmlFor="settings-age-input"
                      className="text-[14px] font-semibold text-on-surface-variant"
                    >
                      Aap Ki Umar (Age Calculation)
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        id="settings-age-input"
                        type="number"
                        min={18}
                        max={65}
                        value={age}
                        onChange={(e) => setAge(e.target.value)}
                        className="w-20 h-11 px-3 bg-surface-container-lowest rounded-lg tabular-nums text-[14px] font-bold text-on-surface text-center focus:outline-none focus:ring-1 focus:ring-primary"
                      />
                      <span className="text-[14px] text-on-surface">Saal (Years)</span>
                    </div>
                    <div className="flex items-center gap-2 text-secondary text-[14px] font-semibold">
                      <Info className="w-3.5 h-3.5 shrink-0" />
                      <span>Umar official advert ke mutabiq check karein</span>
                    </div>
                  </div>

                </div>

                <div className="flex flex-col gap-2">                </div>

                <div className="flex flex-col gap-2">
                  <span className="text-[14px] font-semibold text-on-surface-variant">
                    Experience Requirement
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { value: "0-1", label: "Fresh / 0-1 Saal" },
                      { value: "2-3", label: "2-3 Saal" },
                      { value: "5+", label: "5+ Saal" },
                      { value: "", label: "Koi Bhi (Any)" },
                    ].map((exp) => (
                      <button
                        key={exp.label}
                        aria-pressed={expRange === exp.value}
                        type="button"
                        onClick={() => setExpRange(exp.value)}
                        className={`px-4 min-h-[44px] rounded-lg text-[14px] font-semibold cursor-pointer transition-colors ${
                          expRange === exp.value
                            ? "bg-primary text-on-primary"
                            : "bg-surface-container-low text-on-surface hover:bg-surface-container-low"
                        }`}
                      >
                        {exp.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="bg-surface-container-lowest rounded-lg p-5 sm:p-6 border border-outline-variant space-y-4">
            <h2 className="text-[18px] md:text-[20px] font-bold text-on-surface">
              Notification Delivery
            </h2>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[16px] font-bold text-on-surface">Email alerts</p>
                <p className="text-[14px] text-on-surface-variant mt-1 leading-relaxed">
                  {alertsEnabled
                    ? "Aap ke email par matching jobs aur last-date reminders bheje jate hain. Band karna ho to kisi bhi email ke aakhir mein unsubscribe link hai."
                    : "Email alerts is waqt band hain."}
                </p>
              </div>
              <span className="px-2 py-1 rounded-full text-[14px] font-bold bg-primary/10 text-primary shrink-0">
                {alertsEnabled ? "Active" : "Band"}
              </span>
            </div>
            <div className="pt-4 border-t border-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <span className="w-10 h-10 rounded-full bg-secondary-container text-primary flex items-center justify-center shrink-0">
                  <BellRing aria-hidden="true" className="w-5 h-5" />
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[16px] font-bold text-on-surface">Browser Web Push</span>
                    <span className="px-2 py-1 rounded-full text-[14px] font-bold bg-surface-container-low text-on-surface-variant">
                      {pushState === "subscribed" ? "Active" : pushConfigured() ? "Off" : "Jald Aa Raha Hai"}
                    </span>
                  </div>
                  <p className="text-[14px] text-on-surface-variant mt-1 leading-relaxed">
                    {pushState === "subscribed"
                      ? "Is browser par push notifications on hain."
                      : pushConfigured()
                        ? "On karein to nayi job par is browser mein notification milegi."
                        : "Push notifications abhi live nahi hain. Tamam alerts email par milenge."}
                  </p>
                </div>
              </div>
              {pushConfigured() && pushState !== "subscribed" && (
                <button
                  type="button"
                  onClick={handleEnablePush}
                  className="h-11 px-4 rounded-lg bg-primary hover:bg-ink text-on-primary text-[14px] font-semibold cursor-pointer shrink-0 transition-colors"
                >
                  Push On Karein
                </button>
              )}
            </div>
          </section>

          {/* Card 3: Saved Jobs & Active Reminders */}
          <section className="bg-surface-container-lowest rounded-lg p-5 sm:p-6 border border-outline-variant">
            <div className="flex items-center justify-between pb-4 border-b border-outline-variant">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-secondary-container/50 text-primary flex items-center justify-center">
                  <Bookmark className="w-4 h-4" />
                </span>
                <h2 className="text-[18px] md:text-[20px] font-bold text-on-surface">
                  Saved Jobs &amp; Active Reminders ({savedItems.length})
                </h2>
              </div>
              <Link href="/alerts" className="text-[14px] font-semibold text-primary hover:underline">
                Inbox Mein Dekhein →
              </Link>
            </div>

            {savedItems.length > 0 ? (
              <div className="divide-y divide-outline-variant mt-2">
                {savedItems.map((s) => (
                  <div
                    key={s.listing.id}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <Link
                        href={listingHref(s.listing)}
                        className="text-[16px] font-bold text-on-surface hover:text-primary transition-colors block truncate"
                      >
                        {s.listing.title}
                      </Link>
                      <div className="text-[14px] text-on-surface-variant mt-1 flex items-center gap-2">
                        <span className="tabular-nums">
                          Last Date: {formatShortDate(s.listing.last_date) ?? "Open"}
                        </span>
                        <span aria-hidden="true" className="text-on-surface-variant self-center leading-none select-none">•</span>
                        <span>{s.listing.source.toUpperCase()}</span>
                      </div>
                    </div>
                    <Link
                      href={listingHref(s.listing)}
                      className="h-11 px-3 rounded-lg bg-surface-container-low hover:bg-surface-container text-primary text-[14px] font-semibold inline-flex items-center gap-1 shrink-0"
                    >
                      <span>View</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <p className="pt-4 text-[14px] text-on-surface-variant">
                Abhi koi saved job nahi hai.{" "}
                <Link href="/jobs" className="text-primary font-semibold hover:underline">
                  Jobs browse karein →
                </Link>
              </p>
            )}
          </section>
        </div>

        {/* Right Sticky Sidebar (4 cols) */}
        <aside className="lg:col-span-4 flex flex-col gap-5 lg:sticky lg:top-20">
          {/* Account Card */}
          <div className="bg-surface-container-lowest rounded-lg p-5 border border-outline-variant space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-outline-variant">
              <span className="text-[14px] font-bold text-on-surface-variant ">
                Candidate Profile
              </span>
              <span className="w-2.5 h-2.5 rounded-full bg-primary" />
            </div>
            <div>
              <span className="text-[14px] text-on-surface-variant block">Registered Email</span>
              <p className="tabular-nums text-[14px] font-semibold text-on-surface truncate mt-1">
                {email}
              </p>
            </div>
            <div className="flex items-center gap-2 text-primary text-[14px] font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              <span>Email Tasdeeq Shuda</span>
            </div>
            <div className="pt-2 flex flex-col gap-2">
              <Link
                href="/alerts/new"
                className="w-full h-11 px-4 rounded-lg bg-surface-container-low hover:bg-surface-container-low text-primary text-[14px] font-semibold transition-colors flex items-center justify-center"
              >
                Alert Wizard Kholein (OTP)
              </Link>
              <LogoutButton />
            </div>
          </div>

          {/* Privacy & Zero-Data Promise */}
          <div className="bg-surface-container-low rounded-lg p-5 border border-outline-variant space-y-3">
            <div className="flex items-center gap-2 text-primary text-[14px] font-bold pb-2 border-b border-outline-variant">
              <ShieldCheck className="w-4 h-4" />
              <span>Civic Transparency &amp; Privacy</span>
            </div>
            <ul className="space-y-2 text-[14px] text-on-surface leading-relaxed">
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <span>
                  <strong>Koi CNIC ya Password nahi:</strong> Sensitive personal data store nahi hota.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <span>
                  <strong>Muft alerts:</strong> Basic alerts muft hain.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <span>
                  <strong>1-Click Unsubscribe:</strong> Har email ke aakhir mein unsubscribe link.
                </span>
              </li>
            </ul>
          </div>

          {/* Danger Zone */}
          <div className="bg-surface-container-lowest rounded-lg p-5 border border-error-container space-y-3">
            <div className="flex items-center gap-2 text-error text-[16px] font-bold">
              <Trash2 className="w-4 h-4" />
              <span>Alerts Mukammal Band Karein</span>
            </div>
            <p className="text-[14px] text-on-surface-variant leading-relaxed">
              Har email ke neeche mojood 1-click unsubscribe link se aap kisi bhi waqt tamam alerts band kar sakte hain.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
