import type { ListingSummary } from "@/lib/api/types";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function formatShortDate(iso: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso.slice(0, 10) + "T00:00:00Z");
  if (Number.isNaN(d.getTime())) return null;
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
}

export function formatFullDate(iso: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso.slice(0, 10) + "T00:00:00Z");
  if (Number.isNaN(d.getTime())) return null;
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${day} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

export function formatBpsRange(min: number | null, max: number | null): string | null {
  if (min === null && max === null) return null;
  if (min !== null && max !== null && min !== max) return `BPS ${min}–${max}`;
  return `BPS ${min ?? max}`;
}

export function listingHref(item: ListingSummary): string {
  const slug = item.slug || String(item.id);
  return `/jobs/${slug}`;
}

export function todayPktIso(): string {
  return new Date(Date.now() + 5 * 3600 * 1000).toISOString().slice(0, 10);
}

export function daysLeftPkt(lastDate: string | null, fallback: number | null = null): number | null {
  if (!lastDate) return fallback;
  const target = new Date(lastDate.slice(0, 10) + "T00:00:00Z").getTime();
  const today = new Date(todayPktIso() + "T00:00:00Z").getTime();
  if (Number.isNaN(target) || Number.isNaN(today)) return fallback;
  return Math.round((target - today) / 86_400_000);
}

export function isTodayPkt(isoTimestamp: string | null): boolean {
  if (!isoTimestamp) return false;
  const pktNow = new Date(Date.now() + 5 * 3600 * 1000).toISOString().slice(0, 10);
  const pktItem = new Date(new Date(isoTimestamp).getTime() + 5 * 3600 * 1000).toISOString().slice(0, 10);
  return pktNow === pktItem;
}
