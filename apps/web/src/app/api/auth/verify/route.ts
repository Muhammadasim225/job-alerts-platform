import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const API_BASE =
  process.env.API_INTERNAL_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://127.0.0.1:8000";

export const SESSION_COOKIE = "lastbell_session";

const verifySchema = z.object({
  email: z.string().trim().email(),
  code: z.string().regex(/^\d{6}$/, "6-digit code darj karein"),
  preferences: z
    .object({
      kinds: z.array(z.string()).default(["job"]),
      provinces: z.array(z.string()).default([]),
      fields: z.array(z.string()).default([]),
      bps_min: z.number().int().min(1).max(22).nullable().default(null),
      bps_max: z.number().int().min(1).max(22).nullable().default(null),
      age: z.number().int().min(14).max(80).nullable().default(null),
      max_experience_years: z.number().int().min(0).max(50).nullable().default(null),
      program_levels: z.array(z.string()).default([]),
      keywords: z.array(z.string()).default([]),
    })
    .optional(),
});

export async function POST(req: NextRequest) {
  const json = await req.json().catch(() => null);
  const parsed = verifySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { detail: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 422 }
    );
  }

  try {
    const res = await fetch(`${API_BASE}/v1/auth/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: parsed.data.email, code: parsed.data.code }),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      return NextResponse.json(body, { status: res.status });
    }

    const token = body.token as string;
    if (parsed.data.preferences && token) {
      await fetch(`${API_BASE}/v1/me/preferences`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(parsed.data.preferences),
      }).catch(() => null);
    }

    const response = NextResponse.json({ user: body.user, expires_at: body.expires_at });
    response.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 60,
    });
    return response;
  } catch {
    return NextResponse.json({ detail: "Backend API se rabta nahi ho saka" }, { status: 503 });
  }
}
