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
  unread,
  saved,
  matches,
}: {
  inbox: InboxAlertItem[];
  unread: number;
  saved: SavedItem[];
  matches: MatchItem[];
}) {
  const [tab, setTab] = useState<TabKey>(inbox.length > 0 ? "all" : "matches");
  const [readIds, setReadIds] = useState<number[]>(() =>
    inbox.filter((i) => i.read).map((i) => i.id)
  );
  const [dismissedIds, setDismissedIds] = useState<number[]>([]);

  const visibleInbox = inbox.filter((i) => !dismissedIds.includes(i.id));
  const unreadItems = visibleInbox.filter((i) => !readIds.includes(i.id));
  const displayInbox = tab === "unread" ? unreadItems : visibleInbox;

  function markAllRead() {
    setReadIds(inbox.map((i) => i.id));
  }

  function dismissItem(id: number) {
    setDismissedIds((prev) => [...prev, id]);
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Tab Navigation & Mark All Read */}
      <div className="bg-surface-container-lowest rounded-xl p-2 shadow-sm border border-outline-variant/20 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar" role="tablist">
          <button
            type="button"
            onClick={() => setTab("unread")}
            className={`px-3.5 py-2 rounded-full sm:rounded-lg text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer transition-colors shrink-0 ${
              tab === "unread"
                ? "bg-primary-container text-on-primary shadow-xs"
                : "text-on-surface-variant hover:text-on-surface hover:bg-surface-container"
            }`}
          >
            <span>Naye</span>
            <span className="inline-flex items-center justify-center h-5 px-1.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed text-[11px] font-bold">
              {unreadItems.length || unread}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setTab("all")}
            className={`px-3.5 py-2 rounded-lg text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer transition-colors shrink-0 ${
              tab === "all"
                ? "bg-primary-container text-on-primary shadow-xs"
                : "text-on-surface-variant hover:text-on-surface hover:bg-surface-container"
            }`}
          >
            <span>Sab Alerts</span>
            <span className="font-mono text-[11px] opacity-80">{visibleInbox.length}</span>
          </button>

          <button
            type="button"
            onClick={() => setTab("saved")}
            className={`px-3.5 py-2 rounded-lg text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer transition-colors shrink-0 ${
              tab === "saved"
                ? "bg-primary-container text-on-primary shadow-xs"
                : "text-on-surface-variant hover:text-on-surface hover:bg-surface-container"
            }`}
          >
            <span>Saved / Reminders</span>
            <span className="font-mono text-[11px] opacity-80">{saved.length}</span>
          </button>

          <button
            type="button"
            onClick={() => setTab("matches")}
            className={`px-3.5 py-2 rounded-lg text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer transition-colors shrink-0 ${
              tab === "matches"
                ? "bg-primary-container text-on-primary shadow-xs"
                : "text-on-surface-variant hover:text-on-surface hover:bg-surface-container"
            }`}
          >
            <span>Open Matches</span>
            <span className="font-mono text-[11px] opacity-80">{matches.length}</span>
          </button>
        </div>

        {unreadItems.length > 0 && (
          <button
            type="button"
            onClick={markAllRead}
            className="inline-flex items-center justify-center gap-1.5 px-3 h-9 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface text-[12px] font-semibold cursor-pointer shrink-0 transition-colors"
          >
            <Check className="w-4 h-4 text-primary" />
            <span>Sab parh liye</span>
          </button>
        )}
      </div>

      {/* Inbox List Tab */}
      {(tab === "unread" || tab === "all") && (
        <div className="flex flex-col gap-3">
          {displayInbox.length > 0 ? (
            displayInbox.map((a) => {
              const isRead = readIds.includes(a.id);
              const isDeadline = a.alert_type.includes("deadline") || a.alert_type.includes("remind");
              const stripColor = isRead
                ? "bg-outline-variant"
                : isDeadline
                  ? "bg-error"
                  : "bg-emerald-600";

              return (
                <article
                  key={a.id}
                  className={`group rounded-xl p-4 md:p-5 shadow-sm hover:shadow-md transition-all relative overflow-hidden border border-outline-variant/20 ${
                    isRead ? "bg-surface-container-low/70 opacity-90" : "bg-surface-container-lowest"
                  }`}
                >
                  <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${stripColor}`} />
                  <div className="pl-2 flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2">
                        {!isRead && (
                          <span className="w-2.5 h-2.5 rounded-full bg-primary-container shrink-0" />
                        )}
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 ${
                            isDeadline
                              ? "bg-tertiary-fixed text-on-tertiary-fixed"
                              : "bg-[#DCFCE7] text-[#166534]"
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
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            a.listing.days_left <= 3
                              ? "bg-error-container text-on-error-container"
                              : "bg-surface-container text-on-surface-variant"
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
                      className="text-[16px] md:text-[17px] font-bold text-on-surface group-hover:text-primary transition-colors"
                    >
                      {a.listing.title}
                    </Link>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-on-surface-variant">
                      <span className="font-mono font-bold text-error">
                        Last Date: {formatShortDate(a.listing.last_date) ?? "Open"}
                      </span>
                      <span>•</span>
                      <span>{a.listing.source.toUpperCase()}</span>
                      {a.listing.cities[0] && (
                        <>
                          <span>•</span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-outline" />
                            {a.listing.cities[0]}
                          </span>
                        </>
                      )}
                      {a.matched_posts.length > 0 && (
                        <>
                          <span>•</span>
                          <span className="truncate">{a.matched_posts.join(", ")}</span>
                        </>
                      )}
                    </div>

                    <div className="pt-2.5 mt-1 border-t border-outline-variant/20 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Link
                          href={listingHref(a.listing)}
                          className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-lg bg-primary-container hover:bg-primary text-on-primary text-[12px] font-semibold transition-colors"
                        >
                          <span>Details &amp; Apply</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                        {a.listing.apply_url && (
                          <a
                            href={a.listing.apply_url}
                            rel="noopener"
                            target="_blank"
                            className="inline-flex items-center gap-1 px-3 h-9 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface text-[12px] font-semibold transition-colors"
                          >
                            <span>Portal</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => dismissItem(a.id)}
                        className="text-[12px] text-outline hover:text-on-surface inline-flex items-center gap-1 px-2 py-1 rounded hover:bg-surface-container cursor-pointer transition-colors"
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
            <div className="p-6 bg-surface-container-lowest rounded-xl border border-outline-variant/20 text-[14px] text-on-surface-variant">
              Abhi aap ke inbox mein koi unread alert nahi hai. Nayi matching job aate hi yahan aur email par notification aayegi.
            </div>
          )}
        </div>
      )}

      {/* Saved Listings Tab */}
      {tab === "saved" && (
        <div>
          {saved.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {saved.map((s) => (
                <ListingCard key={s.listing.id} item={s.listing} />
              ))}
            </div>
          ) : (
            <div className="p-6 bg-surface-container-lowest rounded-xl border border-outline-variant/20 flex items-center gap-3 text-[14px] text-on-surface-variant">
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {matches.map((m) => (
                <ListingCard key={m.listing.id} item={m.listing} />
              ))}
            </div>
          ) : (
            <div className="p-6 bg-surface-container-lowest rounded-xl border border-outline-variant/20 flex items-center gap-3 text-[14px] text-on-surface-variant">
              <CheckCircle2 className="w-5 h-5 text-primary shrink-0" />
              <span>Is waqt aap ki preferences ke mutabiq koi open match nahi hai.</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
