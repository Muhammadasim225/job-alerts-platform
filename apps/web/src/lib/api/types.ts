export interface OrgSummary {
  slug: string;
  name: string;
  short_name: string | null;
  kind: string;
  official_url: string | null;
}

export interface ListingSummary {
  id: number;
  source: string;
  external_id: string;
  slug: string | null;
  url: string;
  apply_url: string | null;
  status: string;
  kind: "job" | "admission" | "test" | "unknown";
  title: string;
  organization: string | null;
  org: OrgSummary | null;
  last_date: string | null;
  last_date_at: string | null;
  days_left: number | null;
  is_expired: boolean;
  indexable: boolean;
  provinces: string[];
  cities: string[];
  posts_count: number;
  total_seats: number | null;
  bps_min: number | null;
  bps_max: number | null;
  fields: string[];
  registration_open: boolean | null;
  first_seen_at: string;
}

export interface Page<T> {
  items: T[];
  total: number;
  limit: number;
  offset: number;
}

export interface Stats {
  open_listings: Record<string, number>;
  open_posts: number;
  open_seats: number;
  closing_in_7_days: number;
  checked_today: number;
  last_scraped_at: string | null;
}

export interface HubSummary {
  slug: string;
  kind: "province" | "region" | "city" | "field";
  label: string;
  province: string | null;
  nearby: string[];
  open_count: number;
  female_count: number;
  indexable: boolean;
  last_scraped_at: string | null;
}

export interface SitemapEntry {
  slug: string;
  kind: string | null;
  updated_at: string | null;
}

export interface SitemapOut {
  items: SitemapEntry[];
}
