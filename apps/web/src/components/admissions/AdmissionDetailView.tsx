import Link from "next/link";
import {
  AlarmClock,
  BadgeCheck,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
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
import { AdmissionEligibilityChecker } from "@/components/admissions/AdmissionEligibilityChecker";
import { AdmissionProgramsTable } from "@/components/admissions/AdmissionProgramsTable";
import { PrintButton } from "@/components/listing/PrintButton";
import { ReminderButton } from "@/components/listing/ReminderButton";
import { ReportErrorButton } from "@/components/listing/ReportErrorModal";
import { SidebarAlertBox } from "@/components/listing/SidebarAlertBox";

interface FaqItem {
  question: string;
  answer: string;
}

function buildAdmissionFaqs(
  listing: ListingDetail,
  orgName: string,
  fullLastDate: string | null,
  primaryFee: number | null
): FaqItem[] {
  const viaNts = listing.programs.some((p) => p.via_nts);
  return [
    {
      question: `${orgName} admissions mein apply karne ki aakhri tareekh kya hai?`,
      answer: fullLastDate
        ? `Official schedule ke mutabiq online form aur challan jama karwane ki aakhri tareekh ${fullLastDate} hai. Aakhri din ke rush se bachne ke liye pehle apply karein.`
        : "Aakhri tareekh ki tasdeeq ke liye official admission portal aur prospectus dekhein.",
    },
    {
      question: "Kya online apply aur fee challan jama karwana zaruri hai?",
      answer:
        primaryFee !== null
          ? `Ji haan, official portal par form mukammal karne ke baad Rs. ${primaryFee.toLocaleString()} ka challan official hidayat ke mutabiq jama karwayein aur receipt mehfooz rakhein.`
          : "Ji haan, official admission portal par online form submit karne ke baad prescribed fee challan jama karwana lazmi hai.",
    },
    {
      question: "Kya is admission ke liye entry test ya NTS test zaruri hai?",
      answer: viaNts
        ? "Announced programs mein se kuch programs ke liye NTS / entry test shamil hai. Har program ke aage test aur eligibility details table mein darj hain."
        : listing.test_date
          ? `Entry test ${formatFullDate(listing.test_date)} ko schedule hai. Roll number slip, syllabus aur test ki tafseel official portal par dekhein.`
          : "Eligibility aur entry test ki shart har program ke mutabiq mukhtalif ho sakti hai; upar Programs Table mein apna matlooba program check karein.",
    },
    {
      question: "DeadlineBell par di gayi maloomat ki tasdeeq kaise hoti hai?",
      answer: `DeadlineBell par di gayi maloomat ${orgName} ke official portal aur notice se li jati hai. Apply karne se pehle hamesha official advert aur prospectus se tasdeeq karein.`,
    },
  ];
}

/**
 * Responsive detail view for university, nursing, and college admission listings.
 * Includes structured SEO JSON-LD, live eligibility checker, programs filter, timeline, and FAQs.
 */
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
  const updatedDate = formatFullDate(listing.updated_at);
  const shortLastDate = formatShortDate(listing.last_date);
  const locationText =
    [...listing.cities, ...listing.provinces].join(", ") || "All Pakistan";
  const applyHref = listing.apply_url || listing.url;
  const canonicalUrl = `https://lastbell.pk/jobs/${listing.slug || slug}`;
  const primaryFee =
    listing.programs.find((p) => p.fee_pkr !== null)?.fee_pkr ??
    listing.vacancies.find((v) => v.fee_pkr !== null)?.fee_pkr ??
    null;
  const viaNtsAny = listing.programs.some((p) => p.via_nts);
  const whatsappText = encodeURIComponent(
    `${listing.title}${shortLastDate ? ` (Last Date: ${shortLastDate})` : ""}. Official admission details: ${canonicalUrl}`
  );

  const faqItems = buildAdmissionFaqs(listing, orgName, fullLastDate, primaryFee);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://lastbell.pk/" },
          { "@type": "ListItem", position: 2, name: "Admissions", item: "https://lastbell.pk/admissions" },
          { "@type": "ListItem", position: 3, name: listing.title, item: canonicalUrl },
        ],
      },
      {
        "@type": "EducationalOccupationalProgram",
        name: listing.title,
        provider: {
          "@type": "EducationalOrganization",
          name: orgName,
        },
        url: canonicalUrl,
        applicationDeadline: listing.last_date ?? undefined,
      },
      {
        "@type": "FAQPage",
        mainEntity: faqItems.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      },
    ],
  };

  return (
    <div className="w-full flex flex-col pb-24 md:pb-12">
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        type="application/ld+json"
      />

      {/* Breadcrumb Bar */}
      <section className="w-full bg-surface-container-low py-3 border-b border-outline-variant">
        <div className="max-w-[1140px] mx-auto px-4 md:px-8 flex flex-wrap items-center justify-between gap-2 text-[14px]">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 font-semibold text-on-surface-variant overflow-x-auto whitespace-nowrap no-scrollbar"
          >
            <Link href="/" className="hover:text-primary flex items-center gap-1">
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </Link>
            <span className="text-on-surface-variant">›</span>
            <Link href="/admissions" className="hover:text-primary">
              Admissions
            </Link>
            {listing.cities[0] && (
              <>
                <span className="text-on-surface-variant">›</span>
                <span>{listing.cities[0]}</span>
              </>
            )}
            <span className="text-on-surface-variant">›</span>
            <span className="text-on-surface font-bold truncate">{orgShort}</span>
          </nav>

          <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
            {updatedDate && (
              <div className="inline-flex items-center gap-2 tabular-nums text-[14px] text-on-surface-variant bg-surface-container-lowest px-3 py-1 rounded-full border border-outline-variant">
                <span>Last updated {updatedDate}</span>
              </div>
            )}
            {listing.verified && (
              <div className="inline-flex items-center gap-2 text-[14px] font-semibold text-primary bg-primary-fixed px-3 py-1 rounded-full">
                <BadgeCheck className="w-4 h-4" />
                <span>Verified</span>
              </div>
            )}
            <div className="hidden md:flex items-center gap-2">
              <PrintButton />
              <ReportErrorButton listingId={listing.id} />
            </div>
          </div>
        </div>
      </section>

      {/* Hero Admission Strip */}
      <header className="w-full bg-surface-container-lowest py-6 md:py-8 border-b border-outline-variant">
        <div className="max-w-[1140px] mx-auto px-4 md:px-8 flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2 text-[14px] font-bold">
            <span className="bg-primary text-on-primary px-3 py-1 rounded-full uppercase">
              {locationText}
            </span>
            <span className="text-primary">{orgName}</span>
          </div>

          <h1 className="text-[24px] md:text-[30px] font-bold text-ink tracking-tight leading-snug max-w-5xl">
            {listing.title}
            {shortLastDate ? `, Last Date ${shortLastDate}` : ""}
          </h1>

          {/* Status Chips */}
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-[14px] font-semibold ${
                listing.status === "open" && !listing.is_expired
                  ? "bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]"
                  : "bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]"
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {listing.status === "open" && !listing.is_expired ? "Admissions Open" : "Closed"}
              </span>
            </span>

            {listing.days_left !== null &&
              !listing.is_expired &&
              listing.days_left <= 7 && (
                <span
                  className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-[14px] font-semibold ${
                    listing.days_left <= 3
                      ? "bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]"
                      : "bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]"
                  }`}
                >
                  <AlarmClock className="w-4 h-4" />
                  <span>
                    {listing.days_left === 0 ? "Aaj aakhri din" : `${listing.days_left} din baqi`}
                  </span>
                </span>
              )}

            <span className="inline-flex items-center gap-2 bg-surface-container-low text-on-surface-variant px-3 py-1 rounded-full text-[14px] font-semibold">
              <span>{listing.source.toUpperCase()}</span>
            </span>

            {viaNtsAny && (
              <span className="inline-flex items-center gap-1 bg-primary-fixed text-on-primary-fixed px-3 py-1 rounded-full text-[14px] font-semibold">
                <span>NTS / Entry Test Included</span>
              </span>
            )}
          </div>

          {/* Key Facts Strip */}
          <div className="bg-surface-container-low px-4 py-3 rounded-lg flex flex-wrap items-center gap-y-1 gap-x-3 text-on-surface-variant tabular-nums text-[14px]">
            {listing.programs.length > 0 && (
              <>
                <span className="text-on-surface font-semibold">
                  {listing.programs.length} Programs Announced
                </span>
                <span className="text-on-surface-variant">•</span>
              </>
            )}
            <span>{locationText}</span>
            {primaryFee !== null && (
              <>
                <span className="text-on-surface-variant">•</span>
                <span>Fee from Rs. {primaryFee.toLocaleString()}</span>
              </>
            )}
            {shortLastDate && (
              <>
                <span className="text-on-surface-variant">•</span>
                <span className="text-secondary font-semibold">Last Date: {shortLastDate}</span>
              </>
            )}
          </div>

          {/* Dual Action CTAs */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href={applyHref}
              rel="noopener"
              target="_blank"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-primary text-on-primary text-[14px] font-bold hover:bg-ink transition-colors"
            >
              <span>Apply Online (Official Portal)</span>
              <ExternalLink className="w-4 h-4" />
            </a>
            <ReminderButton
              city={listing.cities[0]}
              variant="primary"
              label="Admission Reminder Lagayein"
            />
          </div>
        </div>
      </header>

      {/* Main 12-Column Grid */}
      <div className="max-w-[1140px] w-full mx-auto px-4 md:px-8 pt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Content Column (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-6 min-w-0">
          {/* 1. Interactive Eligibility Checker */}
          <AdmissionEligibilityChecker
            programs={listing.programs}
            provinces={listing.provinces}
            orgShort={orgShort}
          />

          {/* 2. Interactive Eligibility Filter + Programs Table */}
          <AdmissionProgramsTable
            programs={listing.programs}
            sessionLabel={listing.kind === "admission" ? "Admission Session" : "Programs"}
          />

          {/* 3. Official Admission Schedule (Timeline Card) */}
          <section
            id="schedule-table"
            className="bg-surface-container-lowest p-5 md:p-6 rounded-lg border border-outline-variant flex flex-col gap-5"
          >
            <div className="flex items-center justify-between flex-wrap gap-2 border-b border-outline-variant pb-3">
              <div className="flex items-center gap-2">
                <CalendarClock className="w-5 h-5 text-primary" />
                <h2 className="text-[18px] font-bold text-on-surface">
                  Ahem Tareekhein &amp; Admission Schedule
                </h2>
              </div>
              {listing.days_left !== null && !listing.is_expired && listing.days_left <= 10 && (
                <span className="px-3 py-1 rounded-full bg-error-container text-on-error-container border border-[#FECACA] text-[14px] font-bold">
                  {shortLastDate ? `${shortLastDate}: Last Date Approaching` : "Closing Soon"}
                </span>
              )}
            </div>

            <div className="relative pl-6 space-y-5 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-surface-container-low">
              {listing.announce_date && (
                <div className="relative flex flex-col gap-1">
                  <span className="absolute -left-6 top-1 w-4 h-4 rounded-full bg-secondary" />
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="tabular-nums text-[14px] font-bold text-on-surface">
                      {formatFullDate(listing.announce_date)}
                    </span>
                    <span className="px-2 py-1 rounded text-[14px] bg-surface-container-low text-secondary font-semibold">
                      Notice Published
                    </span>
                  </div>
                  <p className="text-[14px] text-on-surface-variant">
                    Official admission notice aur online application portal live hua.
                  </p>
                </div>
              )}

              <div className="relative flex flex-col gap-1">
                <span className="absolute -left-6 top-1 w-4 h-4 rounded-full bg-tertiary-fixed-dim" />
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="tabular-nums text-[14px] font-bold text-on-error-container">
                    {fullLastDate ?? "Official prospectus dekhein"}
                  </span>
                  {listing.days_left !== null && !listing.is_expired && listing.days_left <= 7 && (
                    <span
                      className={`px-2 py-1 rounded-full border text-[14px] font-bold ${
                        listing.days_left <= 3
                          ? "bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]"
                          : "bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]"
                      }`}
                    >
                      {listing.days_left === 0 ? "Aaj Aakhri Din" : `${listing.days_left} Din Baqi`}
                    </span>
                  )}
                </div>
                <p className="text-[14px] font-semibold text-on-surface">
                  Online Form &amp; Challan Submission Last Date
                </p>
                <p className="text-[14px] text-on-surface-variant">
                  Fee verification aur final document submission is tareekh ke baad band ho jayegi.
                </p>
              </div>

              {listing.test_date && (
                <div className="relative flex flex-col gap-1">
                  <span className="absolute -left-6 top-1 w-4 h-4 rounded-full bg-surface-dim" />
                  <span className="tabular-nums text-[14px] font-semibold text-on-surface">
                    {formatFullDate(listing.test_date)}
                  </span>
                  <p className="text-[14px] font-semibold text-on-surface">
                    Entry Test / Screening Date
                  </p>
                  <p className="text-[14px] text-on-surface-variant">
                    Roll number slip aur test center ki maloomat official portal par jari hogi.
                  </p>
                </div>
              )}

              {listing.deadline_changes.map((dc, idx) => (
                <div key={`${dc.detected_at}-${idx}`} className="relative flex flex-col gap-1">
                  <span className="absolute -left-6 top-1 w-4 h-4 rounded-full bg-primary" />
                  <span className="tabular-nums text-[14px] font-semibold text-primary">
                    Corrigendum Detected ({formatShortDate(dc.detected_at) ?? dc.detected_at})
                  </span>
                  <p className="text-[14px] text-on-surface-variant">
                    Deadline updated from {formatShortDate(dc.old_date) ?? "N/A"} to{" "}
                    {formatShortDate(dc.new_date) ?? "N/A"}.
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 4. Fee Payment & Challan Guide */}
          <section className="bg-surface-container-lowest p-5 md:p-6 rounded-lg border border-outline-variant flex flex-col gap-4">
            <div className="flex items-center gap-2 border-b border-outline-variant pb-3">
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
                <div
                  key={s.n}
                  className="border-t border-outline-variant pt-3 flex items-start gap-3"
                >
                  <div className="w-7 h-7 rounded-full bg-primary text-on-primary text-[14px] font-bold flex items-center justify-center shrink-0">
                    {s.n}
                  </div>
                  <div>
                    <h3 className="text-[14px] font-bold text-on-surface">{s.t}</h3>
                    <p className="text-[14px] text-on-surface-variant mt-1 leading-relaxed">
                      {s.d}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 5. Official Links & Downloads */}
          <section
            id="portal-links"
            className="bg-surface-container-lowest p-5 md:p-6 rounded-lg border border-outline-variant flex flex-col gap-3"
          >
            <div>
              <h2 className="text-[18px] font-bold text-on-surface">
                Official Links &amp; Prospectus Downloads
              </h2>
              <p className="text-[14px] text-on-surface-variant">
                Direct primary sources without intermediaries
              </p>
            </div>
            <div className="flex flex-col divide-y divide-outline-variant">
              <a
                href={applyHref}
                rel="noopener"
                target="_blank"
                className="py-3 flex items-center justify-between gap-2 text-primary hover:underline"
              >
                <span className="text-[14px] font-bold truncate">
                  {orgShort} Official Admission Portal
                </span>
                <ExternalLink className="w-4 h-4 shrink-0" />
              </a>
              {listing.attachments.map((att) => (
                <a
                  key={att.url}
                  href={att.url}
                  rel="noopener"
                  target="_blank"
                  className="py-3 flex items-center justify-between gap-2 text-primary hover:underline"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <FileText className="w-4 h-4 shrink-0" />
                    <span className="text-[14px] font-semibold truncate">
                      {att.name || "Official Prospectus / Notice"}
                    </span>
                  </div>
                  <Download className="w-4 h-4 shrink-0" />
                </a>
              ))}
            </div>
          </section>

          {/* 6. WhatsApp Share */}
          <section className="bg-surface-container-lowest p-5 rounded-lg border border-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-[16px] font-bold text-on-surface">
                Doston ko tareekh nikalne se pehle agah karein
              </h3>
              <p className="text-[14px] text-on-surface-variant mt-1">
                Ek click se WhatsApp par share karein.
              </p>
            </div>
            <a
              href={`https://api.whatsapp.com/send?text=${whatsappText}`}
              rel="noopener noreferrer"
              target="_blank"
              className="inline-flex items-center justify-center gap-2 px-5 h-11 rounded-lg bg-surface border border-outline-variant text-primary text-[14px] font-bold shrink-0 hover:bg-primary-fixed transition-colors"
            >
              <Share2 className="w-4 h-4" />
              <span>WhatsApp Par Bhejein</span>
            </a>
          </section>

          {/* 7. FAQ Accordion (synced with FAQPage JSON-LD) */}
          <section className="bg-surface-container-lowest p-5 md:p-6 rounded-lg border border-outline-variant flex flex-col gap-4">
            <div>
              <h2 className="text-[18px] font-bold text-on-surface">
                Frequently Asked Questions (Ahem Sawalat)
              </h2>
              <p className="text-[14px] text-on-surface-variant">
                {orgShort} admissions se mutalliq ummedwaron ke aam sawalat ke jawabat
              </p>
            </div>
            <div className="flex flex-col gap-3">
              {faqItems.map((faq, index) => (
                <details
                  key={faq.question}
                  open={index === 0}
                  className="group p-4 bg-surface-container-lowest rounded-lg border border-outline-variant"
                >
                  <summary className="flex justify-between items-center cursor-pointer list-none text-[14px] font-semibold text-on-surface gap-2">
                    <span>{faq.question}</span>
                    <ChevronDown className="w-4 h-4 text-on-surface-variant shrink-0 group-open:rotate-180 transition-transform" />
                  </summary>
                  <p className="text-[14px] text-on-surface-variant pt-3 leading-relaxed">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </section>
        </div>

        {/* Right Sticky Sidebar (4 cols) */}
        <aside className="lg:col-span-4 flex flex-col gap-4 lg:sticky lg:top-20">
          {/* Admission at a Glance */}
          <div className="bg-surface-container-lowest rounded-lg border border-outline-variant overflow-hidden">
            <div className="p-4 flex items-center justify-between border-b border-outline-variant">
              <span className="text-[16px] font-bold text-on-surface">Admission at a Glance</span>
              <Info className="w-4 h-4 text-primary" />
            </div>
            <div className="p-4 flex flex-col gap-3 divide-y divide-outline-variant text-[14px]">
              <div className="pt-1 first:pt-0">
                <span className="text-[14px] text-on-surface-variant uppercase block">
                  Idara (Institution)
                </span>
                <span className="font-bold text-on-surface">{orgName}</span>
              </div>
              <div className="pt-2">
                <span className="text-[14px] text-on-surface-variant uppercase block">
                  Location
                </span>
                <span className="font-semibold text-on-surface flex items-center gap-1 mt-1">
                  <MapPin className="w-3.5 h-3.5 text-secondary" />
                  {locationText}
                </span>
              </div>
              {listing.programs.length > 0 && (
                <div className="pt-2 flex items-center justify-between">
                  <span className="text-[14px] text-on-surface-variant uppercase">
                    Announced Programs
                  </span>
                  <span className="tabular-nums font-bold text-primary">
                    {listing.programs.length} Programs
                  </span>
                </div>
              )}
              <div className="pt-2">
                <span className="text-[14px] text-on-surface-variant uppercase block">
                  Last Date
                </span>
                <span className="tabular-nums font-bold text-on-error-container">
                  {fullLastDate ?? "Prospectus dekhein"}
                </span>
              </div>
              {primaryFee !== null && (
                <div className="pt-2">
                  <span className="text-[14px] text-on-surface-variant uppercase block">
                    Challan / Starting Fee
                  </span>
                  <span className="tabular-nums font-bold text-primary">
                    Rs. {primaryFee.toLocaleString()}/-
                  </span>
                </div>
              )}

              <div className="pt-3 flex flex-col gap-2">
                <a
                  href={applyHref}
                  rel="noopener"
                  target="_blank"
                  className="w-full py-3 px-4 rounded-lg bg-primary text-on-primary text-center text-[14px] font-bold hover:bg-ink transition-colors flex items-center justify-center gap-2"
                >
                  <span>Apply Online (Official Portal)</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
                <ReminderButton
                  city={listing.cities[0]}
                  variant="primary"
                  label="Admission Reminder Lagayein"
                />
              </div>
            </div>
          </div>

          <SidebarAlertBox orgLabel={orgShort} cityLabel={listing.cities[0] || "Pakistan"} />

          <div className="rounded-lg bg-surface-container p-4 text-[14px] text-on-surface-variant flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-primary shrink-0 mt-1" />
            <p>
              DeadlineBell ek independent website hai, kisi sarkari idare se taaluq nahi. Hamesha official advert se confirm karein.
            </p>
          </div>
        </aside>
      </div>

      {/* Mobile Sticky Bottom Bar */}
      <div className="md:hidden fixed bottom-16 inset-x-0 z-30 bg-surface-container-lowest border-t border-outline-variant px-4 py-3 flex items-center gap-2">
        <div className="flex flex-col flex-1 min-w-0">
          <span className="text-[14px] font-bold text-on-surface flex items-center gap-1 truncate">
            <span className="w-1.5 h-1.5 rounded-full bg-tertiary-fixed-dim shrink-0" />
            {shortLastDate
              ? `${shortLastDate}${listing.days_left !== null && !listing.is_expired ? ` (${listing.days_left} din baqi)` : ""}`
              : "Admissions Open"}
          </span>
          <span className="text-[14px] font-bold text-on-surface truncate">
            {primaryFee !== null
              ? `Fee Rs. ${primaryFee.toLocaleString()}`
              : `${listing.programs.length} Programs`}
          </span>
        </div>
        <ReminderButton city={listing.cities[0]} label="Alert" variant="sticky" />
        <a
          href={applyHref}
          rel="noopener"
          target="_blank"
          className="h-11 px-4 bg-primary hover:bg-ink text-on-primary rounded-lg flex items-center justify-center gap-2 text-[14px] font-bold shrink-0"
        >
          <span>Apply Online</span>
          <ExternalLink className="w-4 h-4" />
        </a>
      </div>
    </div>
  );
}
