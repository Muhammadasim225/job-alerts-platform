import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import {
  AlarmClock,
  BadgeCheck,
  Building2,
  Calendar,
  CalendarClock,
  CheckCircle2,
  ChevronRight,
  Download,
  ExternalLink,
  FileText,
  Home,
  Info,
  Link2,
  ListChecks,
  MapPin,
  PieChart,
  Share2,
  ShieldCheck,
  Users,
  Wallet,
} from "lucide-react";
import { getHubDetail, getListingBySlug, getListings } from "@/lib/api/client";
import type { ListingDetail } from "@/lib/api/types";
import { daysLeftPkt, formatBpsRange, formatFullDate, formatShortDate } from "@/lib/domain/dates";
import { LastBellLogo } from "@/components/layout/LastBellLogo";
import { AdmissionDetailView } from "@/components/admissions/AdmissionDetailView";
import { HubView } from "@/components/hub/HubView";
import { PoliceHubView } from "@/components/police/PoliceHubView";
import { FederalOrgsHubView } from "@/components/idare/FederalOrgsHubView";
import { EligibilityChecker } from "@/components/listing/EligibilityChecker";
import { PrintButton } from "@/components/listing/PrintButton";
import { ReminderButton } from "@/components/listing/ReminderButton";
import { ReportErrorButton } from "@/components/listing/ReportErrorModal";
import { SidebarAlertBox } from "@/components/listing/SidebarAlertBox";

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
    if (!listing) return { title: "Listing Not Found" };
    const lastDate = formatShortDate(listing.last_date);
    const orgLabel = listing.org?.name || listing.organization || listing.source.toUpperCase();
    const isAdmission =
      listing.kind === "admission" ||
      (listing.programs.length > 0 && listing.vacancies.length === 0);
    const title = lastDate ? `${listing.title} – Last Date ${lastDate}` : listing.title;
    const description = isAdmission
      ? `${orgLabel} — ${listing.programs.length > 0 ? `${listing.programs.length} programs announced.` : "Admissions open."} Official portal link, fee challan guide aur deadline reminder LastBell par.`
      : `${orgLabel} — ${listing.posts_count} posts. Official apply link aur deadline reminder LastBell par.`;
    const canonical = `/jobs/${listing.slug || slug}`;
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
        card: "summary",
        title,
        description,
      },
      robots: { index: listing.indexable, follow: true },
    };
  }

  const hubData = await resolveHub(slug);
  if (!hubData) return { title: "Hub Not Found" };
  return {
    title: `Latest Govt Jobs in ${hubData.hub.label} 2026 – ${hubData.hub.open_count} Open`,
    description: `${hubData.hub.label} ki tasdeeq shuda sarkari jobs, last dates aur official apply links.`,
    alternates: { canonical: `/jobs/${hubData.hub.slug}` },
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
  const syllabus = collectSyllabus(listing);
  const primaryFee =
    listing.vacancies.find((v) => v.fee_pkr !== null)?.fee_pkr ??
    listing.programs.find((p) => p.fee_pkr !== null)?.fee_pkr ??
    null;
  const syllabusColors = ["bg-primary", "bg-secondary", "bg-secondary-container", "bg-tertiary-fixed-dim"];

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "/" },
      { "@type": "ListItem", position: 2, name: "Jobs", item: "/jobs" },
      {
        "@type": "ListItem",
        position: 3,
        name: listing.title,
        item: `/jobs/${listing.slug || slug}`,
      },
    ],
  };

  const whatsappText = encodeURIComponent(
    `${listing.title}${shortLastDate ? ` (Last Date: ${shortLastDate})` : ""} — Details aur official apply link: https://lastbell.pk/jobs/${listing.slug || slug}`
  );
  const advertAttachment =
    listing.attachments.find((a) => a.role === "advert") ?? listing.attachments[0] ?? null;
  const vacancyGenders = Array.from(
    new Set(listing.vacancies.map((v) => v.gender).filter((g): g is string => Boolean(g)))
  );
  const genderSummary =
    vacancyGenders.length === 1 && vacancyGenders[0] !== "any"
      ? vacancyGenders[0]
      : "Male & Female";

  return (
    <div className="w-full flex flex-col pb-24 md:pb-10">
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
        type="application/ld+json"
      />

      {/* Top Branded Micro-Header (Mobile) */}
      <div className="md:hidden bg-surface-container-low px-4 py-2 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2 min-w-0">
          <LastBellLogo className="h-6 w-6 flex-shrink-0" />
          <span className="text-[12px] font-semibold text-on-surface-variant truncate">
            Civic Utility • Verifiable Alerts
          </span>
        </div>
        <div className="flex items-center gap-1 text-tertiary text-[12px] font-semibold flex-shrink-0 bg-surface-container-highest px-2.5 py-0.5 rounded-full">
          <BadgeCheck className="w-3.5 h-3.5" />
          <span>Anti-Scam Checked</span>
        </div>
      </div>

      {/* Breadcrumb & Utility Bar */}
      <div className="w-full max-w-[1280px] mx-auto px-4 md:px-8 pt-4 pb-3 flex items-center justify-between gap-4">
        <nav
          aria-label="Breadcrumbs"
          className="flex items-center gap-1.5 text-on-surface-variant text-[12px] font-semibold overflow-x-auto whitespace-nowrap no-scrollbar"
        >
          <Link className="hover:text-primary transition-colors flex items-center gap-1" href="/">
            <Home className="w-3.5 h-3.5" />
            <span>Home</span>
          </Link>
          <span className="text-outline-variant">›</span>
          <Link className="hover:text-primary transition-colors" href="/jobs">
            Jobs
          </Link>
          {listing.provinces[0] && (
            <>
              <span className="text-outline-variant">›</span>
              <Link
                className="hover:text-primary transition-colors"
                href={`/jobs/${listing.provinces[0].toLowerCase().replace(/\s+/g, "-")}`}
              >
                {listing.provinces[0]}
              </Link>
            </>
          )}
          <span className="text-outline-variant">›</span>
          <span className="text-primary font-bold truncate">{orgShort}</span>
        </nav>

        <div className="hidden md:flex items-center gap-2 flex-shrink-0">
          <PrintButton />
          <ReportErrorButton listingId={listing.id} />
        </div>
      </div>

      {/* Full-Width Hero Header */}
      <header className="w-full bg-surface-container-low border-y border-outline-variant/20">
        <div className="max-w-[1280px] mx-auto px-4 md:px-8 py-5 md:py-7 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-on-surface-variant text-[13px] font-semibold min-w-0">
              <Building2 className="w-4 h-4 text-primary flex-shrink-0" />
              <span className="truncate">{orgName}</span>
              {listing.department && listing.department !== orgName && (
                <>
                  <span className="text-outline-variant">•</span>
                  <span className="truncate">{listing.department}</span>
                </>
              )}
            </div>
            <div className="hidden md:flex items-center gap-1.5 text-tertiary text-[12px] font-semibold bg-surface-container-highest px-2.5 py-0.5 rounded-full">
              <BadgeCheck className="w-3.5 h-3.5" />
              <span>Anti-Scam Checked</span>
            </div>
          </div>

          <h1 className="text-[24px] md:text-[32px] leading-tight font-bold text-on-surface tracking-tight">
            {listing.title}
            {listing.total_seats ? `: ${listing.total_seats} Posts` : ""}
            {shortLastDate ? `, Last Date ${shortLastDate}` : ""}
          </h1>

          {/* Status & Verification Strip */}
          <div className="flex flex-wrap items-center gap-2">
            {listing.status === "open" && !listing.is_expired ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#DCFCE7] text-[#166534] text-[12px] font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-[#166534]" />
                Open
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-container-highest text-on-surface-variant text-[12px] font-semibold">
                Closed
              </span>
            )}

            {(() => {
              const daysLeft = daysLeftPkt(listing.last_date, listing.days_left);
              return daysLeft !== null && daysLeft >= 0 && !listing.is_expired ? (
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[12px] font-semibold ${
                    daysLeft <= 3
                      ? "bg-[#FEE2E2] text-[#B91C1C]"
                      : "bg-tertiary-fixed text-on-tertiary-fixed-variant"
                  }`}
                >
                  <AlarmClock className="w-3.5 h-3.5" />
                  <span>{daysLeft === 0 ? "Aaj aakhri din" : `${daysLeft} din baqi`}</span>
                </span>
              ) : null;
            })()}

            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-container text-on-surface-variant text-[12px] font-semibold">
              <BadgeCheck className="w-3.5 h-3.5 text-primary" />
              <span>{listing.source.toUpperCase()} Official Source</span>
            </span>

            <span className="font-mono text-[11px] text-on-surface-variant uppercase tracking-wider bg-surface-container-lowest px-2.5 py-1 rounded-full border border-outline-variant/25">
              {listing.kind}
            </span>
          </div>

          {listing.deadline_changes.length > 0 && (
            <div className="p-3 rounded-xl bg-tertiary-fixed text-on-tertiary-fixed-variant text-[13px] font-semibold flex items-center gap-2">
              <CalendarClock className="w-4 h-4 flex-shrink-0" />
              <span>
                Last date tabdeel hui: {formatShortDate(listing.deadline_changes[0].old_date) ?? "—"} →{" "}
                {formatShortDate(listing.deadline_changes[0].new_date) ?? "—"}
              </span>
            </div>
          )}

          {/* Mobile Primary CTAs */}
          <div className="grid grid-cols-2 gap-2.5 pt-1 lg:hidden">
            <a
              href={applyHref}
              rel="noopener"
              target="_blank"
              className="h-12 px-3 rounded-lg bg-primary-container hover:bg-primary text-on-primary text-[14px] font-semibold flex items-center justify-center gap-1.5 shadow-sm transition-colors min-h-[48px]"
            >
              <span>Apply Online</span>
              <ExternalLink className="w-[18px] h-[18px]" />
            </a>
            <ReminderButton city={listing.cities[0]} variant="primary" />
          </div>

          {/* 6-Column Quick Metadata Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-4 mt-1 border-t border-outline-variant/20">
            <div className="rounded-xl bg-surface-container-lowest p-3 border border-outline-variant/20">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-on-surface-variant">
                Aakhri Tareekh
              </span>
              <div className="mt-1 font-mono text-[13px] text-error font-bold flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 flex-shrink-0" />
                <span className="truncate">{fullLastDate ?? "Advert dekhein"}</span>
              </div>
            </div>

            <div className="rounded-xl bg-surface-container-lowest p-3 border border-outline-variant/20">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-on-surface-variant">
                Total Vacancies
              </span>
              <div className="mt-1 font-mono text-[13px] font-bold text-on-surface flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                <span className="truncate">
                  {listing.total_seats ?? listing.posts_count} Posts
                </span>
              </div>
            </div>

            <div className="rounded-xl bg-surface-container-lowest p-3 border border-outline-variant/20">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-on-surface-variant">
                Pay Scale
              </span>
              <div className="mt-1 font-mono text-[13px] font-bold text-on-surface flex items-center gap-1.5">
                <Wallet className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                <span className="truncate">{bpsRange ?? "As per rules"}</span>
              </div>
            </div>

            <div className="rounded-xl bg-surface-container-lowest p-3 border border-outline-variant/20">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-on-surface-variant">
                Testing Agency
              </span>
              <div className="mt-1 font-mono text-[13px] font-bold text-on-surface flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-tertiary flex-shrink-0" />
                <span className="truncate">{listing.source.toUpperCase()} Pakistan</span>
              </div>
            </div>

            <div className="rounded-xl bg-surface-container-lowest p-3 border border-outline-variant/20">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-on-surface-variant">
                Domicile / Quota
              </span>
              <div className="mt-1 text-[13px] font-semibold text-on-surface flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-secondary flex-shrink-0" />
                <span className="truncate">{locationText}</span>
              </div>
            </div>

            <div className="rounded-xl bg-surface-container-lowest p-3 border border-outline-variant/20">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-on-surface-variant">
                Eligibility Gender
              </span>
              <div className="mt-1 text-[13px] font-semibold text-on-surface flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                <span className="truncate">{genderSummary}</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main 12-Column Desktop Workspace */}
      <div className="w-full max-w-[1280px] mx-auto px-4 md:px-8 pt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Main Column */}
        <div className="lg:col-span-8 flex flex-col gap-6 min-w-0">
          {/* Important Dates & Fee Details Bento Grid */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-surface-container-lowest rounded-xl p-4 md:p-5 border border-outline-variant/20 shadow-sm flex flex-col gap-2">
              <h2 className="text-[16px] font-bold text-on-surface flex items-center gap-1.5">
                <CalendarClock className="w-4 h-4 text-primary" />
                <span>Ahem Tareekhein (Dates)</span>
              </h2>
              <div className="space-y-2 pt-1 text-[13px]">
                {listing.announce_date && (
                  <div className="flex items-center justify-between py-1.5 border-b border-surface-container">
                    <span className="text-on-surface-variant">Ishtihar Jari Tareekh</span>
                    <span className="font-mono font-semibold text-on-surface">
                      {formatFullDate(listing.announce_date)}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between py-1.5 border-b border-surface-container">
                  <span className="font-bold text-error">Apply Ki Aakhri Tareekh</span>
                  <span className="font-mono text-error font-bold">
                    {fullLastDate ?? "Official advert dekhein"}
                  </span>
                </div>
                {listing.test_date && (
                  <div className="flex items-center justify-between py-1.5">
                    <span className="text-on-surface-variant">Mutawaqqo Test Tareekh</span>
                    <span className="font-mono font-semibold text-on-surface">
                      {formatFullDate(listing.test_date)}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-surface-container-lowest rounded-xl p-4 md:p-5 border border-outline-variant/20 shadow-sm flex flex-col gap-2">
              <h2 className="text-[16px] font-bold text-on-surface flex items-center gap-1.5">
                <Wallet className="w-4 h-4 text-primary" />
                <span>Challan &amp; Fee Details</span>
              </h2>
              <div className="space-y-2 pt-1 text-[13px]">
                <div className="flex items-center justify-between py-1.5 border-b border-surface-container">
                  <span className="text-on-surface-variant">Test Fee (Challan)</span>
                  <span className="font-mono text-primary font-bold">
                    {primaryFee !== null ? `Rs. ${primaryFee}/-` : "Official portal par dekhein"}
                  </span>
                </div>
                <div className="flex items-center justify-between py-1.5 border-b border-surface-container">
                  <span className="text-on-surface-variant">Payment Channels</span>
                  <span className="font-medium text-on-surface">1Link / JazzCash / EasyPaisa</span>
                </div>
                <div className="flex items-center justify-between py-1.5">
                  <span className="text-on-surface-variant">Source Verification</span>
                  <span className="font-semibold text-tertiary">
                    {listing.verified ? "Verified Official" : `${listing.source.toUpperCase()} Direct`}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Interactive Eligibility Mini-Checker */}
          <EligibilityChecker vacancies={listing.vacancies} />

          {/* Detailed Posts Breakdown: Desktop Table + Mobile Cards */}
          {listing.vacancies.length > 0 && (
            <section className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h2 className="text-[18px] font-bold text-on-surface flex items-center gap-1.5">
                  <ListChecks className="w-5 h-5 text-primary" />
                  <span>Asamiyan aur Sharaait ({listing.vacancies.length} Posts)</span>
                </h2>
                <span className="text-xs font-medium text-on-surface-variant hidden md:inline">
                  Total {listing.total_seats ?? listing.posts_count} seats
                </span>
              </div>

              {/* Desktop High-Density Table */}
              <div className="hidden md:block overflow-x-auto rounded-xl border border-outline-variant/25 bg-surface-container-lowest shadow-sm">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-surface-container bg-surface-container-low text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
                      <th className="py-3 px-4">Post Name</th>
                      <th className="py-3 px-3">BPS</th>
                      <th className="py-3 px-3">Seats</th>
                      <th className="py-3 px-3">Qualification &amp; Experience</th>
                      <th className="py-3 px-3">Age / Gender</th>
                      <th className="py-3 px-4">Syllabus</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface-container text-[13px]">
                    {listing.vacancies.map((v) => (
                      <tr key={v.id} className="hover:bg-surface-container-low/50 transition-colors">
                        <td className="py-3.5 px-4 font-semibold text-on-surface">
                          <div>{v.post_name}</div>
                          {v.field && (
                            <span className="text-[11px] font-normal text-on-surface-variant">
                              {v.field}
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-3 whitespace-nowrap">
                          {v.bps_min !== null ? (
                            <span className="inline-block rounded bg-primary-container px-2 py-0.5 text-[11px] font-bold text-on-primary">
                              {formatBpsRange(v.bps_min, v.bps_max)}
                            </span>
                          ) : (
                            <span className="text-on-surface-variant">—</span>
                          )}
                        </td>
                        <td className="py-3.5 px-3 font-mono font-semibold text-on-surface whitespace-nowrap">
                          {v.total_posts ?? "—"}
                        </td>
                        <td className="py-3.5 px-3 text-on-surface-variant max-w-[260px]">
                          {v.qualification && <p className="text-on-surface">{v.qualification}</p>}
                          {v.experience && (
                            <p className="text-[11px] text-on-surface-variant mt-0.5">
                              Exp: {v.experience}
                            </p>
                          )}
                          {!v.qualification && !v.experience && "Advert dekhein"}
                        </td>
                        <td className="py-3.5 px-3 whitespace-nowrap text-on-surface-variant">
                          <div>
                            {v.age_min !== null || v.age_max !== null
                              ? `${v.age_min ?? "18"}–${v.age_max ?? "—"} yrs`
                              : "As per rules"}
                          </div>
                          {v.gender && (
                            <div className="text-[11px] text-secondary font-medium">
                              {v.gender === "any" ? "Male & Female" : v.gender}
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4 min-w-[140px]">
                          {v.test_syllabus && v.test_syllabus.length > 0 ? (
                            <div className="flex flex-col gap-1">
                              <div className="w-full h-2 rounded-full overflow-hidden flex bg-surface-container">
                                {v.test_syllabus.map((s, idx) => (
                                  <div
                                    key={`${v.id}-${s.subject}-${idx}`}
                                    className={syllabusColors[idx % syllabusColors.length]}
                                    style={{
                                      width: `${s.weight_percent ?? Math.round(100 / v.test_syllabus!.length)}%`,
                                    }}
                                    title={`${s.subject}: ${s.weight_percent ?? "?"}%`}
                                  />
                                ))}
                              </div>
                              <span className="text-[11px] text-on-surface-variant truncate">
                                {v.test_syllabus.map((s) => s.subject).join(", ")}
                              </span>
                            </div>
                          ) : (
                            <span className="text-[11px] text-on-surface-variant">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="grid grid-cols-1 gap-3 md:hidden">
                {listing.vacancies.map((v) => (
                  <div
                    key={v.id}
                    className="bg-surface-container-lowest rounded-xl p-4 shadow-sm flex flex-col gap-2"
                  >
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {v.bps_min !== null && (
                        <span className="text-[12px] bg-primary-container text-on-primary px-2 py-0.5 rounded font-bold">
                          {formatBpsRange(v.bps_min, v.bps_max)}
                        </span>
                      )}
                      {v.total_posts !== null && (
                        <span className="text-[12px] bg-surface-container text-on-surface px-2 py-0.5 rounded font-semibold">
                          {v.total_posts} Seats
                        </span>
                      )}
                      {v.gender && (
                        <span className="text-[12px] bg-surface-container-low text-secondary px-2 py-0.5 rounded font-semibold">
                          {v.gender === "any" ? "Male & Female" : v.gender}
                        </span>
                      )}
                    </div>

                    <h3 className="text-[17px] font-semibold text-on-surface">{v.post_name}</h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[13px] text-on-surface-variant">
                      {v.qualification && (
                        <div>
                          <strong className="text-on-surface">Taleem:</strong> {v.qualification}
                        </div>
                      )}
                      {v.experience && (
                        <div>
                          <strong className="text-on-surface">Tajurba:</strong> {v.experience}
                        </div>
                      )}
                      {(v.age_min !== null || v.age_max !== null) && (
                        <div>
                          <strong className="text-on-surface">Umar:</strong>{" "}
                          {v.age_min ?? "18"}–{v.age_max ?? "—"} saal
                        </div>
                      )}
                      {v.fee_pkr !== null && (
                        <div>
                          <strong className="text-on-surface">Fee:</strong> Rs. {v.fee_pkr}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Test Syllabus Breakdown */}
          {syllabus.length > 0 && (
            <section className="bg-surface-container-lowest rounded-xl p-4 md:p-5 border border-outline-variant/20 shadow-sm flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h2 className="text-[18px] font-bold text-on-surface flex items-center gap-1.5">
                  <PieChart className="w-5 h-5 text-primary" />
                  <span>Test Syllabus Breakdown</span>
                </h2>
              </div>

              <div className="w-full h-3.5 rounded-full overflow-hidden flex bg-surface-container">
                {syllabus.map((s, idx) => (
                  <div
                    key={`${s.subject}-${idx}`}
                    className={syllabusColors[idx % syllabusColors.length]}
                    style={{ width: `${s.weight_percent ?? Math.round(100 / syllabus.length)}%` }}
                    title={`${s.subject}: ${s.weight_percent ?? "?"}%`}
                  />
                ))}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {syllabus.map((s, idx) => (
                  <div
                    key={`${s.subject}-box-${idx}`}
                    className="flex flex-col bg-surface-container-low p-2.5 rounded-lg text-center"
                  >
                    <span className="text-[12px] text-on-surface-variant font-semibold truncate">
                      {s.subject}
                    </span>
                    <span className="font-mono text-[18px] text-primary font-bold">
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
            className="bg-surface-container-lowest rounded-xl p-4 md:p-5 border border-outline-variant/20 shadow-sm flex flex-col gap-3"
          >
            <h2 className="text-[18px] font-bold text-on-surface flex items-center gap-1.5">
              <ListChecks className="w-5 h-5 text-primary" />
              <span>Online Apply Kaise Karein?</span>
            </h2>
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
                  d: "1Link / JazzCash / EasyPaisa ya bank branch ke zariye muqarrar fee ada karein.",
                },
                {
                  n: "4",
                  t: "Final Submit & Receipt",
                  d: "Paid status confirm hone ke baad form submit karein aur receipt mehfooz rakhein.",
                },
              ].map((step) => (
                <div key={step.n} className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-full bg-primary-container text-on-primary font-mono text-[14px] font-semibold flex items-center justify-center flex-shrink-0">
                    {step.n}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[14px] font-bold text-on-surface">{step.t}</span>
                    <span className="text-[13px] text-on-surface-variant">{step.d}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Official Advertisement Preview Card */}
          {advertAttachment && (
            <section className="bg-surface-container-lowest rounded-xl p-4 md:p-5 border border-outline-variant/20 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-11 h-11 rounded-lg bg-primary-container/10 text-primary flex items-center justify-center flex-shrink-0">
                  <FileText className="w-6 h-6" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-[16px] font-bold text-on-surface">
                    Official Advertisement (Ishtihar)
                  </h2>
                  <p className="text-[13px] text-on-surface-variant truncate">
                    {advertAttachment.name || `${orgShort} Official Newspaper / Portal Notice`}
                  </p>
                </div>
              </div>
              <a
                href={advertAttachment.url}
                rel="noopener"
                target="_blank"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary-container px-4 py-2.5 text-xs font-bold text-on-primary hover:bg-primary transition-colors flex-shrink-0"
              >
                <Download className="w-4 h-4" />
                <span>Download / View Advert</span>
              </a>
            </section>
          )}

          {/* Official Links & Attachments */}
          <section className="flex flex-col gap-2.5">
            <h2 className="text-[18px] font-bold text-on-surface flex items-center gap-1.5">
              <Link2 className="w-5 h-5 text-primary" />
              <span>Official Tasdeeq Shuda Links</span>
            </h2>
            <div className="flex flex-col gap-2">
              <a
                href={applyHref}
                rel="noopener"
                target="_blank"
                className="p-3.5 rounded-xl bg-[#DCFCE7] text-[#14532D] flex items-center justify-between shadow-sm hover:opacity-90 transition-opacity"
              >
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-[#166534]" />
                  <span className="text-[14px] font-bold">
                    {listing.source.toUpperCase()} Official Apply Portal
                  </span>
                </div>
                <ExternalLink className="w-[18px] h-[18px]" />
              </a>

              {listing.attachments.map((att) => (
                <a
                  key={att.url}
                  href={att.url}
                  rel="noopener"
                  target="_blank"
                  className="p-3.5 rounded-xl bg-surface-container-lowest border border-outline-variant/20 text-primary flex items-center justify-between shadow-sm hover:bg-surface-container transition-colors"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <FileText className="w-5 h-5 text-secondary flex-shrink-0" />
                    <span className="text-[14px] font-medium truncate">
                      {att.name || (att.role === "syllabus" ? "Test Syllabus" : "Official Advertisement")}
                    </span>
                  </div>
                  <Download className="w-[18px] h-[18px] flex-shrink-0" />
                </a>
              ))}

              {listing.org?.official_url && (
                <a
                  href={listing.org.official_url}
                  rel="noopener"
                  target="_blank"
                  className="p-3.5 rounded-xl bg-surface-container-lowest border border-outline-variant/20 text-on-surface flex items-center justify-between shadow-sm hover:bg-surface-container transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-on-surface-variant" />
                    <span className="text-[14px] font-medium">{orgShort} Official Website</span>
                  </div>
                  <ExternalLink className="w-[18px] h-[18px]" />
                </a>
              )}
            </div>
          </section>

          {/* Interactive FAQs Accordion */}
          <section className="bg-surface-container-lowest rounded-xl p-4 md:p-5 border border-outline-variant/20 shadow-sm flex flex-col gap-3">
            <h2 className="text-[18px] font-bold text-on-surface">
              Aam Sawalat (FAQs)
            </h2>
            <div className="divide-y divide-surface-container">
              <details className="py-3 group" open>
                <summary className="cursor-pointer list-none flex items-center justify-between text-[14px] font-semibold text-on-surface">
                  <span>{orgShort} mein apply karne ki aakhri tareekh kya hai?</span>
                  <ChevronRight className="w-4 h-4 text-on-surface-variant transition-transform group-open:rotate-90" />
                </summary>
                <p className="mt-2 text-[13px] text-on-surface-variant leading-relaxed">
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
                <p className="mt-2 text-[13px] text-on-surface-variant leading-relaxed">
                  Aap barah-e-raast {listing.source.toUpperCase()} official portal par ja kar
                  registration aur challan submission mukammal kar sakte hain.
                </p>
              </details>
              <details className="py-3 group">
                <summary className="cursor-pointer list-none flex items-center justify-between text-[14px] font-semibold text-on-surface">
                  <span>Kya male aur female dono apply kar sakte hain?</span>
                  <ChevronRight className="w-4 h-4 text-on-surface-variant transition-transform group-open:rotate-90" />
                </summary>
                <p className="mt-2 text-[13px] text-on-surface-variant leading-relaxed">
                  Is ishtihar mein eligibility: <strong className="text-on-surface">{genderSummary}</strong>{" "}
                  ({locationText}). Har post ki alag age limit aur taleemi sharaait upar table mein
                  darj hain.
                </p>
              </details>
            </div>
          </section>

          {/* Mobile-only WhatsApp Share */}
          <section className="lg:hidden bg-[#ECFDF5] rounded-xl p-4 shadow-sm flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <Share2 className="w-5 h-5 text-[#059669]" />
              <h3 className="text-[18px] font-semibold text-[#065F46]">
                Doston ko foran aagah karein
              </h3>
            </div>
            <p className="text-[14px] text-[#047857]">
              Mustahiq umeedwaron ke sath share karein taake last date se pehle apply kar sakein.
            </p>
            <a
              href={`https://api.whatsapp.com/send?text=${whatsappText}`}
              rel="noopener noreferrer"
              target="_blank"
              className="h-11 mt-1 bg-[#10B981] hover:bg-[#059669] text-white rounded-lg flex items-center justify-center gap-2 text-[14px] font-semibold shadow-sm transition-colors"
            >
              <span>WhatsApp par share karein</span>
            </a>
          </section>

          {/* Related Links */}
          {(listing.cities[0] || listing.org?.slug) && (
            <section className="flex flex-col gap-2">
              <h2 className="text-[18px] font-bold text-on-surface">Mazeed Mutaluqa Vacancies</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {listing.cities[0] && (
                  <Link
                    href={`/jobs/${listing.cities[0].toLowerCase().replace(/\s+/g, "-")}`}
                    className="p-3.5 rounded-xl bg-surface-container-lowest border border-outline-variant/20 flex items-center justify-between shadow-sm hover:bg-surface-container transition-colors"
                  >
                    <span className="text-[14px] font-semibold text-on-surface">
                      {listing.cities[0]} mein mazeed jobs
                    </span>
                    <ChevronRight className="w-[18px] h-[18px] text-on-surface-variant" />
                  </Link>
                )}
                {listing.org?.slug && (
                  <Link
                    href={`/org/${listing.org.slug}`}
                    className="p-3.5 rounded-xl bg-surface-container-lowest border border-outline-variant/20 flex items-center justify-between shadow-sm hover:bg-surface-container transition-colors"
                  >
                    <span className="text-[14px] font-semibold text-on-surface">
                      {orgShort} ki tamam jobs
                    </span>
                    <ChevronRight className="w-[18px] h-[18px] text-on-surface-variant" />
                  </Link>
                )}
              </div>
            </section>
          )}

          {/* Mobile-only Civic Disclaimer + Report Error */}
          <div className="lg:hidden p-4 rounded-xl bg-surface-container text-on-surface-variant text-[12px] leading-relaxed flex flex-col gap-2 shadow-sm">
            <div className="flex items-start gap-2">
              <ShieldCheck className="w-[18px] h-[18px] text-outline flex-shrink-0 mt-0.5" />
              <p>
                <strong>LastBell Shaffafiyat Guarantee:</strong> LastBell ek independent portal hai, kisi sarkari idare ya {listing.source.toUpperCase()} se commercial rishta nahi. Hamesha official advertisement se tamam sharaait verify karein.
              </p>
            </div>
            <div className="flex justify-end">
              <ReportErrorButton listingId={listing.id} />
            </div>
          </div>
        </div>

        {/* Right Sticky Desktop Sidebar */}
        <aside className="hidden lg:flex lg:col-span-4 lg:sticky lg:top-20 flex-col gap-4">
          {/* 1. Fast Action Hub */}
          <div className="rounded-xl border border-outline-variant/25 bg-surface-container-lowest p-5 shadow-sm flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                Fast Action Hub
              </span>
              {(() => {
                const daysLeft = daysLeftPkt(listing.last_date, listing.days_left);
                return daysLeft !== null && daysLeft >= 0 && !listing.is_expired ? (
                  <span className="text-xs font-bold text-error">
                    {daysLeft === 0 ? "Aaj aakhri din" : `${daysLeft} din baqi`}
                  </span>
                ) : null;
              })()}
            </div>

            <a
              href={applyHref}
              rel="noopener"
              target="_blank"
              className="h-12 px-4 rounded-lg bg-primary-container hover:bg-primary text-on-primary text-[14px] font-bold flex items-center justify-center gap-2 shadow-sm transition-colors"
            >
              <span>Apply Online ({listing.source.toUpperCase()})</span>
              <ExternalLink className="w-[18px] h-[18px]" />
            </a>

            <ReminderButton city={listing.cities[0]} variant="primary" />

            <a
              href={`https://api.whatsapp.com/send?text=${whatsappText}`}
              rel="noopener noreferrer"
              target="_blank"
              className="h-10 px-4 rounded-lg bg-[#ECFDF5] hover:bg-[#D1FAE5] text-[#065F46] text-[13px] font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <Share2 className="w-4 h-4 text-[#059669]" />
              <span>WhatsApp Par Share Karein</span>
            </a>

            <ul className="mt-1 space-y-1.5 border-t border-surface-container pt-3 text-xs text-on-surface-variant">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-tertiary flex-shrink-0" />
                <span>Direct {listing.source.toUpperCase()} official portal link</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-tertiary flex-shrink-0" />
                <span>Zero-login deadline reminder</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-tertiary flex-shrink-0" />
                <span>Anti-scam verified listing</span>
              </li>
            </ul>
          </div>

          {/* 2. Inline Email Alert Card */}
          <SidebarAlertBox orgLabel={orgShort} cityLabel={listing.cities[0] || "Pakistan"} />

          {/* 3. Organization Profile Card */}
          <div className="rounded-xl border border-outline-variant/25 bg-surface-container-lowest p-5 shadow-sm flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-surface-container flex items-center justify-center text-primary font-bold text-sm flex-shrink-0">
                {orgShort.slice(0, 3).toUpperCase()}
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-on-surface truncate">{orgShort}</h3>
                <p className="text-xs text-on-surface-variant truncate">{orgName}</p>
              </div>
            </div>
            <div className="text-xs text-on-surface-variant flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-secondary flex-shrink-0" />
              <span className="truncate">{locationText}</span>
            </div>
            {listing.org?.slug && (
              <Link
                href={`/org/${listing.org.slug}`}
                className="inline-flex items-center justify-between rounded-lg bg-surface-container-low px-3 py-2 text-xs font-semibold text-primary hover:bg-surface-container transition-colors"
              >
                <span>View all {orgShort} openings</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            )}
          </div>

          {/* 4. Radically Honest Disclaimer */}
          <div className="rounded-xl bg-surface-container p-4 text-[12px] leading-relaxed text-on-surface-variant flex flex-col gap-2">
            <div className="flex items-start gap-2">
              <ShieldCheck className="w-[18px] h-[18px] text-outline flex-shrink-0 mt-0.5" />
              <p>
                <strong>LastBell Shaffafiyat Guarantee:</strong> LastBell ek independent civic utility hai, kisi sarkari idare ya {listing.source.toUpperCase()} se commercial rishta nahi. Hamesha official advertisement verify karein.
              </p>
            </div>
          </div>
        </aside>
      </div>

      {/* Sticky Mobile Bottom Bar */}
      <div className="md:hidden fixed bottom-16 inset-x-0 z-30 bg-surface/95 backdrop-blur-md px-4 py-2.5 shadow-[0_-4px_12px_rgba(0,0,0,0.06)] flex items-center gap-2">
        <a
          href={applyHref}
          rel="noopener"
          target="_blank"
          className="flex-1 h-12 bg-primary-container active:bg-primary text-on-primary rounded-lg flex items-center justify-center gap-1.5 text-[14px] font-semibold shadow-sm min-h-[48px]"
        >
          <span>Apply Online ({listing.source.toUpperCase()})</span>
          <ExternalLink className="w-[18px] h-[18px]" />
        </a>
        <ReminderButton city={listing.cities[0]} label="Alert" variant="sticky" />
      </div>
    </div>
  );
}
