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
import { getHubDetail, getListingBySlug } from "@/lib/api/client";
import type { ListingDetail } from "@/lib/api/types";
import { formatBpsRange, formatFullDate, formatShortDate } from "@/lib/domain/dates";
import { LastBellLogo } from "@/components/layout/LastBellLogo";
import { ListingCard } from "@/components/listing/ListingCard";
import { EligibilityChecker } from "@/components/listing/EligibilityChecker";
import { ReminderButton } from "@/components/listing/ReminderButton";
import { ReportErrorButton } from "@/components/listing/ReportErrorModal";

export const revalidate = 300;

const LISTING_SLUG_RE = /^(.+)-(\d+)$/;

function isListingSlug(slug: string): boolean {
  return LISTING_SLUG_RE.test(slug);
}

async function resolveHub(slug: string) {
  for (const kind of ["city", "province", "region", "field"] as const) {
    const hub = await getHubDetail(kind, slug);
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
    const title = lastDate ? `${listing.title} – Last Date ${lastDate}` : listing.title;
    return {
      title,
      description: `${listing.org?.name || listing.organization || listing.source.toUpperCase()} — ${listing.posts_count} posts. Official apply link aur deadline reminder LastBell par.`,
      alternates: { canonical: `/jobs/${listing.slug || slug}` },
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
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  if (!isListingSlug(slug)) {
    const hubData = await resolveHub(slug);
    if (!hubData) notFound();
    return (
      <div className="w-full max-w-5xl mx-auto px-4 md:px-8 py-6 flex flex-col gap-5">
        <nav aria-label="Breadcrumbs" className="flex items-center gap-1.5 text-[12px] font-semibold text-on-surface-variant">
          <Link className="hover:text-primary flex items-center gap-1" href="/">
            <Home className="w-3.5 h-3.5" />
            <span>Home</span>
          </Link>
          <span>›</span>
          <span className="text-primary">{hubData.hub.label}</span>
        </nav>

        <div className="flex flex-col gap-1">
          <h1 className="text-[24px] md:text-[30px] font-bold text-on-surface">
            Latest Govt Jobs in {hubData.hub.label} ({hubData.hub.open_count} Open)
          </h1>
          <p className="text-[14px] text-on-surface-variant">
            {hubData.hub.label} ki verified government vacancies aur official apply links.
          </p>
        </div>

        {hubData.listings.items.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {hubData.listings.items.map((item) => (
              <ListingCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <div className="p-4 bg-surface-container-lowest rounded-xl text-[14px] text-on-surface-variant">
            Is waqt {hubData.hub.label} mein koi open job nahi hai.
            {hubData.last_closed && (
              <span>
                {" "}
                Pichli job: <strong>{hubData.last_closed.title}</strong> (band hui{" "}
                {formatShortDate(hubData.last_closed.last_date)}).
              </span>
            )}
          </div>
        )}
      </div>
    );
  }

  const listing = await getListingBySlug(slug);
  if (!listing) notFound();
  if (listing.slug && listing.slug !== slug) {
    permanentRedirect(`/jobs/${listing.slug}`);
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

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col pb-24 md:pb-8">
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
        type="application/ld+json"
      />

      {/* Top Branded Micro-Header */}
      <div className="bg-surface-container-low px-4 md:px-8 py-2 flex items-center justify-between shadow-sm">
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

      <div className="px-4 md:px-8 pt-4 flex flex-col gap-4">
        {/* Breadcrumb */}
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

        {/* Header Block */}
        <section className="flex flex-col gap-1.5">
          <div className="flex items-center gap-1.5 text-on-surface-variant text-[12px] font-semibold">
            <Building2 className="w-4 h-4 text-primary flex-shrink-0" />
            <span className="truncate">{orgName}</span>
          </div>

          <h1 className="text-[24px] md:text-[30px] leading-tight font-bold text-on-surface tracking-tight">
            {listing.title}
            {listing.total_seats ? `: ${listing.total_seats} Posts` : ""}
            {shortLastDate ? `, Last Date ${shortLastDate}` : ""}
          </h1>

          {/* Status & Verification Strip */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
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

            {listing.days_left !== null && !listing.is_expired && (
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[12px] font-semibold ${
                  listing.days_left <= 3
                    ? "bg-[#FEE2E2] text-[#B91C1C]"
                    : "bg-tertiary-fixed text-on-tertiary-fixed-variant"
                }`}
              >
                <AlarmClock className="w-3.5 h-3.5" />
                <span>
                  {listing.days_left === 0 ? "Aaj aakhri din" : `${listing.days_left} din baqi`}
                </span>
              </span>
            )}

            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-container text-on-surface-variant text-[12px] font-semibold">
              <BadgeCheck className="w-3.5 h-3.5 text-primary" />
              <span>{listing.source.toUpperCase()} Official Source</span>
            </span>
          </div>
        </section>

        {listing.deadline_changes.length > 0 && (
          <div className="p-3 rounded-xl bg-tertiary-fixed text-on-tertiary-fixed-variant text-[13px] font-semibold flex items-center gap-2">
            <CalendarClock className="w-4 h-4 flex-shrink-0" />
            <span>
              Last date tabdeel hui: {formatShortDate(listing.deadline_changes[0].old_date) ?? "—"} →{" "}
              {formatShortDate(listing.deadline_changes[0].new_date) ?? "—"}
            </span>
          </div>
        )}

        {/* Primary CTAs */}
        <section className="grid grid-cols-2 gap-2.5 pt-1">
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
        </section>

        {/* Key Facts Strip */}
        <section className="bg-surface-container-lowest rounded-xl p-4 shadow-sm flex flex-col gap-3">
          <div className="flex items-center justify-between pb-2 border-b border-surface-container">
            <span className="text-[14px] font-semibold text-primary flex items-center gap-1.5">
              <Info className="w-[18px] h-[18px]" />
              <span>Khulasa (Key Facts)</span>
            </span>
            <span className="font-mono text-[11px] text-on-surface-variant uppercase tracking-wider bg-surface-container px-2 py-0.5 rounded">
              {listing.kind}
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-y-3 gap-x-3 text-on-surface">
            <div className="flex flex-col">
              <span className="text-[12px] font-semibold text-on-surface-variant">Aakhri Tareekh</span>
              <span className="font-mono text-[14px] text-error font-bold flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                {fullLastDate ?? "Advert dekhein"}
              </span>
            </div>
            <div className="flex flex-col">
              <span className="text-[12px] font-semibold text-on-surface-variant">Kul Asamiyan</span>
              <span className="font-mono text-[14px] font-semibold flex items-center gap-1">
                <Users className="w-4 h-4" />
                {listing.total_seats ?? listing.posts_count} Posts
              </span>
            </div>
            <div className="flex flex-col">
              <span className="text-[12px] font-semibold text-on-surface-variant">Pay Scale</span>
              <span className="font-mono text-[14px] font-semibold flex items-center gap-1">
                <Wallet className="w-4 h-4" />
                {bpsRange ?? "As per rules"}
              </span>
            </div>
            <div className="flex flex-col">
              <span className="text-[12px] font-semibold text-on-surface-variant">Testing Agency</span>
              <span className="font-mono text-[14px] font-semibold flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" />
                {listing.source.toUpperCase()} Pakistan
              </span>
            </div>
            <div className="flex flex-col col-span-2 md:col-span-4">
              <span className="text-[12px] font-semibold text-on-surface-variant">Domicile / Location</span>
              <span className="text-[14px] text-on-surface flex items-center gap-1">
                <MapPin className="w-4 h-4 text-secondary flex-shrink-0" />
                {locationText}
              </span>
            </div>
          </div>
        </section>

        {/* Interactive Eligibility Mini-Checker */}
        <EligibilityChecker vacancies={listing.vacancies} />

        {/* Detailed Posts Breakdown */}
        {listing.vacancies.length > 0 && (
          <section className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-[18px] font-semibold text-on-surface flex items-center gap-1.5">
                <ListChecks className="w-5 h-5 text-primary" />
                <span>Asamiyan aur Sharaait ({listing.vacancies.length} Posts)</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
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

        {/* Important Dates & Challan Fee */}
        <section className="bg-surface-container-lowest rounded-xl p-4 shadow-sm flex flex-col gap-2">
          <h2 className="text-[18px] font-semibold text-on-surface flex items-center gap-1.5">
            <CalendarClock className="w-5 h-5 text-primary" />
            <span>Ahem Tareekhein aur Challan Fees</span>
          </h2>
          <div className="space-y-2 pt-1 text-[14px]">
            {listing.announce_date && (
              <div className="flex items-center justify-between py-1.5 border-b border-surface-container">
                <span className="text-on-surface-variant">Ishtihar Jari Hone Ki Tareekh</span>
                <span className="font-mono font-semibold">{formatFullDate(listing.announce_date)}</span>
              </div>
            )}
            <div className="flex items-center justify-between py-1.5 border-b border-surface-container">
              <span className="font-bold text-error">Apply Ki Aakhri Tareekh</span>
              <span className="font-mono text-error font-bold">
                {fullLastDate ?? "Official advert dekhein"}
              </span>
            </div>
            {listing.test_date && (
              <div className="flex items-center justify-between py-1.5 border-b border-surface-container">
                <span className="text-on-surface-variant">Mutawaqqo Test Tareekh</span>
                <span className="font-mono font-semibold">{formatFullDate(listing.test_date)}</span>
              </div>
            )}
            <div className="flex items-center justify-between py-1.5">
              <span className="text-on-surface-variant">Test Fee (Challan)</span>
              <span className="font-mono text-primary font-bold">
                {primaryFee !== null ? `Rs. ${primaryFee}/-` : "Official portal par dekhein"}
              </span>
            </div>
          </div>
        </section>

        {/* Test Syllabus Breakdown */}
        {syllabus.length > 0 && (
          <section className="bg-surface-container-lowest rounded-xl p-4 shadow-sm flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[18px] font-semibold text-on-surface flex items-center gap-1.5">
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
          className="bg-surface-container-lowest rounded-xl p-4 shadow-sm flex flex-col gap-3"
        >
          <h2 className="text-[18px] font-semibold text-on-surface flex items-center gap-1.5">
            <ListChecks className="w-5 h-5 text-primary" />
            <span>Online Apply Kaise Karein?</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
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

        {/* Official Links & Attachments */}
        <section className="flex flex-col gap-2">
          <h2 className="text-[18px] font-semibold text-on-surface flex items-center gap-1.5">
            <Link2 className="w-5 h-5 text-primary" />
            <span>Official Tasdeeq Shuda Links</span>
          </h2>
          <div className="flex flex-col gap-2">
            <a
              href={applyHref}
              rel="noopener"
              target="_blank"
              className="p-3 rounded-lg bg-[#DCFCE7] text-[#14532D] flex items-center justify-between shadow-sm hover:opacity-90 transition-opacity"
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
                className="p-3 rounded-lg bg-surface-container-lowest text-primary flex items-center justify-between shadow-sm hover:bg-surface-container transition-colors"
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
                className="p-3 rounded-lg bg-surface-container-lowest text-on-surface flex items-center justify-between shadow-sm hover:bg-surface-container transition-colors"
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

        {/* WhatsApp Share */}
        <section className="bg-[#ECFDF5] rounded-xl p-4 shadow-sm flex flex-col gap-2">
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
            <h2 className="text-[18px] font-semibold text-on-surface">Mazeed Mutaluqa Vacancies</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {listing.cities[0] && (
                <Link
                  href={`/jobs/${listing.cities[0].toLowerCase().replace(/\s+/g, "-")}`}
                  className="p-3 rounded-lg bg-surface-container-lowest flex items-center justify-between shadow-sm hover:bg-surface-container transition-colors"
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
                  className="p-3 rounded-lg bg-surface-container-lowest flex items-center justify-between shadow-sm hover:bg-surface-container transition-colors"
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

        {/* Civic Disclaimer + Report Error */}
        <div className="p-4 rounded-xl bg-surface-container text-on-surface-variant text-[12px] leading-relaxed flex flex-col gap-2 shadow-sm">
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
