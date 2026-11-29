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

export interface SyllabusItem {
  subject: string;
  weight_percent: number | null;
}

export interface VacancyOut {
  id: number;
  position: number;
  post_name: string;
  bps: number[];
  bps_min: number | null;
  bps_max: number | null;
  field: string | null;
  total_posts: number | null;
  total_posts_shared: boolean;
  fee_pkr: number | null;
  age_min: number | null;
  age_max: number | null;
  qualification: string | null;
  education_levels: string[];
  gender: string | null;
  experience: string | null;
  experience_years_min: number | null;
  mode: string | null;
  test_syllabus: SyllabusItem[];
}

export interface ProgramOut {
  id: number;
  position: number;
  name: string;
  level: string | null;
  subjects: string[];
  duration: string | null;
  eligibility: string[];
  age_min: number | null;
  age_max: number | null;
  fee_pkr: number | null;
  mode: string | null;
  via_nts: boolean;
  test_syllabus: SyllabusItem[];
}

export interface AttachmentOut {
  name: string | null;
  url: string;
  role: string | null;
  content_type: string | null;
}

export interface DeadlineChangeOut {
  old_date: string | null;
  new_date: string | null;
  detected_at: string;
}

export interface ListingDetail extends ListingSummary {
  department: string | null;
  project_code: string | null;
  announce_date: string | null;
  test_date: string | null;
  advert_facts: Record<string, unknown>;
  vacancies: VacancyOut[];
  programs: ProgramOut[];
  attachments: AttachmentOut[];
  deadline_changes: DeadlineChangeOut[];
  verified: boolean;
  updated_at: string;
}

export interface HubDetail {
  hub: HubSummary;
  nearby: { slug: string; kind: string; label: string; open_count: number }[];
  last_closed: ListingSummary | null;
  listings: Page<ListingSummary>;
}

export interface OrgDetail {
  org: OrgSummary;
  open_count: number;
  closed_count: number;
  indexable: boolean;
  listings: Page<ListingSummary>;
}
