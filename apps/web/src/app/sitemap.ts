import type { MetadataRoute } from "next";
import { getSitemap } from "@/lib/api/client";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://lastbell.pk";

// Static routes that exist as pages but are not in the API sitemap feeds.
// Each entry degrades independently: if the backend is unreachable the
// static entries below still render and the sitemap never 500s.
const STATIC_PAGES: { path: string; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"]; priority: number }[] = [
  { path: "/jobs", changeFrequency: "daily", priority: 0.9 },
  { path: "/admissions", changeFrequency: "daily", priority: 0.8 },
  { path: "/closing-soon", changeFrequency: "daily", priority: 0.8 },
  { path: "/police", changeFrequency: "weekly", priority: 0.8 },
  { path: "/idare", changeFrequency: "weekly", priority: 0.8 },
  { path: "/commissions", changeFrequency: "weekly", priority: 0.8 },
  { path: "/fpsc", changeFrequency: "weekly", priority: 0.8 },
  { path: "/ppsc", changeFrequency: "weekly", priority: 0.8 },
  { path: "/nts", changeFrequency: "weekly", priority: 0.8 },
  { path: "/nts/roll-number-slip", changeFrequency: "weekly", priority: 0.7 },
  { path: "/nts/result", changeFrequency: "weekly", priority: 0.7 },
  { path: "/fpsc/result", changeFrequency: "weekly", priority: 0.7 },
  { path: "/ppsc/result", changeFrequency: "weekly", priority: 0.7 },
  { path: "/spsc/result", changeFrequency: "weekly", priority: 0.7 },
  { path: "/kppsc/result", changeFrequency: "weekly", priority: 0.7 },
  { path: "/bpsc/result", changeFrequency: "weekly", priority: 0.7 },
  { path: "/ajkpsc/result", changeFrequency: "weekly", priority: 0.7 },
  { path: "/about", changeFrequency: "monthly", priority: 0.5 },
  { path: "/how-it-works", changeFrequency: "monthly", priority: 0.5 },
  { path: "/privacy", changeFrequency: "monthly", priority: 0.4 },
  { path: "/terms", changeFrequency: "monthly", priority: 0.4 },
  { path: "/report-error", changeFrequency: "monthly", priority: 0.4 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // One try/catch per source so a single failing API feed cannot take
  // the whole sitemap down (getSitemap already falls back to empty items
  // on fetch failure; this guards the Promise.all itself too).
  const [listings, hubs, orgs] = await Promise.all([
    getSitemap("listings").catch(() => ({ items: [] })),
    getSitemap("hubs").catch(() => ({ items: [] })),
    getSitemap("orgs").catch(() => ({ items: [] })),
  ]);

  return [
    { url: SITE_URL, changeFrequency: "daily", priority: 1 },
    ...STATIC_PAGES.map((page) => ({
      url: `${SITE_URL}${page.path}`,
      changeFrequency: page.changeFrequency,
      priority: page.priority,
    })),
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
