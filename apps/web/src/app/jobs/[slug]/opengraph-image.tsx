import { ImageResponse } from "next/og";
import { getListingBySlug } from "@/lib/api/client";
import { formatFullDate } from "@/lib/domain/dates";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const listing = await getListingBySlug(slug);
  const title = listing?.title ?? "DeadlineBell Government Jobs Pakistan";
  const org = listing?.org?.name || listing?.organization || "Official Verified Listing";
  const lastDate = listing?.last_date ? formatFullDate(listing.last_date) : null;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#F8FAFC",
          padding: "56px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div
            style={{
              backgroundColor: "#0B3F5C",
              color: "#ffffff",
              padding: "10px 20px",
              borderRadius: "12px",
              fontSize: "28px",
              fontWeight: 700,
            }}
          >
            DeadlineBell
          </div>
          <span style={{ fontSize: "24px", color: "#0F5C85", fontWeight: 600 }}>{org}</span>
        </div>

        <div style={{ fontSize: "52px", fontWeight: 700, color: "#0F172A", lineHeight: 1.2 }}>
          {title}
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: "28px", color: lastDate ? "#991B1B" : "#0B3F5C", fontWeight: 700 }}>
            {lastDate ? `Last Date: ${lastDate}` : "Official Apply Link & Alerts"}
          </span>
          <span style={{ fontSize: "24px", color: "#475569" }}>lastbell.pk</span>
        </div>
      </div>
    ),
    size
  );
}
