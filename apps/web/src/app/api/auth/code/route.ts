import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const API_BASE =
  process.env.API_INTERNAL_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://127.0.0.1:8000";

const schema = z.object({
  email: z.string().trim().email(),
});

export async function POST(req: NextRequest) {
  const json = await req.json().catch(() => null);
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ detail: "Sahi email address likhein" }, { status: 422 });
  }

  try {
    const res = await fetch(`${API_BASE}/v1/auth/code`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: parsed.data.email }),
    });
    const body = await res.json().catch(() => ({}));
    return NextResponse.json(body, { status: res.status });
  } catch {
    return NextResponse.json({ detail: "Backend API se rabta nahi ho saka" }, { status: 503 });
  }
}
