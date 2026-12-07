import Link from "next/link";
import { AlarmClock, ArrowUpRight, Calendar, Check, Clock, Zap } from "lucide-react";
import type { ListingSummary } from "@/lib/api/types";
import {
  daysLeftPkt,
  formatBpsRange,
  formatFullDate,
  formatShortDate,
  isTodayPkt,
  listingHref,
} from "@/lib/domain/dates";

export function ListingCard({
  item,
  variant = "default",
  activeCity,
}: {
  item: ListingSummary;
  variant?: "urgent" | "fresh" | "default";
  activeCity?: string;
}) {
  const orgLabel = item.org?.short_name || item.org?.name || item.organization || item.source.toUpperCase();
  const shortDate = formatShortDate(item.last_date);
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

  let badgeClass = "bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]";
  let badgeText = "Open";
  let BadgeIcon = Check;
  let cardTone = "bg-[#FFFFFF] border-[#E2E8F0] hover:border-[#0F5C85]/50";

  if (item.status === "closed" || item.is_expired || (daysLeft !== null && daysLeft < 0)) {
    badgeClass = "bg-[#F1F5F9] text-[#475569] border border-[#E2E8F0]";
    badgeText = "Closed";
    cardTone = "bg-[#FFFFFF] border-[#E2E8F0] opacity-90";
  } else if (daysLeft !== null && daysLeft <= 3) {
    badgeClass = "bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA]";
    badgeText = daysLeft === 0 ? "Aaj aakhri din" : `${daysLeft} din baqi`;
    BadgeIcon = AlarmClock;
    cardTone = "bg-[#FEF2F2]/30 border-[#FECACA] hover:border-[#DC2626]/60";
  } else if (daysLeft !== null && daysLeft <= 7) {
    badgeClass = "bg-[#FFFBEB] text-[#92400E] border border-[#FDE68A]";
    badgeText = `${daysLeft} din baqi`;
    BadgeIcon = Clock;
  } else if (isFresh) {
    badgeClass = "bg-[#EFF6FF] text-[#0F5C85] border border-[#BFDBFE]";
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
    <article
      className={`p-4 rounded-lg border flex flex-col gap-2 transition-colors ${cardTone}`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[14px] text-[#475569] font-medium truncate">
          {orgLabel}
        </span>
        <span
          className={`px-2.5 py-0.5 rounded-full text-[14px] font-semibold flex items-center gap-1 flex-shrink-0 tabular-nums ${badgeClass}`}
        >
          <BadgeIcon className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{badgeText}</span>
        </span>
      </div>

      <h3 className="text-[18px] leading-snug font-semibold text-[#0F172A]">
        <Link className="hover:text-[#0F5C85] transition-colors" href={listingHref(item)}>
          {item.title}
          {item.total_seats ? `: ${item.total_seats.toLocaleString()} Posts` : ""}
        </Link>
      </h3>

      <p className="text-[14px] text-[#475569] tabular-nums">{metaParts.join(" · ")}</p>

      <div className="flex items-center justify-between pt-2.5 mt-auto border-t border-[#E2E8F0]">
        <div className="flex items-center gap-1.5 text-[#475569]">
          <Calendar className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
          <span className="text-[14px] font-semibold text-[#0F172A] tabular-nums">
            {fullDate ?? "Date on advert"}
          </span>
        </div>
        <Link
          className="min-h-[44px] inline-flex items-center gap-1 text-[14px] text-[#0F5C85] font-semibold hover:text-[#0B3F5C] hover:underline"
          href={listingHref(item)}
        >
          <span>Details &amp; Apply</span>
          <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
