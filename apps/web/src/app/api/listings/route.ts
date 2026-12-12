import { NextRequest, NextResponse } from "next/server";

const API_BASE =
  process.env.API_INTERNAL_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://127.0.0.1:8000";

// BFF proxy for client-side listing previews (alert modal matches).
// Client components must never call the API directly with a localhost
// fallback (audit F4). Only allowlisted, bounded params pass through.
export async function GET(req: NextRequest) {
  const limitRaw = Number.parseInt(req.nextUrl.searchParams.get("limit") ?? "3", 10);
  const limit = Number.isFinite(limitRaw) ? Math.min(Math.max(limitRaw, 1), 10) : 3;
  const sort = req.nextUrl.searchParams.get("sort");
  const qs = new URLSearchParams({ limit: String(limit) });
  if (sort === "closing_soon" || sort === "newest" || sort === "closing_last") {
    qs.set("sort", sort);
  }
  try {
    const res = await fetch(`${API_BASE}/v1/listings?${qs.toString()}`, {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
    const body = await res.json().catch(() => ({}));
    return NextResponse.json(body, { status: res.status });
  } catch {
    return NextResponse.json({ detail: "Backend API se rabta nahi ho saka" }, { status: 503 });
  }
}
