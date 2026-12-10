import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import {
  BellRing,
  CheckCircle2,
  Home,
  Mail,
  Plus,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import { SESSION_COOKIE } from "@/app/api/auth/verify/route";
import type { ListingSummary } from "@/lib/api/types";
import { AlertInboxFeed } from "@/components/alerts/AlertInboxFeed";
import { LogoutButton } from "@/components/alerts/LogoutButton";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://lastbell.pk";

export const metadata: Metadata = {
  title: "Your Alerts & Saved Jobs",
  description: "Your DeadlineBell alerts and saved jobs in one place.",
  alternates: { canonical: `${SITE_URL}/alerts` },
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

export default async function AlertsInboxPage() {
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
        <h1 className="text-[24px] md:text-[30px] font-bold text-on-surface">
          Apne Free Job Alerts Dekhein
        </h1>
        <p className="text-[14px] text-on-surface-variant leading-relaxed">
          Apna email verify kar ke matching public sector jobs, saved reminders aur inbox alerts ek jagah dekhein. Koi password ya CNIC nahi chahiye.
        </p>
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <Link
            href="/alerts/new"
            className="h-12 px-6 bg-primary hover:bg-ink text-on-primary text-[14px] font-semibold rounded-lg inline-flex items-center justify-center gap-2 transition-colors"
          >
            <Plus className="w-5 h-5" />
            <span>Free Alert Setup</span>
          </Link>
          <Link
            href="/signin"
            className="h-12 px-5 bg-surface-container-low hover:bg-surface-container text-primary text-[14px] font-semibold rounded-lg inline-flex items-center justify-center transition-colors"
          >
            Sign In (Email OTP)
          </Link>
        </div>
      </div>
    );
  }

  const [inbox, matches, saved] = await Promise.all([
    authedGet<{
      items: {
        id: number;
        alert_type: string;
        created_at: string;
        read: boolean;
        listing: ListingSummary;
        matched_posts: string[];
      }[];
      unread: number;
    }>("/v1/me/alerts", token, { items: [], unread: 0 }),
    authedGet<{ listing: ListingSummary; matched_posts: string[] }[]>(
      "/v1/me/matches?limit=12",
      token,
      []
    ),
    authedGet<{ items: { listing: ListingSummary; remind: boolean; created_at: string }[] }>(
      "/v1/me/saved",
      token,
      { items: [] }
    ),
  ]);

  return (
    <div className="w-full flex flex-col">
      {/* Top Utility Context Bar */}
      <div className="w-full bg-surface-container-lowest border-b border-outline-variant">
        <div className="max-w-[1140px] mx-auto px-4 md:px-8 py-3 flex flex-wrap items-center justify-between gap-2 text-[14px]">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 font-semibold text-on-surface-variant"
          >
            <Link href="/" className="hover:text-primary flex items-center gap-1">
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </Link>
            <span className="text-on-surface-variant">/</span>
            <span>Candidate Account</span>
            <span className="text-on-surface-variant">/</span>
            <span className="text-primary font-bold">Aap ke Alerts</span>
          </nav>
        </div>
      </div>

      {/* Primary Page Header */}
      <header className="w-full bg-surface-container-lowest border-b border-outline-variant">
        <div className="max-w-[1140px] mx-auto px-4 md:px-8 py-5 md:py-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-[24px] md:text-[30px] font-bold text-on-surface tracking-tight">
                Aap ke Alerts
              </h1>
              {inbox.unread > 0 && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-tertiary-fixed text-on-tertiary-fixed text-[14px] font-bold">
                  <BellRing className="w-3.5 h-3.5 text-tertiary" />
                  <span>{inbox.unread} Naye</span>
                </span>
              )}
            </div>
            <p className="text-[14px] md:text-[14px] text-on-surface-variant mt-1">
              Account: <strong className="text-on-surface">{me.email}</strong>. Matching notifications aur deadline reminders.
            </p>
          </div>

          <div className="flex items-center flex-wrap gap-2 shrink-0">
            <Link
              href="/alerts/new"
              className="inline-flex items-center justify-center gap-2 px-4 h-11 rounded-lg bg-surface-container-low hover:bg-surface-container text-primary text-[14px] font-semibold transition-colors"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Alert badlein</span>
            </Link>
            <LogoutButton />
          </div>
        </div>
      </header>

      {/* Main 12-Column Desktop Dashboard Grid */}
      <div className="max-w-[1140px] w-full mx-auto px-4 md:px-8 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Feed (8 cols) */}
        <section className="lg:col-span-8 min-w-0">
          <AlertInboxFeed
            inbox={inbox.items}
            saved={saved.items}
            matches={matches}
          />
        </section>

        {/* Right Sticky Sidebar (4 cols) */}
        <aside className="lg:col-span-4 flex flex-col gap-5 lg:sticky lg:top-20">
          {/* Card 1: Active Alert Profile */}
          <div className="bg-surface-container-lowest rounded-lg p-5 border border-outline-variant space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-outline-variant">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-primary" />
                <h2 className="text-[20px] font-bold text-on-surface">Aap Ka Alert Profile</h2>
              </div>
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  me.alerts_enabled ? "bg-primary" : "bg-outline-variant"
                }`}
                title={me.alerts_enabled ? "Alerts Active" : "Paused"}
              />
            </div>

            <div>
              <span className="text-[14px] font-bold uppercase tracking-wider text-on-surface-variant block">
                Registered Account
              </span>
              <div className="tabular-nums text-[14px] font-semibold text-on-surface truncate mt-1">
                {me.email}
              </div>
            </div>

            <div className="pt-2 border-t border-outline-variant space-y-2 text-[14px]">
              <div className="flex items-center justify-between">
                <span className="text-on-surface-variant flex items-center gap-2">
                  <Mail className="w-4 h-4 text-primary" />
                  <span>Email Alerts:</span>
                </span>
                <span className="font-semibold text-[#065F46] bg-[#ECFDF5] border border-[#A7F3D0] px-2 py-1 rounded text-[14px]">
                  {me.alerts_enabled ? "Active" : "Paused"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-on-surface-variant flex items-center gap-2">
                  <BellRing className="w-4 h-4 text-primary" />
                  <span>Open Matches:</span>
                </span>
                <span className="tabular-nums font-bold text-primary">{matches.length}</span>
              </div>
            </div>

            <Link
              href="/alerts/new"
              className="block w-full text-center py-3 px-3 rounded-lg bg-surface-container hover:bg-surface-container-low text-primary text-[14px] font-semibold transition-colors"
            >
              Preferences Badlein →
            </Link>
          </div>

          {/* Card 2: Civic Trust Guarantee */}
          <div className="bg-surface-container-lowest rounded-lg p-5 border border-outline-variant space-y-3">
            <div className="flex items-center gap-2 pb-2 border-b border-outline-variant">
              <ShieldCheck className="w-4 h-4 text-primary" />
              <h3 className="text-[18px] font-bold text-on-surface uppercase tracking-wider">
                Civic Trust Guarantee
              </h3>
            </div>
            <ul className="space-y-2 text-[14px] text-on-surface-variant">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-1" />
                <span>
                  <strong className="text-on-surface">Muft:</strong> Kisi bhi alert ya link ka koi charge nahi.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-1" />
                <span>
                  <strong className="text-on-surface">Koi CNIC ya Password nahi:</strong> Sirf email se verified access.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-1" />
                <span>
                  <strong className="text-on-surface">Official links:</strong> Har listing ke sath official source link.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-1" />
                <span>
                  <strong className="text-on-surface">1-Click Unsubscribe:</strong> Jab chahein band karein.
                </span>
              </li>
            </ul>
            <div className="p-3 rounded-lg bg-surface-container text-[14px] font-semibold text-on-surface-variant text-center">
              PPSC • FPSC • NTS • PTS • ETEA • SPSC • KPPSC
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
