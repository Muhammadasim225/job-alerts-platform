"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlarmClock,
  ArrowRight,
  BellRing,
  Bookmark,
  Check,
  CheckCircle2,
  ExternalLink,
  MapPin,
  X,
} from "lucide-react";
import type { ListingSummary } from "@/lib/api/types";
import { formatShortDate, listingHref } from "@/lib/domain/dates";
import { ListingCard } from "@/components/listing/ListingCard";

export interface InboxAlertItem {
  id: number;
  alert_type: string;
  created_at: string;
  read: boolean;
  listing: ListingSummary;
  matched_posts: string[];
}

export interface SavedItem {
  listing: ListingSummary;
  remind: boolean;
  created_at: string;
}

export interface MatchItem {
  listing: ListingSummary;
  matched_posts: string[];
}

type TabKey = "unread" | "all" | "saved" | "matches";

export function AlertInboxFeed({
  inbox,
  saved,
  matches,
}: {
  inbox: InboxAlertItem[];
  saved: SavedItem[];
  matches: MatchItem[];
}) {
  const [tab, setTab] = useState<TabKey>(inbox.length > 0 ? "all" : "matches");
  const [readIds, setReadIds] = useState<number[]>(() =>
    inbox.filter((i) => i.read).map((i) => i.id)
  );
  const [dismissedIds, setDismissedIds] = useState<number[]>([]);
  const [actionError, setActionError] = useState<string | null>(null);
  const [marking, setMarking] = useState(false);

  const visibleInbox = inbox.filter((i) => !dismissedIds.includes(i.id));
  const unreadItems = visibleInbox.filter((i) => !readIds.includes(i.id));
  const displayInbox = tab === "unread" ? unreadItems : visibleInbox;

  async function postRead(ids: number[], all: boolean): Promise<boolean> {
    setActionError(null);
    setMarking(true);
    try {
      const res = await fetch("/api/me/alerts/read", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids, all }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { detail?: string } | null;
        setActionError(data?.detail || "Parha hua nishan lagane mein masla aaya.");
        return false;
      }
      return true;
    } catch {
      setActionError("Network error. Dobara koshish karein.");
      return false;
    } finally {
      setMarking(false);
    }
  }

  async function markAllRead() {
    const ok = await postRead([], true);
    if (ok) setReadIds(inbox.map((i) => i.id));
  }

  async function dismissItem(id: number) {
    // No separate dismiss endpoint exists: dismissing marks the alert read
    // on the server, then hides it from this inbox view.
    const ok = await postRead([id], false);
    if (!ok) return;
    setReadIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setDismissedIds((prev) => [...prev, id]);
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Tab Navigation & Mark All Read */}
      <div className="bg-surface-container-lowest rounded-lg p-2 border border-outline-variant flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar" role="tablist">
          <button
            type="button"
            onClick={() => setTab("unread")}
            className={`px-4 py-2 rounded-full sm:rounded-lg text-[14px] font-semibold flex items-center gap-2 cursor-pointer transition-colors shrink-0 ${
              tab === "unread"
                ? "bg-primary text-on-primary"
                : "text-on-surface-variant hover:text-on-surface hover:bg-surface-container"
            }`}
          >
            <span>Naye</span>
            <span className="inline-flex items-center justify-center h-5 px-2 rounded-full bg-primary-fixed text-primary text-[14px] font-bold">
              {unreadItems.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setTab("all")}
            className={`px-4 py-2 rounded-lg text-[14px] font-semibold flex items-center gap-2 cursor-pointer transition-colors shrink-0 ${
              tab === "all"
                ? "bg-primary text-on-primary"
                : "text-on-surface-variant hover:text-on-surface hover:bg-surface-container"
            }`}
          >
            <span>Sab Alerts</span>
            <span className="tabular-nums text-[14px] opacity-80">{visibleInbox.length}</span>
          </button>

          <button
            type="button"
            onClick={() => setTab("saved")}
            className={`px-4 py-2 rounded-lg text-[14px] font-semibold flex items-center gap-2 cursor-pointer transition-colors shrink-0 ${
              tab === "saved"
                ? "bg-primary text-on-primary"
                : "text-on-surface-variant hover:text-on-surface hover:bg-surface-container"
            }`}
          >
            <span>Saved / Reminders</span>
            <span className="tabular-nums text-[14px] opacity-80">{saved.length}</span>
          </button>

          <button
            type="button"
            onClick={() => setTab("matches")}
            className={`px-4 py-2 rounded-lg text-[14px] font-semibold flex items-center gap-2 cursor-pointer transition-colors shrink-0 ${
              tab === "matches"
                ? "bg-primary text-on-primary"
                : "text-on-surface-variant hover:text-on-surface hover:bg-surface-container"
            }`}
          >
            <span>Open Matches</span>
            <span className="tabular-nums text-[14px] opacity-80">{matches.length}</span>
          </button>
        </div>

        {unreadItems.length > 0 && (
          <button
            type="button"
            onClick={markAllRead}
            disabled={marking}
            className="inline-flex items-center justify-center gap-2 px-3 h-11 rounded-lg bg-surface-container hover:bg-surface-container-low text-on-surface text-[14px] font-semibold cursor-pointer shrink-0 transition-colors disabled:opacity-60"
          >
            <Check className="w-4 h-4 text-primary" />
            <span>Sab parh liye</span>
          </button>
        )}
      </div>

      {actionError && (
        <p className="text-[14px] font-medium text-error" role="alert">
          {actionError}
        </p>
      )}

      {/* Inbox List Tab */}
      {(tab === "unread" || tab === "all") && (
        <div className="flex flex-col gap-3">
          {displayInbox.length > 0 ? (
            displayInbox.map((a) => {
              const isRead = readIds.includes(a.id);
              const isDeadline = a.alert_type.includes("deadline") || a.alert_type.includes("remind");

              return (
                <article
                  key={a.id}
                  className={`group rounded-lg p-4 md:p-5 transition-colors relative overflow-hidden border border-outline-variant ${
                    isRead ? "bg-surface-container-low/70 opacity-90" : "bg-surface-container-lowest"
                  }`}
                >
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2">
                        {!isRead && (
                          <span className="w-2.5 h-2.5 rounded-full bg-primary shrink-0" />
                        )}
                        <span
                          className={`px-3 py-1 rounded-full text-[14px] font-semibold inline-flex items-center gap-1 ${
                            isDeadline
                              ? "bg-soon-bg text-soon-text"
                              : "bg-open-bg text-open-text"
                          }`}
                        >
                          {isDeadline ? (
                            <AlarmClock className="w-3.5 h-3.5" />
                          ) : (
                            <BellRing className="w-3.5 h-3.5" />
                          )}
                          <span>{a.alert_type.replace(/_/g, " ")}</span>
                        </span>
                      </div>

                      {a.listing.days_left !== null && !a.listing.is_expired && (
                        <span
                          className={`px-3 py-1 rounded-full text-[14px] font-bold ${
                            a.listing.days_left <= 3
                              ? "bg-urgent-bg text-urgent-text"
                              : a.listing.days_left <= 7
                                ? "bg-soon-bg text-soon-text"
                                : "bg-closed-bg text-closed-text"
                          }`}
                        >
                          {a.listing.days_left === 0
                            ? "Aaj aakhri din"
                            : `${a.listing.days_left} din baqi`}
                        </span>
                      )}
                    </div>

                    <Link
                      href={listingHref(a.listing)}
                      className="text-[16px] md:text-[18px] font-bold text-on-surface group-hover:text-primary transition-colors"
                    >
                      {a.listing.title}
                    </Link>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[14px] text-on-surface-variant">
                      <span className="tabular-nums font-bold text-urgent-text">
                        Last Date: {formatShortDate(a.listing.last_date) ?? "Open"}
                      </span>
                      <span aria-hidden="true" className="text-on-surface-variant self-center leading-none select-none">•</span>
                      <span>{a.listing.source.toUpperCase()}</span>
                      {a.listing.cities[0] && (
                        <>
                          <span aria-hidden="true" className="text-on-surface-variant self-center leading-none select-none">•</span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-on-surface-variant" />
                            {a.listing.cities[0]}
                          </span>
                        </>
                      )}
                      {a.matched_posts.length > 0 && (
                        <>
                          <span aria-hidden="true" className="text-on-surface-variant self-center leading-none select-none">•</span>
                          <span className="truncate">{a.matched_posts.join(", ")}</span>
                        </>
                      )}
                    </div>

                    <div className="pt-3 mt-1 border-t border-outline-variant flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Link
                          href={listingHref(a.listing)}
                          className="inline-flex items-center gap-2 px-4 h-11 rounded-lg bg-primary hover:bg-ink text-on-primary text-[14px] font-semibold transition-colors"
                        >
                          <span>Details &amp; Apply</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                        {a.listing.apply_url && (
                          <a
                            href={a.listing.apply_url}
                            rel="noopener"
                            target="_blank"
                            className="inline-flex items-center gap-1 px-3 h-11 rounded-lg bg-surface-container hover:bg-surface-container-low text-on-surface text-[14px] font-semibold transition-colors"
                          >
                            <span>Portal</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => dismissItem(a.id)}
                        disabled={marking}
                        className="text-[14px] text-on-surface-variant hover:text-on-surface inline-flex items-center gap-1 px-3 h-11 rounded hover:bg-surface-container cursor-pointer transition-colors disabled:opacity-60"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Dismiss</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })
          ) : (
            <div className="p-6 bg-surface-container-lowest rounded-lg border border-outline-variant text-[14px] text-on-surface-variant">
              Abhi aap ke inbox mein koi unread alert nahi hai. Nayi matching job aate hi yahan aur email par notification aayegi.
            </div>
          )}
        </div>
      )}

      {/* Saved Listings Tab */}
      {tab === "saved" && (
        <div>
          {saved.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 border-t border-outline-variant">
              {saved.map((s) => (
                <ListingCard key={s.listing.id} item={s.listing} />
              ))}
            </div>
          ) : (
            <div className="p-6 bg-surface-container-lowest rounded-lg border border-outline-variant flex items-center gap-3 text-[14px] text-on-surface-variant">
              <Bookmark className="w-5 h-5 text-secondary shrink-0" />
              <span>Aap ne abhi koi job save nahi ki. Kisi bhi listing par Reminder lagayein.</span>
            </div>
          )}
        </div>
      )}

      {/* Open Matches Tab */}
      {tab === "matches" && (
        <div>
          {matches.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 border-t border-outline-variant">
              {matches.map((m) => (
                <ListingCard key={m.listing.id} item={m.listing} />
              ))}
            </div>
          ) : (
            <div className="p-6 bg-surface-container-lowest rounded-lg border border-outline-variant flex items-center gap-3 text-[14px] text-on-surface-variant">
              <CheckCircle2 className="w-5 h-5 text-primary shrink-0" />
              <span>Is waqt aap ki preferences ke mutabiq koi open match nahi hai.</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
