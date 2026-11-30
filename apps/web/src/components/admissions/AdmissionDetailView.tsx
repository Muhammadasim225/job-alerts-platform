import Link from "next/link";
import {
  AlarmClock,
  BadgeCheck,
  CalendarClock,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  Home,
  Info,
  MapPin,
  Share2,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import type { ListingDetail } from "@/lib/api/types";
import { formatFullDate, formatShortDate } from "@/lib/domain/dates";
import { AdmissionProgramsTable } from "@/components/admissions/AdmissionProgramsTable";
import { PrintButton } from "@/components/listing/PrintButton";
import { ReminderButton } from "@/components/listing/ReminderButton";
import { ReportErrorButton } from "@/components/listing/ReportErrorModal";
import { SidebarAlertBox } from "@/components/listing/SidebarAlertBox";

export function AdmissionDetailView({
  listing,
  slug,
}: {
  listing: ListingDetail;
  slug: string;
}) {
  const orgName = listing.org?.name || listing.organization || listing.source.toUpperCase();
  const orgShort = listing.org?.short_name || orgName;
  const fullLastDate = formatFullDate(listing.last_date);
  const shortLastDate = formatShortDate(listing.last_date);
  const locationText =
    [...listing.cities, ...listing.provinces].join(", ") || "All Pakistan";
  const applyHref = listing.apply_url || listing.url;
  const primaryFee =
    listing.programs.find((p) => p.fee_pkr !== null)?.fee_pkr ??
    listing.vacancies.find((v) => v.fee_pkr !== null)?.fee_pkr ??
    null;
  const whatsappText = encodeURIComponent(
    `${listing.title}${shortLastDate ? ` (Last Date: ${shortLastDate})` : ""} — Official admission details: https://lastbell.pk/jobs/${listing.slug || slug}`
  );

  return (
    <div className="w-full flex flex-col pb-24 md:pb-12">
      {/* Verification & Breadcrumb Bar */}
      <section className="w-full bg-surface-container-low py-2.5 border-b border-outline-variant/20">
        <div className="max-w-[1280px] mx-auto px-4 md:px-8 flex flex-wrap items-center justify-between gap-2 text-[12px]">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 font-semibold text-on-surface-variant overflow-x-auto whitespace-nowrap no-scrollbar"
          >
            <Link href="/" className="hover:text-primary flex items-center gap-1">
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </Link>
            <span className="text-outline-variant">/</span>
            <Link href="/admissions" className="hover:text-primary">
              Admissions
            </Link>
            {listing.cities[0] && (
              <>
                <span className="text-outline-variant">/</span>
                <span>{listing.cities[0]}</span>
              </>
            )}
            <span className="text-outline-variant">/</span>
            <span className="text-on-surface font-bold truncate">{orgShort}</span>
          </nav>

          <div className="hidden md:flex items-center gap-2">
            <PrintButton />
            <ReportErrorButton listingId={listing.id} />
          </div>
        </div>
      </section>

      {/* Hero Admission Strip */}
      <header className="w-full bg-surface-container-lowest shadow-sm py-6 md:py-8 border-b border-outline-variant/20">
        <div className="max-w-[1280px] mx-auto px-4 md:px-8 flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2 text-[12px] font-bold">
            <span className="bg-primary text-on-primary px-2.5 py-0.5 rounded uppercase">
              {locationText}
            </span>
            <span className="text-primary">{orgName}</span>
          </div>

          <h1 className="text-[24px] md:text-[32px] font-bold text-on-surface tracking-tight leading-snug max-w-5xl">
            {listing.title}
            {shortLastDate ? `, Last Date ${shortLastDate}` : ""}
          </h1>

          {/* Status Chips */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 bg-surface-container-high text-primary px-3 py-1 rounded-full text-[12px] font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              <span>{listing.status === "open" && !listing.is_expired ? "Admissions Open" : "Closed"}</span>
            </span>

            {listing.days_left !== null && !listing.is_expired && (
              <span className="inline-flex items-center gap-1 bg-error-container text-on-error-container px-3 py-1 rounded-full text-[12px] font-semibold">
                <AlarmClock className="w-4 h-4" />
                <span>{listing.days_left === 0 ? "Aaj aakhri din" : `${listing.days_left} din baqi`}</span>
              </span>
            )}

            <span className="inline-flex items-center gap-1 bg-secondary-fixed text-on-secondary-fixed px-3 py-1 rounded-full text-[12px] font-semibold">
              <BadgeCheck className="w-4 h-4" />
              <span>{listing.source.toUpperCase()} Verified Portal</span>
            </span>
          </div>

          {/* Key Facts Strip */}
          <div className="bg-surface-container-low px-4 py-2.5 rounded-lg flex flex-wrap items-center gap-y-1 gap-x-3 text-on-surface-variant font-mono text-[13px]">
            {listing.programs.length > 0 && (
              <>
                <span className="text-on-surface font-semibold">
                  {listing.programs.length} Programs Announced
                </span>
                <span className="text-outline-variant">•</span>
              </>
            )}
            <span>{locationText}</span>
            {primaryFee !== null && (
              <>
                <span className="text-outline-variant">•</span>
                <span>Fee from Rs. {primaryFee.toLocaleString()}</span>
              </>
            )}
          </div>

          {/* Dual Action CTAs */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href={applyHref}
              rel="noopener"
              target="_blank"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-primary-container text-on-primary text-[14px] font-bold hover:bg-primary transition-colors shadow-sm"
            >
              <span>Apply Online (Official Portal)</span>
              <ExternalLink className="w-4 h-4" />
            </a>
            <ReminderButton city={listing.cities[0]} variant="primary" label="Admission Reminder Lagayein" />
          </div>
        </div>
      </header>

      {/* Main 12-Column Grid */}
      <div className="max-w-[1280px] w-full mx-auto px-4 md:px-8 pt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Content Column (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-6 min-w-0">
          {/* 1. Interactive Eligibility Filter + Programs Table */}
          <AdmissionProgramsTable
            programs={listing.programs}
            sessionLabel={listing.kind === "admission" ? "Admission Session" : "Programs"}
          />

          {/* 2. Important Dates Schedule */}
          <section className="bg-surface-container-lowest p-5 rounded-xl border border-outline-variant/20 shadow-sm flex flex-col gap-4">
            <div className="flex items-center gap-2 border-b border-surface-container pb-3">
              <CalendarClock className="w-5 h-5 text-primary" />
              <h2 className="text-[18px] font-bold text-on-surface">
                Ahem Tareekhein &amp; Admission Schedule
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {listing.announce_date && (
                <div className="bg-surface-container-low p-3.5 rounded-lg">
                  <span className="text-[11px] font-semibold text-on-surface-variant uppercase">
                    Admission Notice Date
                  </span>
                  <div className="text-[16px] font-bold text-on-surface mt-1">
                    {formatFullDate(listing.announce_date)}
                  </div>
                </div>
              )}
              <div className="bg-surface-container-low p-3.5 rounded-lg">
                <span className="text-[11px] font-semibold text-error uppercase">
                  Form Submission Last Date
                </span>
                <div className="text-[16px] font-bold text-error mt-1">
                  {fullLastDate ?? "Official prospectus dekhein"}
                </div>
              </div>
              {listing.test_date && (
                <div className="bg-surface-container-low p-3.5 rounded-lg">
                  <span className="text-[11px] font-semibold text-on-surface-variant uppercase">
                    Entry Test Date
                  </span>
                  <div className="text-[16px] font-bold text-on-surface mt-1">
                    {formatFullDate(listing.test_date)}
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* 3. Fee Payment & Challan Guide */}
          <section className="bg-surface-container-lowest p-5 rounded-xl border border-outline-variant/20 shadow-sm flex flex-col gap-4">
            <div className="flex items-center gap-2 border-b border-surface-container pb-3">
              <Wallet className="w-5 h-5 text-primary" />
              <h2 className="text-[18px] font-bold text-on-surface">
                Fee Payment &amp; Challan Jama Karwane Ka Tareeqa
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {[
                {
                  n: "1",
                  t: "Challan Form Generate Karein",
                  d: "Official admission portal par form mukammal karne ke baad fee challan PDF save ya print karein.",
                },
                {
                  n: "2",
                  t: "1Link / Mobile App Se Adaigi",
                  d: "JazzCash, EasyPaisa ya bank app mein challan / 1Bill consumer number darj kar ke fee jama karein.",
                },
                {
                  n: "3",
                  t: "Bank Counter Par Cash Jama",
                  d: "Print shuda challan mutaliqa bank branch mein jama karwa kar stamped copy mehfooz rakhein.",
                },
                {
                  n: "4",
                  t: "Receipt Mehfooz Rakhein",
                  d: "Paid status confirm hone ke baad portal receipt aur tracking number apne paas save karein.",
                },
              ].map((s) => (
                <div key={s.n} className="bg-surface-container-low p-3.5 rounded-lg flex items-start gap-3">
                  <div className="w-7 h-7 rounded-full bg-primary text-on-primary text-[13px] font-bold flex items-center justify-center shrink-0">
                    {s.n}
                  </div>
                  <div>
                    <h3 className="text-[14px] font-bold text-on-surface">{s.t}</h3>
                    <p className="text-[12px] text-on-surface-variant mt-0.5 leading-relaxed">
                      {s.d}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 4. Official Links & Downloads */}
          <section className="bg-surface-container-lowest p-5 rounded-xl border border-outline-variant/20 shadow-sm flex flex-col gap-3">
            <h2 className="text-[18px] font-bold text-on-surface">
              Official Links &amp; Prospectus Downloads
            </h2>
            <div className="flex flex-col gap-2">
              <a
                href={applyHref}
                rel="noopener"
                target="_blank"
                className="p-3.5 rounded-lg bg-[#DCFCE7] text-[#14532D] flex items-center justify-between hover:opacity-90 transition-opacity"
              >
                <span className="text-[14px] font-bold">{orgShort} Official Admission Portal</span>
                <ExternalLink className="w-4 h-4" />
              </a>
              {listing.attachments.map((att) => (
                <a
                  key={att.url}
                  href={att.url}
                  rel="noopener"
                  target="_blank"
                  className="p-3.5 rounded-lg bg-surface-container-low hover:bg-surface-container flex items-center justify-between text-primary transition-colors"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <FileText className="w-4 h-4 shrink-0" />
                    <span className="text-[13px] font-semibold truncate">
                      {att.name || "Official Prospectus / Notice"}
                    </span>
                  </div>
                  <Download className="w-4 h-4 shrink-0" />
                </a>
              ))}
            </div>
          </section>

          {/* 5. WhatsApp Share */}
          <section className="bg-[#ECFDF5] p-5 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-[16px] font-bold text-[#065F46]">
                Doston ko tareekh nikalne se pehle agah karein
              </h3>
              <p className="text-[13px] text-[#047857] mt-0.5">
                Ek click se WhatsApp par share karein.
              </p>
            </div>
            <a
              href={`https://api.whatsapp.com/send?text=${whatsappText}`}
              rel="noopener noreferrer"
              target="_blank"
              className="inline-flex items-center justify-center gap-2 px-5 h-11 rounded-lg bg-[#10B981] hover:bg-[#059669] text-white text-[13px] font-bold shrink-0 transition-colors"
            >
              <Share2 className="w-4 h-4" />
              <span>WhatsApp Par Bhejein</span>
            </a>
          </section>
        </div>

        {/* Right Sticky Sidebar (4 cols) */}
        <aside className="lg:col-span-4 flex flex-col gap-4 lg:sticky lg:top-20">
          {/* Admission at a Glance */}
          <div className="bg-surface-container-lowest rounded-xl border border-outline-variant/20 shadow-sm overflow-hidden">
            <div className="bg-primary text-on-primary p-4 flex items-center justify-between">
              <span className="text-[15px] font-bold">Admission at a Glance</span>
              <Info className="w-4 h-4" />
            </div>
            <div className="p-4 flex flex-col gap-2.5 divide-y divide-surface-container text-[13px]">
              <div className="pt-1 first:pt-0">
                <span className="text-[11px] text-on-surface-variant uppercase block">
                  Idara (Institution)
                </span>
                <span className="font-bold text-on-surface">{orgName}</span>
              </div>
              <div className="pt-2">
                <span className="text-[11px] text-on-surface-variant uppercase block">
                  Location
                </span>
                <span className="font-semibold text-on-surface flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-secondary" />
                  {locationText}
                </span>
              </div>
              <div className="pt-2">
                <span className="text-[11px] text-on-surface-variant uppercase block">
                  Last Date
                </span>
                <span className="font-mono font-bold text-error">
                  {fullLastDate ?? "Prospectus dekhein"}
                </span>
              </div>
              {primaryFee !== null && (
                <div className="pt-2">
                  <span className="text-[11px] text-on-surface-variant uppercase block">
                    Challan / Starting Fee
                  </span>
                  <span className="font-mono font-bold text-primary">
                    Rs. {primaryFee.toLocaleString()}/-
                  </span>
                </div>
              )}
            </div>
          </div>

          <SidebarAlertBox orgLabel={orgShort} cityLabel={listing.cities[0] || "Pakistan"} />

          <div className="rounded-xl bg-surface-container p-4 text-[12px] text-on-surface-variant flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <p>
              <strong>Radically Honest Civic Utility:</strong> LastBell ek independent portal hai, {orgShort} ya HEC se rasmi taaluq nahi. Hamesha official prospectus se tasdeeq karein.
            </p>
          </div>
        </aside>
      </div>

      {/* Mobile Sticky Bottom Bar */}
      <div className="md:hidden fixed bottom-16 inset-x-0 z-30 bg-surface/95 backdrop-blur-md px-4 py-2.5 shadow-[0_-4px_12px_rgba(0,0,0,0.06)] flex items-center gap-2">
        <a
          href={applyHref}
          rel="noopener"
          target="_blank"
          className="flex-1 h-12 bg-primary-container active:bg-primary text-on-primary rounded-lg flex items-center justify-center gap-1.5 text-[14px] font-semibold shadow-sm"
        >
          <span>Apply Online</span>
          <ExternalLink className="w-4 h-4" />
        </a>
        <ReminderButton city={listing.cities[0]} label="Alert" variant="sticky" />
      </div>
    </div>
  );
}
