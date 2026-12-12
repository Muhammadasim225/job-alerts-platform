import type { Metadata } from "next";
import { OG_IMAGE, OG_IMAGE_URL } from "@/lib/seo";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import {
  AlarmClock,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Download,
  ExternalLink,
  Home,
  Share2,
} from "lucide-react";
import { getHubDetail, getListingBySlug, getListings } from "@/lib/api/client";
import type { ListingDetail } from "@/lib/api/types";
import { daysLeftPkt, formatBpsRange, formatFullDate, formatShortDate } from "@/lib/domain/dates";
import { AdmissionDetailView } from "@/components/admissions/AdmissionDetailView";
import { HubView } from "@/components/hub/HubView";
import { PoliceHubView } from "@/components/police/PoliceHubView";
import { FederalOrgsHubView } from "@/components/idare/FederalOrgsHubView";
import { EligibilityChecker } from "@/components/listing/EligibilityChecker";
import { PrintButton } from "@/components/listing/PrintButton";
import { ReminderButton } from "@/components/listing/ReminderButton";
import { ReportErrorButton } from "@/components/listing/ReportErrorModal";
import { SidebarAlertBox } from "@/components/listing/SidebarAlertBox";
import { DETAIL_ACTION_BAR_CLASS } from "@/lib/bottom-layer";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://lastbell.pk";

export const revalidate = 300;

const LISTING_SLUG_RE = /^(.+)-(\d+)$/;

function isListingSlug(slug: string): boolean {
  return LISTING_SLUG_RE.test(slug);
}

async function resolveHub(
  slug: string,
  params: {
    education_level?: string;
    gender?: string;
    bps_min?: number;
    bps_max?: number;
    sort?: "closing_soon" | "newest" | "closing_last";
  } = {}
) {
  for (const kind of ["city", "province", "region", "field"] as const) {
    const hub = await getHubDetail(kind, slug, params);
    if (hub) return hub;
  }
  return null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  if (isListingSlug(slug)) {
    const listing = await getListingBySlug(slug);
    if (!listing)
      return { title: "Listing Not Found", robots: { index: false, follow: false } };
    const lastDate = formatShortDate(listing.last_date);
    const orgLabel = listing.org?.name || listing.organization || listing.source.toUpperCase();
    const isAdmission =
      listing.kind === "admission" ||
      (listing.programs.length > 0 && listing.vacancies.length === 0);
    const rawTitle = lastDate ? `${listing.title} – Last Date ${lastDate}` : listing.title;
    const title = rawTitle.length > 70 ? `${rawTitle.slice(0, 67).trimEnd()}…` : rawTitle;
    const description = isAdmission
      ? `${orgLabel}. ${listing.programs.length > 0 ? `${listing.programs.length} programs announced.` : "Admissions open."} Official portal link, fee challan guide and deadline reminder on DeadlineBell.`
      : `${orgLabel}. ${listing.posts_count} ${listing.posts_count === 1 ? "post" : "posts"}. Official apply link and deadline reminder on DeadlineBell.`;
    const canonical = `${SITE_URL}/jobs/${listing.slug || slug}`;
    return {
      title,
      description,
      alternates: { canonical },
      openGraph: {
        title,
        description,
        url: canonical,
        type: "article",
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
      },
      robots: { index: listing.indexable, follow: true },
    };
  }

  const hubData = await resolveHub(slug);
  if (!hubData)
    return { title: "Hub Not Found", robots: { index: false, follow: false } };
  const hubTitle = `Latest Govt Jobs in ${hubData.hub.label} 2026 – ${hubData.hub.open_count} Open`;
  const hubDescription = `Latest ${hubData.hub.label} government jobs 2026 with last dates, BPS scales, eligibility and official apply links — verified on DeadlineBell with free deadline reminders.`;
  const hubCanonical = `${SITE_URL}/jobs/${hubData.hub.slug}`;
  return {
    title: hubTitle,
    description: hubDescription,
    alternates: { canonical: hubCanonical },
    openGraph: {
      title: hubTitle,
      description: hubDescription,
      url: hubCanonical,
      type: "website",
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      images: [OG_IMAGE_URL],
      title: hubTitle,
      description: hubDescription,
    },
    robots: { index: hubData.hub.indexable, follow: true },
  };
}

function collectSyllabus(listing: ListingDetail) {
  const items = listing.vacancies.flatMap((v) => v.test_syllabus || []);
  if (items.length === 0) return [];
  const seen = new Set<string>();
  return items.filter((s) => {
    const key = `${s.subject}:${s.weight_percent ?? ""}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export default async function JobsSlugPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;

  if (!isListingSlug(slug)) {
    if (slug === "police") {
      const policePage = await getListings({ q: "police", sort: "closing_soon", limit: 30 });
      return <PoliceHubView listings={policePage.items} total={policePage.total} />;
    }
    if (slug === "idare") {
      const [nadra, army, fia, wapda] = await Promise.all([
        getListings({ q: "nadra", sort: "closing_soon", limit: 15 }),
        getListings({ q: "army", sort: "closing_soon", limit: 15 }),
        getListings({ q: "fia", sort: "closing_soon", limit: 15 }),
        getListings({ q: "wapda", sort: "closing_soon", limit: 15 }),
      ]);
      const seen = new Set<number>();
      const items = [...nadra.items, ...army.items, ...fia.items, ...wapda.items].filter((item) => {
        if (seen.has(item.id)) return false;
        seen.add(item.id);
        return true;
      });
      return <FederalOrgsHubView listings={items} total={items.length} />;
    }
    const sp = await searchParams;
    const str = (k: string) => (typeof sp[k] === "string" ? sp[k] : undefined);
    const num = (k: string) => {
      const v = str(k);
      if (!v) return undefined;
      const n = Number.parseInt(v, 10);
      return Number.isFinite(n) ? n : undefined;
    };
    const sortParam = str("sort");
    const sort =
      sortParam === "newest" || sortParam === "closing_last" ? sortParam : "closing_soon";

    const hubData = await resolveHub(slug, {
      education_level: str("education_level"),
      gender: str("gender"),
      bps_min: num("bps_min"),
      bps_max: num("bps_max"),
      sort,
    });
    if (!hubData) notFound();

    const femaleHub =
      hubData.hub.female_count > 0
        ? await getHubDetail(hubData.hub.kind, hubData.hub.slug, { gender: "female", limit: 4 })
        : null;

    return <HubView data={hubData} femaleListings={femaleHub?.listings.items ?? []} />;
  }

  const listing = await getListingBySlug(slug);
  if (!listing) notFound();
  if (listing.slug && listing.slug !== slug) {
    permanentRedirect(`/jobs/${listing.slug}`);
  }

  if (listing.kind === "admission" || (listing.programs.length > 0 && listing.vacancies.length === 0)) {
    return <AdmissionDetailView listing={listing} slug={slug} />;
  }

  const orgName = listing.org?.name || listing.organization || listing.source.toUpperCase();
  const orgShort = listing.org?.short_name || orgName;
  const fullLastDate = formatFullDate(listing.last_date);
  const shortLastDate = formatShortDate(listing.last_date);
  const bpsRange = formatBpsRange(listing.bps_min, listing.bps_max);
  const locationText =
    [...listing.cities, ...listing.provinces].join(", ") || "All Pakistan";
  const applyHref = listing.apply_url || listing.url;
  const applyHost = (() => {
    try {
      return new URL(applyHref).hostname.replace(/^www\./, "");
    } catch {
      return null;
    }
  })();
  const syllabus = collectSyllabus(listing);
  const primaryFee =
    listing.vacancies.find((v) => v.fee_pkr !== null)?.fee_pkr ??
    listing.programs.find((p) => p.fee_pkr !== null)?.fee_pkr ??
    null;

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: "Jobs", item: `${SITE_URL}/jobs` },
      {
        "@type": "ListItem",
        position: 3,
        name: listing.title,
        item: `${SITE_URL}/jobs/${listing.slug || slug}`,
      },
    ],
  };

  const jobPostingJsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: listing.title,
    hiringOrganization: { "@type": "Organization", name: orgName },
  };
  if (listing.announce_date) {
    jobPostingJsonLd.datePosted = listing.announce_date.slice(0, 10);
  }
  if (listing.last_date) {
    jobPostingJsonLd.validThrough = listing.last_date.slice(0, 10);
  }

  const whatsappText = encodeURIComponent(
    `${listing.title}${shortLastDate ? ` (Last Date: ${shortLastDate})` : ""}. Details aur official apply link: https://lastbell.pk/jobs/${listing.slug || slug}`
  );
  const advertAttachment =
    listing.attachments.find((a) => a.role === "advert") ?? listing.attachments[0] ?? null;
  const vacancyGenders = Array.from(
    new Set(listing.vacancies.map((v) => v.gender).filter((g): g is string => Boolean(g)))
  );
  const genderSummary =
    vacancyGenders.length === 1 && vacancyGenders[0] !== "any"
      ? vacancyGenders[0]
      : vacancyGenders.length > 1
        ? "Male & Female"
        : "Advert dekhein";

  return (
    <div className="w-full flex flex-col pb-8 md:pb-10">
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
        type="application/ld+json"
      />
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jobPostingJsonLd) }}
        type="application/ld+json"
      />

      {/* Breadcrumb & Utility Bar */}
      <div className="w-full max-w-[1140px] mx-auto px-4 md:px-8 pt-4 pb-3 flex items-center justify-between gap-4">
        <nav
          aria-label="Breadcrumbs"
          className="flex items-center gap-2 text-on-surface-variant text-[14px] font-semibold overflow-x-auto whitespace-nowrap no-scrollbar"
        >
          <Link className="hover:text-primary transition-colors flex items-center gap-1 min-h-[44px]" href="/">
            <Home className="w-3.5 h-3.5" />
            <span>Home</span>
          </Link>
          <span className="text-on-surface-variant">›</span>
          <Link className="hover:text-primary transition-colors min-h-[44px] inline-flex items-center" href="/jobs">
            Jobs
          </Link>
          {listing.provinces[0] && (
            <>
              <span className="text-on-surface-variant">›</span>
              <Link
                className="hover:text-primary transition-colors min-h-[44px] inline-flex items-center"
                href={`/jobs/${listing.provinces[0].toLowerCase().replace(/\s+/g, "-")}`}
              >
                {listing.provinces[0]}
              </Link>
            </>
          )}
          <span className="text-on-surface-variant">›</span>
          <span className="text-primary font-bold truncate">{orgShort}</span>
        </nav>

        <div className="hidden md:flex items-center gap-2 flex-shrink-0">
          <PrintButton />
          <ReportErrorButton listingId={listing.id} />
        </div>
      </div>

      {/* Full-Width Hero Header */}
      <header className="w-full bg-surface-container-low border-y border-outline-variant">
        <div className="max-w-[1140px] mx-auto px-4 md:px-8 py-5 md:py-7 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-on-surface-variant text-[14px] font-semibold">
              {orgName}
              {listing.department && listing.department !== orgName
                ? ` · ${listing.department}`
                : ""}
            </p>
          </div>

          <h1 className="text-[24px] md:text-[30px] leading-tight font-bold text-ink tracking-tight">
            {listing.title}
            {listing.total_seats ? `: ${listing.total_seats} Posts` : ""}
            {shortLastDate ? `, Last Date ${shortLastDate}` : ""}
          </h1>

          {/* Status: one chip carries urgency; the rest is quiet text */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            {(() => {
              const daysLeft = daysLeftPkt(listing.last_date, listing.days_left);
              if (listing.status !== "open" || listing.is_expired || (daysLeft !== null && daysLeft < 0)) {
                return (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-closed-bg text-closed-text text-[14px] font-semibold">
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    Closed
                  </span>
                );
              }
              if (daysLeft !== null && daysLeft <= 7) {
                return (
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[14px] font-semibold tabular-nums ${
                      daysLeft <= 3 ? "bg-urgent-bg text-urgent-text" : "bg-soon-bg text-soon-text"
                    }`}
                  >
                    <AlarmClock className="w-3.5 h-3.5" aria-hidden="true" />
                    {daysLeft === 0 ? "Aaj aakhri din" : `${daysLeft} din baqi`}
                  </span>
                );
              }
              return (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-open-bg text-open-text text-[14px] font-semibold">
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  Open
                </span>
              );
            })()}
            <p className="text-[14px] text-on-surface-variant tabular-nums">
              Official source: {listing.source.toUpperCase()}
              {listing.verified ? " · Verified" : ""}
              {formatFullDate(listing.updated_at) ? ` · Last updated ${formatFullDate(listing.updated_at)}` : ""}
            </p>
          </div>

          {listing.deadline_changes.length > 0 && (
            <div className="p-3 rounded-lg bg-soon-bg text-soon-text text-[14px] font-semibold flex items-center gap-2">
              <CalendarClock className="w-4 h-4 flex-shrink-0" />
              <span>
                Last date tabdeel hui: {formatShortDate(listing.deadline_changes[0].old_date) ?? "—"} →{" "}
                {formatShortDate(listing.deadline_changes[0].new_date) ?? "—"}
              </span>
            </div>
          )}

          {/* Mobile Primary CTAs */}
          <div className="grid grid-cols-2 gap-3 pt-1 lg:hidden">
            <a
              href={applyHref}
              rel="noopener"
              target="_blank"
              className="h-12 px-3 rounded-lg bg-primary hover:bg-ink text-on-primary text-[14px] font-semibold flex items-center justify-center gap-2 transition-colors min-h-[48px]"
            >
              <span>Apply Online</span>
              <ExternalLink className="w-[18px] h-[18px]" />
            </a>
            <ReminderButton city={listing.cities[0]} variant="primary" label="Reminder" />
          </div>

          {/* Key Facts — spacing and weight carry the grouping, no row borders */}
          <dl className="pt-2 grid grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-4">
            <div>
              <dt className="text-[14px] font-medium text-on-surface-variant">Aakhri Tareekh</dt>
              <dd className="tabular-nums text-[16px] text-urgent-text font-bold">
                {fullLastDate ?? "Advert dekhein"}
              </dd>
            </div>
            <div>
              <dt className="text-[14px] font-medium text-on-surface-variant">Total Vacancies</dt>
              <dd className="tabular-nums text-[16px] font-semibold text-on-surface">
                {listing.total_seats ?? listing.posts_count} Posts
              </dd>
            </div>
            <div>
              <dt className="text-[14px] font-medium text-on-surface-variant">Pay Scale</dt>
              <dd className="tabular-nums text-[16px] font-semibold text-on-surface">
                {bpsRange ?? "As per rules"}
              </dd>
            </div>
            <div>
              <dt className="text-[14px] font-medium text-on-surface-variant">Testing Agency</dt>
              <dd className="text-[16px] font-semibold text-on-surface">{listing.source.toUpperCase()}</dd>
            </div>
            <div>
              <dt className="text-[14px] font-medium text-on-surface-variant">Domicile / Quota</dt>
              <dd className="text-[16px] font-semibold text-on-surface break-words">{locationText}</dd>
            </div>
            <div>
              <dt className="text-[14px] font-medium text-on-surface-variant">Eligibility Gender</dt>
              <dd className="text-[16px] font-semibold text-on-surface">{genderSummary}</dd>
            </div>
          </dl>
        </div>
      </header>

      {/* Main 12-Column Desktop Workspace */}
      <div className="w-full max-w-[1140px] mx-auto px-4 md:px-8 pt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Main Column */}
        <div className="lg:col-span-8 flex flex-col gap-6 min-w-0">
          {/* Important Dates & Fee Details Bento Grid */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border-t border-outline-variant pt-4 flex flex-col gap-2">
              <h2 className="text-[20px] font-bold text-on-surface">Ahem Tareekhein</h2>
              <div className="space-y-2 pt-1 text-[14px]">
                {listing.announce_date && (
                  <div className="flex items-center justify-between py-2 border-b border-outline-variant">
                    <span className="text-on-surface-variant">Ishtihar Jari Tareekh</span>
                    <span className="tabular-nums font-semibold text-on-surface">
                      {formatFullDate(listing.announce_date)}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between py-2 border-b border-outline-variant">
                  <span className="font-bold text-urgent-text">Apply Ki Aakhri Tareekh</span>
                  <span className="tabular-nums text-urgent-text font-bold">
                    {fullLastDate ?? "Official advert dekhein"}
                  </span>
                </div>
                {listing.test_date && (
                  <div className="flex items-center justify-between py-2">
                    <span className="text-on-surface-variant">Mutawaqqo Test Tareekh</span>
                    <span className="tabular-nums font-semibold text-on-surface">
                      {formatFullDate(listing.test_date)}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="border-t border-outline-variant pt-4 flex flex-col gap-2">
              <h2 className="text-[20px] font-bold text-on-surface">Challan &amp; Fee</h2>
              <div className="space-y-2 pt-1 text-[14px]">
                <div className="flex items-center justify-between py-2 border-b border-outline-variant">
                  <span className="text-on-surface-variant">Test Fee (Challan)</span>
                  <span className="tabular-nums text-primary font-bold">
                    {primaryFee !== null ? `Rs. ${primaryFee}/-` : "Official portal par dekhein"}
                  </span>
                </div>
                <p className="text-[14px] text-on-surface-variant leading-relaxed">
                  Fee hamesha official challan ya PSID se ada karein. Kisi shakhs ke
                  Easypaisa ya JazzCash number par paisay bhejna fraud hai.
                </p>
                <div className="flex items-center justify-between py-2">
                  <span className="text-on-surface-variant">Source Verification</span>
                  <span className="font-semibold text-on-surface">
                    {listing.verified
                      ? "Verified"
                      : "Official advert se confirm karein"}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Interactive Eligibility Mini-Checker */}
          <EligibilityChecker vacancies={listing.vacancies} />

          {/* Detailed Posts Breakdown */}
          {listing.vacancies.length > 0 && (
            <section className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h2 className="text-[20px] font-bold text-on-surface">
                  Asamiyan aur Sharaait ({listing.vacancies.length} Posts)
                </h2>
                <span className="text-[14px] font-medium text-on-surface-variant">
                  Total {listing.total_seats ?? listing.posts_count} seats
                </span>
              </div>

              {/* Desktop High-Density Table */}
              <div aria-label="Vacancies table, horizontally scrollable" className="overflow-x-auto rounded-lg border border-outline-variant bg-surface" tabIndex={0}>
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-outline-variant text-[14px] font-semibold text-on-surface-variant">
                      <th className="py-3 px-4">Post Name</th>
                      <th className="py-3 px-3">BPS</th>
                      <th className="py-3 px-3">Seats</th>
                      <th className="py-3 px-3">Qualification &amp; Experience</th>
                      <th className="py-3 px-3">Age / Gender</th>
                      <th className="py-3 px-4">Syllabus</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface-container text-[14px]">
                    {listing.vacancies.map((v) => (
                      <tr key={v.id} className="hover:bg-surface-container-low/50 transition-colors">
                        <td className="py-4 px-4 font-semibold text-on-surface">
                          <div>{v.post_name}</div>
                          {v.field && (
                            <span className="text-[14px] font-normal text-on-surface-variant">
                              {v.field}
                            </span>
                          )}
                        </td>
                        <td className="py-4 px-3 whitespace-nowrap">
                          {v.bps_min !== null ? (
                            <span className="tabular-nums font-semibold text-on-surface">
                              {formatBpsRange(v.bps_min, v.bps_max)}
                            </span>
                          ) : (
                            <span className="text-on-surface-variant">—</span>
                          )}
                        </td>
                        <td className="py-4 px-3 tabular-nums font-semibold text-on-surface whitespace-nowrap">
                          {v.total_posts ?? "—"}
                        </td>
                        <td className="py-4 px-3 text-on-surface-variant max-w-[260px]">
                          {v.qualification && <p className="text-on-surface">{v.qualification}</p>}
                          {v.experience && (
                            <p className="text-[14px] text-on-surface-variant mt-1">
                              Exp: {v.experience}
                            </p>
                          )}
                          {!v.qualification && !v.experience && "Advert dekhein"}
                        </td>
                        <td className="py-4 px-3 whitespace-nowrap text-on-surface-variant">
                          <div>
                            {v.age_min !== null && v.age_max !== null
                              ? `${v.age_min}–${v.age_max} yrs`
                              : v.age_min !== null
                                ? `${v.age_min}+ yrs`
                                : v.age_max !== null
                                  ? `up to ${v.age_max} yrs`
                                  : "As per rules"}
                          </div>
                          {v.gender && (
                            <div className="text-[14px] text-secondary font-medium">
                              {v.gender === "any" ? "Male & Female" : v.gender}
                            </div>
                          )}
                        </td>
                        <td className="py-4 px-4 min-w-[140px]">
                          {v.test_syllabus && v.test_syllabus.length > 0 ? (
                            <span className="tabular-nums text-[14px] text-on-surface">
                              {v.test_syllabus
                                .map(
                                  (s) =>
                                    `${s.subject}${s.weight_percent !== null ? ` ${s.weight_percent}%` : ""}`
                                )
                                .join(" · ")}
                            </span>
                          ) : (
                            <span className="text-[14px] text-on-surface-variant">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

            </section>
          )}

          {/* Test Syllabus Breakdown */}
          {syllabus.length > 0 && (
            <section className="border-t border-outline-variant pt-5 flex flex-col gap-3">
              <h2 className="text-[20px] font-bold text-on-surface">Test Syllabus</h2>
              <div className="flex flex-col">
                {syllabus.map((s) => (
                  <div
                    key={s.subject}
                    className="flex items-center justify-between gap-4 py-3 border-b border-outline-variant last:border-b-0"
                  >
                    <span className="text-[14px] text-on-surface font-semibold">{s.subject}</span>
                    <span className="tabular-nums text-[14px] text-primary font-bold">
                      {s.weight_percent !== null ? `${s.weight_percent}%` : "Included"}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Step by Step Apply Guide */}
          <section
            id="apply-guide"
            className="border-t border-outline-variant pt-5 flex flex-col gap-4"
          >
            <h2 className="text-[20px] font-bold text-on-surface">Online Apply Kaise Karein?</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                {
                  n: "1",
                  t: `${listing.source.toUpperCase()} Portal Par Register Karein`,
                  d: "Official portal par apna CNIC aur email/password dakhil kar ke login karein.",
                },
                {
                  n: "2",
                  t: "Project Aur Post Select Karein",
                  d: `Active projects mein se "${orgShort}" ki mutaluqa post select kar ke form fill karein.`,
                },
                {
                  n: "3",
                  t: "Challan Fee Pay Karein",
                  d: "Official advert mein darj fee us mein likhe tareeqe se ada karein.",
                },
                {
                  n: "4",
                  t: "Final Submit & Receipt",
                  d: "Paid status confirm hone ke baad form submit karein aur receipt mehfooz rakhein.",
                },
              ].map((step) => (
                <div key={step.n} className="flex items-start gap-3">
                  <span className="tabular-nums text-[16px] font-bold text-primary flex-shrink-0 w-6">
                    {step.n}.
                  </span>
                  <div className="flex flex-col">
                    <span className="text-[14px] font-bold text-on-surface">{step.t}</span>
                    <span className="text-[14px] text-on-surface-variant">{step.d}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Official Advertisement Preview Card */}
          {advertAttachment && (
            <section className="border-t border-outline-variant pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="min-w-0">
                <h2 className="text-[20px] font-bold text-on-surface">
                  Official Advertisement (Ishtihar)
                </h2>
                <p className="text-[14px] text-on-surface-variant truncate">
                  {advertAttachment.name || `${orgShort} Official Newspaper / Portal Notice`}
                </p>
              </div>
              <a
                href={advertAttachment.url}
                rel="noopener"
                target="_blank"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-primary px-4 py-3 min-h-[44px] text-[14px] font-semibold text-primary hover:bg-fresh-bg transition-colors flex-shrink-0"
              >
                <Download className="w-4 h-4" />
                <span>Download / View Advert</span>
              </a>
            </section>
          )}

          {/* Official Links & Attachments */}
          <section className="flex flex-col gap-3">
            <h2 className="text-[20px] font-bold text-on-surface">Official Links</h2>
            <div className="divide-y divide-outline-variant border-y border-outline-variant">
              <a
                href={applyHref}
                rel="noopener"
                target="_blank"
                className="min-h-[52px] py-3 flex items-center justify-between gap-4 group"
              >
                <span className="text-[16px] font-semibold text-primary group-hover:underline">
                  {listing.source.toUpperCase()} Official Apply Portal
                </span>
                <ExternalLink className="w-[18px] h-[18px]" />
              </a>

              {listing.attachments.map((att) => (
                <a
                  key={att.url}
                  href={att.url}
                  rel="noopener"
                  target="_blank"
                  className="min-h-[52px] py-3 flex items-center justify-between gap-4 group"
                >
                  <span className="text-[16px] font-medium text-on-surface group-hover:text-primary truncate">
                      {att.name || (att.role === "syllabus" ? "Test Syllabus" : "Official Advertisement")}
                  </span>
                  <Download className="w-[18px] h-[18px] flex-shrink-0 text-on-surface-variant" aria-hidden="true" />
                </a>
              ))}

              {listing.org?.official_url && (
                <a
                  href={listing.org.official_url}
                  rel="noopener"
                  target="_blank"
                  className="min-h-[52px] py-3 flex items-center justify-between gap-4 group"
                >
                  <span className="text-[16px] font-medium text-on-surface group-hover:text-primary">{orgShort} Official Website</span>
                  <ExternalLink className="w-[18px] h-[18px]" />
                </a>
              )}
            </div>
          </section>

          {/* Interactive FAQs Accordion */}
          <section className="border-t border-outline-variant pt-5 flex flex-col gap-3">
            <h2 className="text-[20px] font-bold text-on-surface">
              Aam Sawalat (FAQs)
            </h2>
            <div className="divide-y divide-surface-container">
              <details className="py-3 group" open>
                <summary className="cursor-pointer list-none flex items-center justify-between text-[14px] font-semibold text-on-surface">
                  <span>{orgShort} mein apply karne ki aakhri tareekh kya hai?</span>
                  <ChevronRight className="w-4 h-4 text-on-surface-variant transition-transform group-open:rotate-90" />
                </summary>
                <p className="mt-2 text-[14px] text-on-surface-variant leading-relaxed">
                  Official notice ke mutabiq apply karne ki aakhri tareekh{" "}
                  <strong className="text-on-surface">{fullLastDate ?? "advert ke mutabiq"}</strong>{" "}
                  hai. Deadline se kam az kam 2 din pehle form submit karein.
                </p>
              </details>
              <details className="py-3 group">
                <summary className="cursor-pointer list-none flex items-center justify-between text-[14px] font-semibold text-on-surface">
                  <span>Online apply kis portal ke zariye hoga?</span>
                  <ChevronRight className="w-4 h-4 text-on-surface-variant transition-transform group-open:rotate-90" />
                </summary>
                <p className="mt-2 text-[14px] text-on-surface-variant leading-relaxed">
                  Aap barah-e-raast {listing.source.toUpperCase()} official portal par ja kar
                  registration aur challan submission mukammal kar sakte hain.
                </p>
              </details>
              <details className="py-3 group">
                <summary className="cursor-pointer list-none flex items-center justify-between text-[14px] font-semibold text-on-surface">
                  <span>Kya male aur female dono apply kar sakte hain?</span>
                  <ChevronRight className="w-4 h-4 text-on-surface-variant transition-transform group-open:rotate-90" />
                </summary>
                <p className="mt-2 text-[14px] text-on-surface-variant leading-relaxed">
                  {genderSummary === "Advert dekhein" ? (
                    <>
                      Is ishtihar mein gender ki shart ke liye official advert dekhein (
                      {locationText}). Har post ki alag age limit aur taleemi sharaait upar
                      table mein darj hain.
                    </>
                  ) : (
                    <>
                      Is ishtihar mein eligibility:{" "}
                      <strong className="text-on-surface">{genderSummary}</strong> (
                      {locationText}). Har post ki alag age limit aur taleemi sharaait upar
                      table mein darj hain.
                    </>
                  )}
                </p>
              </details>
            </div>
          </section>

          {/* Mobile-only WhatsApp Share */}
          <section className="lg:hidden border-t border-outline-variant pt-5 flex flex-col gap-2">
            <h3 className="text-[18px] font-semibold text-on-surface">
              Doston ko foran aagah karein
            </h3>
            <p className="text-[14px] text-on-surface-variant">
              Mustahiq umeedwaron ke sath share karein taake last date se pehle apply kar sakein.
            </p>
            <a
              href={`https://api.whatsapp.com/send?text=${whatsappText}`}
              rel="noopener noreferrer"
              target="_blank"
              className="h-11 mt-1 border border-primary text-primary hover:bg-fresh-bg rounded-lg flex items-center justify-center gap-2 text-[14px] font-semibold transition-colors"
            >
              <span>WhatsApp par share karein</span>
            </a>
          </section>

          {/* Related Links */}
          {(listing.cities[0] || listing.org?.slug) && (
            <section className="flex flex-col gap-2">
              <h2 className="text-[20px] font-bold text-on-surface">Mazeed Mutaluqa Vacancies</h2>
              <div className="divide-y divide-outline-variant border-y border-outline-variant">
                {listing.cities[0] && (
                  <Link
                    href={`/jobs?q=${encodeURIComponent(listing.cities[0])}`}
                    className="min-h-[52px] py-3 flex items-center justify-between gap-4 group"
                  >
                    <span className="text-[16px] font-medium text-on-surface group-hover:text-primary">
                      {listing.cities[0]} mein mazeed jobs
                    </span>
                    <ChevronRight className="w-[18px] h-[18px] text-on-surface-variant" />
                  </Link>
                )}
                {listing.org?.slug && (
                  <Link
                    href={`/org/${listing.org.slug}`}
                    className="min-h-[52px] py-3 flex items-center justify-between gap-4 group"
                  >
                    <span className="text-[16px] font-medium text-on-surface group-hover:text-primary">
                      {orgShort} ki tamam jobs
                    </span>
                    <ChevronRight className="w-[18px] h-[18px] text-on-surface-variant" />
                  </Link>
                )}
              </div>
            </section>
          )}

          {/* Mobile-only Civic Disclaimer + Report Error */}
          <div className="md:hidden text-on-surface-variant text-[14px] leading-relaxed flex flex-col gap-2">
            <p>
                DeadlineBell ek independent website hai, kisi sarkari idare se taaluq nahi. Hamesha
                official advert se confirm karein.
            </p>
            <div className="flex justify-end">
              <ReportErrorButton listingId={listing.id} />
            </div>
          </div>
        </div>

        {/* Right Sticky Desktop Sidebar */}
        <aside className="hidden lg:flex lg:col-span-4 lg:sticky lg:top-20 flex-col gap-4">
          {/* 1. Fast Action Hub */}
          <div className="rounded-lg border border-outline-variant bg-surface p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[18px] font-semibold text-on-surface">Apply karein</h2>
              {(() => {
                const daysLeft = daysLeftPkt(listing.last_date, listing.days_left);
                return daysLeft !== null && daysLeft >= 0 && !listing.is_expired ? (
                  <span className="text-[14px] font-bold text-urgent-text tabular-nums">
                    {daysLeft === 0 ? "Aaj aakhri din" : `${daysLeft} din baqi`}
                  </span>
                ) : null;
              })()}
            </div>

            <a
              href={applyHref}
              rel="noopener"
              target="_blank"
              className="h-12 px-4 rounded-lg bg-primary hover:bg-ink text-on-primary text-[14px] font-bold flex items-center justify-center gap-2 transition-colors"
            >
              <span className="truncate">Apply Online{applyHost ? ` — ${applyHost}` : ` (${listing.source.toUpperCase()})`}</span>
              <ExternalLink className="w-[18px] h-[18px]" />
            </a>

            <ReminderButton city={listing.cities[0]} variant="primary" />

            <a
              href={`https://api.whatsapp.com/send?text=${whatsappText}`}
              rel="noopener noreferrer"
              target="_blank"
              className="h-11 min-h-[44px] px-4 rounded-lg border border-outline-variant hover:bg-fresh-bg text-primary text-[14px] font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <Share2 className="w-4 h-4 text-primary" />
              <span>WhatsApp Par Share Karein</span>
            </a>

            <ul className="mt-1 space-y-2 border-t border-outline-variant pt-3 text-[14px] text-on-surface-variant">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                <span>Direct {listing.source.toUpperCase()} official portal link</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                <span>Free deadline reminder</span>
              </li>
            </ul>
          </div>

          {/* 2. Inline Email Alert Card */}
          <SidebarAlertBox orgLabel={orgShort} cityLabel={listing.cities[0] || "Pakistan"} />

          {/* 3. Organization Profile Card */}
          <div className="border-t border-outline-variant pt-5 flex flex-col gap-2">
            <h3 className="text-[18px] font-semibold text-on-surface">{orgShort}</h3>
            <p className="text-[14px] text-on-surface-variant">{orgName} · {locationText}</p>
            {listing.org?.slug && (
              <Link
                href={`/org/${listing.org.slug}`}
                className="inline-flex items-center gap-1 min-h-[44px] text-[14px] font-semibold text-primary hover:underline"
              >
                <span>View all {orgShort} openings</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            )}
          </div>

          {/* 4. Radically Honest Disclaimer */}
          <div className="text-[14px] leading-relaxed text-on-surface-variant">
            <p>
                DeadlineBell ek independent website hai, kisi sarkari idare se taaluq nahi. Hamesha
                official advert se confirm karein.
            </p>
          </div>
        </aside>
      </div>

      {/* Detail action bar: the ONLY mobile bottom layer on this route
          (bottom nav unmounts here). Apply names its destination host. */}
      <div className={DETAIL_ACTION_BAR_CLASS}>
        <a
          href={applyHref}
          rel="noopener"
          target="_blank"
          className="flex-1 min-w-0 h-11 bg-primary hover:bg-ink text-on-primary rounded-lg flex items-center justify-center gap-2 text-[14px] font-semibold"
        >
          <span className="truncate">Apply{applyHost ? ` — ${applyHost}` : ` Online (${listing.source.toUpperCase()})`}</span>
          <ExternalLink className="w-[18px] h-[18px]" />
        </a>
        <ReminderButton city={listing.cities[0]} label="Alert" variant="sticky" />
      </div>
    </div>
  );
}
