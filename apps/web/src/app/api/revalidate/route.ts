import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const bodySchema = z.object({
  event_id: z.number().optional(),
  tags: z.array(z.string().min(1)).min(1),
});

export async function POST(req: NextRequest) {
  const secret = process.env.WEB_REVALIDATE_SECRET;
  const sent = req.headers.get("x-revalidate-secret");
  if (!secret || sent !== secret) {
    return NextResponse.json({ detail: "Unauthorized" }, { status: 401 });
  }

  const json = await req.json().catch(() => null);
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ detail: "Invalid payload" }, { status: 400 });
  }

  for (const tag of new Set(parsed.data.tags)) {
    revalidateTag(tag, "max");
  }
  return NextResponse.json({ revalidated: parsed.data.tags.length });
}
