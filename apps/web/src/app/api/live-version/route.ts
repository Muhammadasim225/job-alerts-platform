import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const API_BASE =
  process.env.API_INTERNAL_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://127.0.0.1:8000";

export async function GET() {
  try {
    const res = await fetch(`${API_BASE.replace(/\/$/, "")}/v1/version`, {
      cache: "no-store",
    });
    if (!res.ok) {
      return NextResponse.json({ version: null }, { status: 200, headers: { "Cache-Control": "no-store" } });
    }
    const data = await res.json();
    return NextResponse.json(data, { status: 200, headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ version: null }, { status: 200, headers: { "Cache-Control": "no-store" } });
  }
}
