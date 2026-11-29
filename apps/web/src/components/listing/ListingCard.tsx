import Link from "next/link";
import { AlarmClock, ArrowUpRight, Calendar, Check, Clock, Zap } from "lucide-react";
import type { ListingSummary } from "@/lib/api/types";
import {
  formatBpsRange,
  formatFullDate,
  formatShortDate,
  isTodayPkt,
  listingHref,
} from "@/lib/domain/dates";

export function ListingCard({
  item,
  variant = "default",
}: {
  item: ListingSummary;
  variant?: "urgent" | "fresh" | "default";
}) {
  const orgLabel = item.org?.short_name || item.org?.name || item.organization || item.source.toUpperCase();
  const shortDate = formatShortDate(item.last_date);
  const fullDate = formatFullDate(item.last_date);
  const bps = formatBpsRange(item.bps_min, item.bps_max);
  const location = item.cities[0] || item.provinces[0] || "All Pakistan";
  const isFresh = variant === "fresh" && isTodayPkt(item.first_seen_at);

  let badgeClass = "bg-surface-container-highest text-primary";
  let badgeText = "Open";
  let BadgeIcon = Check;

  if (item.days_left !== null && item.days_left <= 3) {
    badgeClass = "bg-error-container text-on-error-container";
    badgeText = item.days_left === 0 ? "Aaj aakhri din" : `${item.days_left} din baqi`;
    BadgeIcon = AlarmClock;
  } else if (item.days_left !== null && item.days_left <= 7) {
    badgeClass = "bg-tertiary-fixed text-on-tertiary-fixed-variant";
    badgeText = `${item.days_left} din baqi`;
    BadgeIcon = Clock;
  } else if (isFresh) {
    badgeClass = "bg-secondary-container text-on-secondary-container font-semibold";
    badgeText = "Aaj aayi";
    BadgeIcon = Zap;
  }

  const metaParts = [
    shortDate ? `Last date ${shortDate}` : null,
    bps,
    item.source.toUpperCase(),
    location,
  ].filter(Boolean);

  return (
    <article className="p-3 bg-surface-container-lowest rounded-xl shadow-sm flex flex-col gap-1.5 transition-shadow hover:shadow-md">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[12px] text-on-surface-variant font-medium truncate">
          {orgLabel}
        </span>
        <span
          className={`px-2.5 py-0.5 rounded-full text-[12px] font-semibold flex items-center gap-1 flex-shrink-0 ${badgeClass}`}
        >
          <BadgeIcon className="w-3.5 h-3.5" />
          <span>{badgeText}</span>
        </span>
      </div>

      <h3 className="text-[17px] leading-snug font-semibold text-on-surface">
        <Link className="hover:text-primary transition-colors" href={listingHref(item)}>
          {item.title}
          {item.total_seats ? `: ${item.total_seats.toLocaleString()} Posts` : ""}
        </Link>
      </h3>

      <p className="text-[14px] text-on-surface-variant">{metaParts.join(" · ")}</p>

      <div className="flex items-center justify-between mt-1 bg-surface-container-low/60 p-2 rounded-lg">
        <div className="flex items-center gap-1.5 text-outline">
          <Calendar className="w-4 h-4" />
          <span className="text-[14px] font-semibold text-on-surface">
            {fullDate ?? "Date on advert"}
          </span>
        </div>
        <Link
          className="text-[14px] text-primary font-semibold flex items-center gap-1 hover:underline"
          href={listingHref(item)}
        >
          <span>Details &amp; Apply</span>
          <ArrowUpRight className="w-4 h-4" />
        </Link>
      </div>
    </article>
  );
}
