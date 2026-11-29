import type {
  HubDetail,
  HubSummary,
  ListingDetail,
  ListingSummary,
  Page,
  SitemapOut,
  Stats,
} from "./types";

const API_BASE =
  process.env.API_INTERNAL_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://127.0.0.1:8000";

interface FetchOptions {
  tags?: string[];
  revalidate?: number;
}

async function fetchJson<T>(path: string, fallback: T, opts: FetchOptions = {}): Promise<T> {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      next: {
        revalidate: opts.revalidate ?? 300,
        tags: opts.tags,
      },
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return fallback;
    return (await res.json()) as T;
  } catch {
    return fallback;
  }
}

export async function getStats(): Promise<Stats> {
  return fetchJson<Stats>(
    "/v1/stats",
    {
      open_listings: {},
      open_posts: 0,
      open_seats: 0,
      closing_in_7_days: 0,
      checked_today: 0,
      last_scraped_at: null,
    },
    { tags: ["home", "listings"] }
  );
}

export async function getHubs(): Promise<HubSummary[]> {
  return fetchJson<HubSummary[]>("/v1/hubs", [], { tags: ["home", "listings"] });
}

export async function getListings(params: {
  sort?: "closing_soon" | "newest" | "closing_last";
  limit?: number;
  kind?: string;
}): Promise<Page<ListingSummary>> {
  const qs = new URLSearchParams();
  if (params.sort) qs.set("sort", params.sort);
  if (params.limit) qs.set("limit", String(params.limit));
  if (params.kind) qs.set("kind", params.kind);
  return fetchJson<Page<ListingSummary>>(
    `/v1/listings?${qs.toString()}`,
    { items: [], total: 0, limit: params.limit ?? 20, offset: 0 },
    { tags: ["home", "listings"] }
  );
}

export async function getSitemap(type: "listings" | "hubs" | "orgs"): Promise<SitemapOut> {
  return fetchJson<SitemapOut>(`/v1/sitemap/${type}`, { items: [] }, { revalidate: 3600 });
}

export async function getListingBySlug(slug: string): Promise<ListingDetail | null> {
  return fetchJson<ListingDetail | null>(
    `/v1/listings/by-slug/${encodeURIComponent(slug)}`,
    null,
    { tags: ["listings"] }
  );
}

export async function getHubDetail(
  kind: "province" | "region" | "city" | "field",
  slug: string
): Promise<HubDetail | null> {
  return fetchJson<HubDetail | null>(
    `/v1/hubs/${kind}/${encodeURIComponent(slug)}`,
    null,
    { tags: ["listings", `hub:${slug}`] }
  );
}
