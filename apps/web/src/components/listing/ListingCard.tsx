import Link from "next/link";
import { AlarmClock, Check, Clock, Zap } from "lucide-react";
import type { ListingSummary } from "@/lib/api/types";
import {
  daysLeftPkt,
  formatBpsRange,
  formatFullDate,
  isTodayPkt,
  listingHref,
} from "@/lib/domain/dates";

/**
 * Listing row (de-slop pass 2, 12 Dec 2026).
 * Category research (GMC / PakJobs / UrduPoint): the native unit is a dense
 * spec row separated by hairlines, not a bordered card. Flat on the canvas,
 * deadline stated once and bold, chip only for exception states (urgent /
 * closing / fresh / closed — "Open" is implied), whole row is the tap target.
 */
export function ListingCard({
  item,
  variant = "default",
  activeCity,
  headingLevel = 3,
}: {
  item: ListingSummary;
  variant?: "fresh" | "default";
  activeCity?: string;
  /** 2 on list pages with no section heading above the rows (no H1->H3 skip). */
  headingLevel?: 2 | 3;
}) {
  const TitleTag = headingLevel === 2 ? "h2" : "h3";
  const orgLabel = item.org?.short_name || item.org?.name || item.organization || item.source.toUpperCase();
  const fullDate = formatFullDate(item.last_date);
  const bps = formatBpsRange(item.bps_min, item.bps_max);
  const orderedCities = activeCity
    ? [
        ...item.cities.filter((c) => c.toLowerCase() === activeCity.toLowerCase()),
        ...item.cities.filter((c) => c.toLowerCase() !== activeCity.toLowerCase()),
      ]
    : item.cities;
  const location =
    orderedCities.length > 0
      ? orderedCities.slice(0, 2).join(", ") +
        (orderedCities.length > 2 ? ` +${orderedCities.length - 2}` : "")
      : item.provinces[0] || "All Pakistan";
  const isFresh = variant === "fresh" && isTodayPkt(item.first_seen_at);
  const daysLeft = daysLeftPkt(item.last_date, item.days_left);
  const isClosed = item.status === "closed" || item.is_expired || (daysLeft !== null && daysLeft < 0);
  const isUrgent = !isClosed && daysLeft !== null && daysLeft <= 3;

  let badgeClass: string | null = null;
  let badgeText: string | null = null;
  let BadgeIcon = Check;

  if (isClosed) {
    badgeClass = "bg-closed-bg text-closed-text";
    badgeText = "Closed";
  } else if (isUrgent) {
    badgeClass = "bg-urgent-bg text-urgent-text";
    badgeText = daysLeft === 0 ? "Aaj aakhri din" : `${daysLeft} din baqi`;
    BadgeIcon = AlarmClock;
  } else if (daysLeft !== null && daysLeft <= 7) {
    badgeClass = "bg-soon-bg text-soon-text";
    badgeText = `${daysLeft} din baqi`;
    BadgeIcon = Clock;
  } else if (isFresh) {
    badgeClass = "bg-fresh-bg text-fresh-text";
    badgeText = "Aaj aayi";
    BadgeIcon = Zap;
  }

  const metaRest = [bps, location].filter(Boolean).join(" · ");

  return (
    <article className="relative h-full py-4 border-b border-outline-variant flex flex-col gap-1">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[14px] text-on-surface-variant font-medium truncate">
          {orgLabel}
        </span>
        {badgeText && (
          <span
            className={`px-2.5 py-0.5 rounded-full text-[14px] font-semibold flex items-center gap-1 flex-shrink-0 tabular-nums ${badgeClass}`}
          >
            <BadgeIcon className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{badgeText}</span>
          </span>
        )}
      </div>

      <TitleTag className={`text-[18px] leading-snug font-semibold ${isClosed ? "text-on-surface-variant" : "text-on-surface"}`}>
        <Link
          className="hover:text-primary transition-colors after:absolute after:inset-0 after:content-['']"
          href={listingHref(item)}
          prefetch={false}
        >
          {item.title}
          {item.total_seats ? `: ${item.total_seats.toLocaleString()} Posts` : ""}
        </Link>
      </TitleTag>

      <p className="mt-auto pt-1 text-[14px] text-on-surface-variant tabular-nums">
        <span className={isUrgent ? "font-bold text-urgent-text" : "font-semibold text-on-surface"}>
          {fullDate ? `Last date ${fullDate}` : "Last date advert par hai"}
        </span>
        {metaRest ? ` · ${metaRest}` : ""}
      </p>
    </article>
  );
}
