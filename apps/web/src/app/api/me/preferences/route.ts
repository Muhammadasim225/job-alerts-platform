import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import { SESSION_COOKIE } from "@/app/api/auth/verify/route";

const API_BASE =
  process.env.API_INTERNAL_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://127.0.0.1:8000";

// Mirrors backend PreferenceIn (apps/api/app/schemas_internal.py). Empty
// list / null = any. fields/provinces are strict backend enums, so only
// those literal values may be sent.
const preferencesSchema = z.object({
  kinds: z.array(z.enum(["job", "admission", "test"])).min(1).default(["job"]),
  fields: z
    .array(
      z.enum([
        "it",
        "engineering",
        "health",
        "education",
        "legal",
        "finance",
        "security",
        "clerical",
        "support",
        "admin",
      ])
    )
    .default([]),
  provinces: z
    .array(
      z.enum([
        "Punjab",
        "Sindh",
        "Khyber Pakhtunkhwa",
        "Balochistan",
        "Islamabad",
        "Gilgit-Baltistan",
        "Azad Kashmir",
      ])
    )
    .default([]),
  program_levels: z.array(z.string()).default([]),
  keywords: z.array(z.string()).max(10).default([]),
  bps_min: z.number().int().min(1).max(22).nullable().default(null),
  bps_max: z.number().int().min(1).max(22).nullable().default(null),
  age: z.number().int().min(14).max(70).nullable().default(null),
  max_experience_years: z.number().int().min(0).max(40).nullable().default(null),
});

export async function PUT(req: NextRequest) {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) {
    return NextResponse.json({ detail: "Sign-in zaroori hai" }, { status: 401 });
  }

  const json = await req.json().catch(() => null);
  const parsed = preferencesSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { detail: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 422 }
    );
  }

  try {
    const res = await fetch(`${API_BASE}/v1/me/preferences`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(parsed.data),
    });
    const body = await res.json().catch(() => ({}));
    return NextResponse.json(body, { status: res.status });
  } catch {
    return NextResponse.json({ detail: "Backend API se rabta nahi ho saka" }, { status: 503 });
  }
}
