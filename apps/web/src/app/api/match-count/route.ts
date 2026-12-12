import { NextRequest, NextResponse } from "next/server";

const API_BASE =
  process.env.API_INTERNAL_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://127.0.0.1:8000";

// BFF proxy for the wizard's live match count. Client components must never
// call the API directly with a localhost fallback (audit F4): in production
// that would send real users' browsers to their own 127.0.0.1.
const ALLOWED = new Set([
  "kind",
  "province",
  "field",
  "age",
  "max_experience_years",
  "bps_min",
  "bps_max",
]);

export async function GET(req: NextRequest) {
  const qs = new URLSearchParams();
  for (const [key, value] of req.nextUrl.searchParams.entries()) {
    if (ALLOWED.has(key)) qs.append(key, value);
  }
  try {
    const res = await fetch(`${API_BASE}/v1/match-count?${qs.toString()}`, {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
    const body = await res.json().catch(() => ({}));
    return NextResponse.json(body, { status: res.status });
  } catch {
    return NextResponse.json({ detail: "Backend API se rabta nahi ho saka" }, { status: 503 });
  }
}
