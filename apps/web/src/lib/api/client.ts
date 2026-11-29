import type {
  HubDetail,
  HubSummary,
  ListingDetail,
  ListingSummary,
  OrgDetail,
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
  offset?: number;
  kind?: string;
  source?: string;
  program_level?: string;
  q?: string;
  education_level?: string;
  gender?: string;
  bps_min?: number;
  bps_max?: number;
}): Promise<Page<ListingSummary>> {
  const qs = new URLSearchParams();
  if (params.sort) qs.set("sort", params.sort);
  if (params.limit) qs.set("limit", String(params.limit));
  if (params.offset) qs.set("offset", String(params.offset));
  if (params.kind) qs.set("kind", params.kind);
  if (params.source) qs.set("source", params.source);
  if (params.program_level) qs.set("program_level", params.program_level);
  if (params.q) qs.set("q", params.q);
  if (params.education_level) qs.set("education_level", params.education_level);
  if (params.gender) qs.set("gender", params.gender);
  if (params.bps_min !== undefined) qs.set("bps_min", String(params.bps_min));
  if (params.bps_max !== undefined) qs.set("bps_max", String(params.bps_max));
  return fetchJson<Page<ListingSummary>>(
    `/v1/listings?${qs.toString()}`,
    { items: [], total: 0, limit: params.limit ?? 20, offset: params.offset ?? 0 },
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

export async function getOrgDetail(
  slug: string,
  params: { status?: "open" | "closed" | "any"; limit?: number } = {}
): Promise<OrgDetail | null> {
  const qs = new URLSearchParams();
  if (params.status) qs.set("status", params.status);
  if (params.limit) qs.set("limit", String(params.limit));
  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  return fetchJson<OrgDetail | null>(
    `/v1/orgs/${encodeURIComponent(slug)}${suffix}`,
    null,
    { tags: ["listings", `org:${slug}`] }
  );
}

export async function getHubDetail(
  kind: "province" | "region" | "city" | "field",
  slug: string,
  params: {
    education_level?: string;
    gender?: string;
    bps_min?: number;
    bps_max?: number;
    sort?: "closing_soon" | "newest" | "closing_last";
    limit?: number;
    offset?: number;
  } = {}
): Promise<HubDetail | null> {
  const qs = new URLSearchParams();
  if (params.education_level) qs.set("education_level", params.education_level);
  if (params.gender) qs.set("gender", params.gender);
  if (params.bps_min !== undefined) qs.set("bps_min", String(params.bps_min));
  if (params.bps_max !== undefined) qs.set("bps_max", String(params.bps_max));
  if (params.sort) qs.set("sort", params.sort);
  if (params.limit) qs.set("limit", String(params.limit));
  if (params.offset) qs.set("offset", String(params.offset));
  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  return fetchJson<HubDetail | null>(
    `/v1/hubs/${kind}/${encodeURIComponent(slug)}${suffix}`,
    null,
    { tags: ["listings", `hub:${slug}`] }
  );
}
