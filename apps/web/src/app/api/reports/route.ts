import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const API_BASE =
  process.env.API_INTERNAL_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://127.0.0.1:8000";

const reportSchema = z.union([
  z.object({
    ref: z.string().trim().min(2, "Vacancy ID ya URL darj karein"),
    details: z.string().trim().min(8, "Tafseel kam az kam 8 huroof ki likhein"),
  }),
  // Direct form from a listing page (ReportErrorModal via BFF, audit F4).
  z.object({
    listing_id: z.number().int().positive(),
    reason: z.enum(["wrong_deadline", "wrong_posts", "broken_link", "duplicate", "other"]),
    details: z.string().trim().max(1000).optional(),
    email: z.string().trim().email().optional(),
  }),
]);

function slugFromRef(ref: string): string | null {
  const trimmed = ref.trim();
  // Full listing URL, e.g. https://lastbell.pk/jobs/assistant-director-fpsc
  const urlMatch = trimmed.match(/\/jobs\/([A-Za-z0-9][A-Za-z0-9\-_]*)\/?(?:[?#].*)?$/);
  if (urlMatch?.[1]) return urlMatch[1];
  // Bare slug (no spaces, no slashes)
  if (/^[A-Za-z0-9][A-Za-z0-9\-_]*$/.test(trimmed) && trimmed.includes("-")) {
    return trimmed;
  }
  return null;
}

export async function POST(req: NextRequest) {
  const json = await req.json().catch(() => null);
  const parsed = reportSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { detail: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 422 }
    );
  }

  if ("listing_id" in parsed.data) {
    try {
      const res = await fetch(`${API_BASE}/v1/reports`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const body = await res.json().catch(() => ({}));
      return NextResponse.json(body, { status: res.status });
    } catch {
      return NextResponse.json({ detail: "Backend API se rabta nahi ho saka" }, { status: 503 });
    }
  }

  const { ref, details } = parsed.data;
  let listingId: number | null = null;

  if (/^\d+$/.test(ref.trim())) {
    listingId = Number.parseInt(ref.trim(), 10);
  } else {
    const slug = slugFromRef(ref);
    if (!slug) {
      return NextResponse.json(
        {
          detail:
            "Is reference se listing nahi mili. Listing ka number ya poora link (lastbell.pk/jobs/...) darj karein.",
        },
        { status: 422 }
      );
    }
    try {
      const lookup = await fetch(
        `${API_BASE}/v1/listings/by-slug/${encodeURIComponent(slug)}`,
        { headers: { Accept: "application/json" }, cache: "no-store" }
      );
      if (!lookup.ok) {
        return NextResponse.json(
          {
            detail:
              "Is reference se listing nahi mili. Listing ka number ya poora link (lastbell.pk/jobs/...) darj karein.",
          },
          { status: 422 }
        );
      }
      const listing = (await lookup.json()) as { id?: number };
      if (typeof listing.id !== "number") {
        return NextResponse.json(
          { detail: "Listing mil gayi lekin report nahi bheji ja saki." },
          { status: 502 }
        );
      }
      listingId = listing.id;
    } catch {
      return NextResponse.json(
        { detail: "Backend API se rabta nahi ho saka" },
        { status: 503 }
      );
    }
  }

  try {
    const res = await fetch(`${API_BASE}/v1/reports`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ listing_id: listingId, reason: "other", details }),
    });
    const body = await res.json().catch(() => ({}));
    return NextResponse.json(body, { status: res.status });
  } catch {
    return NextResponse.json({ detail: "Backend API se rabta nahi ho saka" }, { status: 503 });
  }
}
