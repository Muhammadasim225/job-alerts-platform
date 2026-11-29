import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { Bell, BellRing, Bookmark, CheckCircle2, Plus } from "lucide-react";
import { SESSION_COOKIE } from "@/app/api/auth/verify/route";
import type { ListingSummary } from "@/lib/api/types";
import { formatShortDate, listingHref } from "@/lib/domain/dates";
import { ListingCard } from "@/components/listing/ListingCard";
import { LogoutButton } from "@/components/alerts/LogoutButton";

export const metadata: Metadata = {
  title: "My Alerts & Saved Jobs",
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
      <div className="w-full max-w-md mx-auto px-4 py-12 flex flex-col items-center text-center gap-4">
        <div className="w-14 h-14 rounded-full bg-tertiary-fixed flex items-center justify-center">
          <BellRing className="w-7 h-7 text-tertiary" />
        </div>
        <h1 className="text-[22px] font-bold text-on-surface">
          Apne Free Job Alerts Dekhein
        </h1>
        <p className="text-[14px] text-on-surface-variant leading-relaxed">
          Apna email verify kar ke matching sarkari jobs, saved reminders aur inbox alerts ek jagah dekhein. Koi password ya CNIC nahi chahiye.
        </p>
        <Link
          href="/alerts/new"
          className="h-12 px-6 bg-primary hover:bg-primary-container text-on-primary text-[14px] font-semibold rounded-lg inline-flex items-center justify-center gap-2 shadow-md"
        >
          <Plus className="w-5 h-5" />
          <span>Free Alert Setup / Sign In</span>
        </Link>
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
    <div className="w-full max-w-5xl mx-auto px-4 md:px-8 py-6 flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] md:text-[28px] font-bold text-on-surface">My Alerts</h1>
          <p className="text-[13px] text-on-surface-variant">
            Signed in as <strong className="text-on-surface">{me.email}</strong>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/alerts/new"
            className="h-9 px-3 rounded-lg bg-primary text-on-primary text-[12px] font-semibold inline-flex items-center gap-1"
          >
            <Bell className="w-3.5 h-3.5" />
            <span>Edit Preferences</span>
          </Link>
          <LogoutButton />
        </div>
      </div>

      {/* Inbox Alerts */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[18px] font-semibold text-on-surface flex items-center gap-1.5">
            <BellRing className="w-5 h-5 text-primary" />
            <span>Alert Inbox ({inbox.unread} unread)</span>
          </h2>
        </div>

        {inbox.items.length > 0 ? (
          <div className="flex flex-col gap-2">
            {inbox.items.map((a) => (
              <Link
                key={a.id}
                href={listingHref(a.listing)}
                className={`p-3.5 rounded-xl shadow-sm flex items-center justify-between gap-3 ${
                  a.read ? "bg-surface-container-lowest" : "bg-surface-container-low"
                }`}
              >
                <div className="min-w-0">
                  <span className="text-[11px] font-semibold uppercase text-primary">
                    {a.alert_type.replace("_", " ")}
                  </span>
                  <h3 className="text-[15px] font-semibold text-on-surface truncate">
                    {a.listing.title}
                  </h3>
                  {a.matched_posts.length > 0 && (
                    <p className="text-[12px] text-on-surface-variant truncate">
                      {a.matched_posts.join(", ")}
                    </p>
                  )}
                </div>
                <span className="font-mono text-[12px] text-on-surface-variant flex-shrink-0">
                  {formatShortDate(a.listing.last_date) ?? "Open"}
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="p-4 bg-surface-container-lowest rounded-xl text-[14px] text-on-surface-variant">
            Abhi aap ke inbox mein koi alert nahi hai. Nayi matching job aate hi yahan aur email par notification aayegi.
          </div>
        )}
      </section>

      {/* Saved Listings */}
      {saved.items.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-[18px] font-semibold text-on-surface flex items-center gap-1.5">
            <Bookmark className="w-5 h-5 text-secondary" />
            <span>Saved Listings ({saved.items.length})</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {saved.items.map((s) => (
              <ListingCard key={s.listing.id} item={s.listing} />
            ))}
          </div>
        </section>
      )}

      {/* Matching Jobs Right Now */}
      <section className="flex flex-col gap-3">
        <h2 className="text-[18px] font-semibold text-on-surface flex items-center gap-1.5">
          <CheckCircle2 className="w-5 h-5 text-primary" />
          <span>Aap ke liye Open Matches ({matches.length})</span>
        </h2>
        {matches.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {matches.map((m) => (
              <ListingCard key={m.listing.id} item={m.listing} />
            ))}
          </div>
        ) : (
          <div className="p-4 bg-surface-container-lowest rounded-xl text-[14px] text-on-surface-variant">
            Is waqt aap ki preferences ke mutabiq koi open match nahi hai.
          </div>
        )}
      </section>
    </div>
  );
}
