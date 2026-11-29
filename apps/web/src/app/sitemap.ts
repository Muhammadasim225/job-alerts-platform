import type { MetadataRoute } from "next";
import { getSitemap } from "@/lib/api/client";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://lastbell.pk";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [listings, hubs, orgs] = await Promise.all([
    getSitemap("listings"),
    getSitemap("hubs"),
    getSitemap("orgs"),
  ]);

  return [
    { url: SITE_URL, changeFrequency: "daily", priority: 1 },
    ...listings.items.map((item) => ({
      url: `${SITE_URL}/jobs/${item.slug}`,
      lastModified: item.updated_at ? new Date(item.updated_at) : undefined,
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
    ...hubs.items.map((item) => ({
      url: `${SITE_URL}/jobs/${item.slug}`,
      lastModified: item.updated_at ? new Date(item.updated_at) : undefined,
      changeFrequency: "daily" as const,
      priority: 0.7,
    })),
    ...orgs.items.map((item) => ({
      url: `${SITE_URL}/org/${item.slug}`,
      lastModified: item.updated_at ? new Date(item.updated_at) : undefined,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
  ];
}
