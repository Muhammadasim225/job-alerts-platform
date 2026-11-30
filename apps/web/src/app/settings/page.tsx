import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { BellRing, Home, Plus } from "lucide-react";
import { SESSION_COOKIE } from "@/app/api/auth/verify/route";
import type { ListingSummary } from "@/lib/api/types";
import { SettingsWorkspace } from "@/components/settings/SettingsWorkspace";

export const metadata: Metadata = {
  title: "Settings & Alert Preferences",
  robots: { index: false, follow: false },
};

const API_BASE =
  process.env.API_INTERNAL_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://127.0.0.1:8000";

async function authedGet<T>(path: string, token: string, fallback: T): Promise<T> {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      cache: "no-store",
    });
    if (!res.ok) return fallback;
    return (await res.json()) as T;
  } catch {
    return fallback;
  }
}

export default async function SettingsPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;

  const me = token
    ? await authedGet<{ id: number; email: string; alerts_enabled: boolean } | null>(
        "/v1/me",
        token,
        null
      )
    : null;

  if (!me || !token) {
    return (
      <div className="w-full max-w-md mx-auto px-4 py-14 flex flex-col items-center text-center gap-4">
        <div className="w-14 h-14 rounded-full bg-tertiary-fixed flex items-center justify-center">
          <BellRing className="w-7 h-7 text-tertiary" />
        </div>
        <h1 className="text-[22px] font-bold text-on-surface">
          Settings &amp; Alert Preferences
        </h1>
        <p className="text-[14px] text-on-surface-variant leading-relaxed">
          Apni alert preferences edit karne ke liye pehle apna email OTP se verify karein. Koi password ya CNIC nahi chahiye.
        </p>
        <div className="flex flex-col sm:flex-row items-center gap-2.5">
          <Link
            href="/signin?next=/settings"
            className="h-12 px-6 bg-primary-container hover:bg-primary text-on-primary text-[14px] font-semibold rounded-lg inline-flex items-center justify-center gap-2 shadow-md transition-colors"
          >
            <Plus className="w-5 h-5" />
            <span>Sign In (Email OTP)</span>
          </Link>
          <Link
            href="/alerts/new"
            className="h-12 px-5 bg-surface-container-low hover:bg-surface-container text-primary text-[14px] font-semibold rounded-lg inline-flex items-center justify-center transition-colors"
          >
            New Alert Setup
          </Link>
        </div>
      </div>
    );
  }

  const saved = await authedGet<{
    items: { listing: ListingSummary; remind: boolean; created_at: string }[];
  }>("/v1/me/saved", token, { items: [] });

  return (
    <div className="w-full flex flex-col">
      <div className="w-full bg-surface-container-lowest border-b border-outline-variant/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center gap-1.5 text-[12px] font-semibold text-on-surface-variant">
          <Link href="/" className="hover:text-primary flex items-center gap-1">
            <Home className="w-3.5 h-3.5" />
            <span>Home</span>
          </Link>
          <span className="text-outline-variant">›</span>
          <Link href="/alerts" className="hover:text-primary">
            Candidate Account
          </Link>
          <span className="text-outline-variant">›</span>
          <span className="text-on-surface font-bold">Settings &amp; Preferences</span>
        </div>
      </div>

      <SettingsWorkspace
        email={me.email}
        alertsEnabled={me.alerts_enabled}
        savedItems={saved.items}
      />
    </div>
  );
}
