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
          ? `Ji haan, official portal par form mukammal karne ke baad Rs. ${primaryFee.toLocaleString()} ka challan 1Link / bank branch ke zariye jama karwana aur receipt upload karna lazmi hai.`
          : "Ji haan, official admission portal par online form submit karne ke baad prescribed fee challan jama karwana lazmi hai.",
    },
    {
      question: "Kya is admission ke liye entry test ya NTS test zaruri hai?",
      answer: viaNts
        ? "Announced programs mein se kuch programs ke liye NTS / entry test shamil hai. Har program ke aage test aur eligibility details table mein darj hain."
        : listing.test_date
          ? `Entry test ${formatFullDate(listing.test_date)} ko schedule hai. Mukammal syllabus aur roll number slip official portal par jari hogi.`
          : "Eligibility aur entry test ki shart har program ke mutabiq mukhtalif ho sakti hai; upar Programs Table mein apna matlooba program check karein.",
    },
    {
      question: "LastBell par di gayi maloomat ki tasdeeq kaise hoti hai?",
      answer: `LastBell har admission notice ko barah-e-rast ${orgName} ke official portal aur gazette notification se match karta hai aur direct official apply link faraham karta hai.`,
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
    `${listing.title}${shortLastDate ? ` (Last Date: ${shortLastDate})` : ""} — Official admission details: ${canonicalUrl}`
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
        numberOfCredits: listing.programs.length > 0 ? listing.programs.length : undefined,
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
            <span className="text-outline-variant">›</span>
            <Link href="/admissions" className="hover:text-primary">
              Admissions
            </Link>
            {listing.cities[0] && (
              <>
                <span className="text-outline-variant">›</span>
                <span>{listing.cities[0]}</span>
              </>
            )}
            <span className="text-outline-variant">›</span>
            <span className="text-on-surface font-bold truncate">{orgShort}</span>
          </nav>

          <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
            <div className="inline-flex items-center gap-1.5 font-mono text-[11px] text-secondary bg-surface-container-lowest px-3 py-1 rounded-full shadow-sm">
              <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse shrink-0" />
              <span>Verified against {orgShort} Official Portal</span>
            </div>
            <div className="hidden md:flex items-center gap-2">
              <PrintButton />
              <ReportErrorButton listingId={listing.id} />
            </div>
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
            <span className="inline-flex items-center gap-1.5 bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full text-[12px] font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {listing.status === "open" && !listing.is_expired ? "Admissions Open" : "Closed"}
              </span>
            </span>

            {listing.days_left !== null && !listing.is_expired && (
              <span className="inline-flex items-center gap-1.5 bg-amber-100 text-amber-900 px-3 py-1 rounded-full text-[12px] font-semibold">
                <AlarmClock className="w-4 h-4" />
                <span>
                  {listing.days_left === 0 ? "Aaj aakhri din" : `${listing.days_left} din baqi`}
                </span>
              </span>
            )}

            <span className="inline-flex items-center gap-1.5 bg-secondary-fixed text-on-secondary-fixed px-3 py-1 rounded-full text-[12px] font-semibold">
              <BadgeCheck className="w-4 h-4" />
              <span>{listing.source.toUpperCase()} Verified Portal</span>
            </span>

            {viaNtsAny && (
              <span className="inline-flex items-center gap-1 bg-primary-fixed text-on-primary-fixed px-3 py-1 rounded-full text-[12px] font-semibold">
                <span>NTS / Entry Test Included</span>
              </span>
            )}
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
            {shortLastDate && (
              <>
                <span className="text-outline-variant">•</span>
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
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-primary-container text-on-primary text-[14px] font-bold hover:bg-primary transition-colors shadow-sm"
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
      <div className="max-w-[1280px] w-full mx-auto px-4 md:px-8 pt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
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
            className="bg-surface-container-lowest p-5 md:p-6 rounded-xl border border-outline-variant/20 shadow-sm flex flex-col gap-5"
          >
            <div className="flex items-center justify-between flex-wrap gap-2 border-b border-surface-container pb-3">
              <div className="flex items-center gap-2">
                <CalendarClock className="w-5 h-5 text-primary" />
                <h2 className="text-[18px] font-bold text-on-surface">
                  Ahem Tareekhein &amp; Admission Schedule
                </h2>
              </div>
              {listing.days_left !== null && !listing.is_expired && listing.days_left <= 10 && (
                <span className="px-3 py-1 rounded-full bg-error-container text-on-error-container text-[12px] font-bold">
                  {shortLastDate ? `${shortLastDate}: Last Date Approaching` : "Closing Soon"}
                </span>
              )}
            </div>

            <div className="relative pl-6 space-y-5 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-surface-container-high">
              {listing.announce_date && (
                <div className="relative flex flex-col gap-1">
                  <span className="absolute -left-6 top-1 w-4 h-4 rounded-full bg-secondary" />
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-[14px] font-bold text-on-surface">
                      {formatFullDate(listing.announce_date)}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[11px] bg-surface-container-low text-secondary font-semibold">
                      Notice Published
                    </span>
                  </div>
                  <p className="text-[13px] text-on-surface-variant">
                    Official admission notice aur online application portal live hua.
                  </p>
                </div>
              )}

              <div className="relative flex flex-col gap-1">
                <span className="absolute -left-6 top-1 w-4 h-4 rounded-full bg-tertiary-fixed-dim ring-4 ring-amber-100" />
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-[14px] font-bold text-error">
                    {fullLastDate ?? "Official prospectus dekhein"}
                  </span>
                  {listing.days_left !== null && !listing.is_expired && (
                    <span className="px-2 py-0.5 rounded text-[11px] bg-amber-100 text-amber-900 font-bold">
                      {listing.days_left === 0 ? "Aaj Aakhri Din" : `${listing.days_left} Din Baqi`}
                    </span>
                  )}
                </div>
                <p className="text-[14px] font-semibold text-on-surface">
                  Online Form &amp; Challan Submission Last Date
                </p>
                <p className="text-[12px] text-on-surface-variant">
                  Fee verification aur final document submission is tareekh ke baad band ho jayegi.
                </p>
              </div>

              {listing.test_date && (
                <div className="relative flex flex-col gap-1">
                  <span className="absolute -left-6 top-1 w-4 h-4 rounded-full bg-surface-dim" />
                  <span className="font-mono text-[14px] font-semibold text-on-surface">
                    {formatFullDate(listing.test_date)}
                  </span>
                  <p className="text-[14px] font-semibold text-on-surface">
                    Entry Test / Screening Date
                  </p>
                  <p className="text-[12px] text-on-surface-variant">
                    Roll number slip aur test center ki maloomat official portal par jari hogi.
                  </p>
                </div>
              )}

              {listing.deadline_changes.map((dc, idx) => (
                <div key={`${dc.detected_at}-${idx}`} className="relative flex flex-col gap-1">
                  <span className="absolute -left-6 top-1 w-4 h-4 rounded-full bg-primary" />
                  <span className="font-mono text-[13px] font-semibold text-primary">
                    Corrigendum Detected ({formatShortDate(dc.detected_at) ?? dc.detected_at})
                  </span>
                  <p className="text-[12px] text-on-surface-variant">
                    Deadline updated from {formatShortDate(dc.old_date) ?? "N/A"} to{" "}
                    {formatShortDate(dc.new_date) ?? "N/A"}.
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 4. Fee Payment & Challan Guide */}
          <section className="bg-surface-container-lowest p-5 md:p-6 rounded-xl border border-outline-variant/20 shadow-sm flex flex-col gap-4">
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
                <div
                  key={s.n}
                  className="bg-surface-container-low p-3.5 rounded-lg flex items-start gap-3"
                >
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

          {/* 5. Official Links & Downloads */}
          <section
            id="portal-links"
            className="bg-surface-container-lowest p-5 md:p-6 rounded-xl border border-outline-variant/20 shadow-sm flex flex-col gap-3"
          >
            <div>
              <h2 className="text-[18px] font-bold text-on-surface">
                Official Links &amp; Prospectus Downloads
              </h2>
              <p className="text-[12px] text-on-surface-variant">
                Direct primary sources without intermediaries
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <a
                href={applyHref}
                rel="noopener"
                target="_blank"
                className="p-3.5 rounded-lg bg-[#DCFCE7] text-[#14532D] flex items-center justify-between hover:opacity-90 transition-opacity"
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

          {/* 6. WhatsApp Share */}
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

          {/* 7. FAQ Accordion (synced with FAQPage JSON-LD) */}
          <section className="bg-surface-container-lowest p-5 md:p-6 rounded-xl border border-outline-variant/20 shadow-sm flex flex-col gap-4">
            <div>
              <h2 className="text-[18px] font-bold text-on-surface">
                Frequently Asked Questions (Ahem Sawalat)
              </h2>
              <p className="text-[12px] text-on-surface-variant">
                {orgShort} admissions se mutalliq ummedwaron ke aam sawalat ke jawabat
              </p>
            </div>
            <div className="flex flex-col gap-2.5">
              {faqItems.map((faq, index) => (
                <details
                  key={faq.question}
                  open={index === 0}
                  className="group p-3.5 bg-surface-container-low rounded-lg"
                >
                  <summary className="flex justify-between items-center cursor-pointer list-none text-[14px] font-semibold text-on-surface gap-2">
                    <span>{faq.question}</span>
                    <ChevronDown className="w-4 h-4 text-outline shrink-0 group-open:rotate-180 transition-transform" />
                  </summary>
                  <p className="text-[13px] text-on-surface-variant pt-2.5 leading-relaxed">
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
              {listing.programs.length > 0 && (
                <div className="pt-2 flex items-center justify-between">
                  <span className="text-[11px] text-on-surface-variant uppercase">
                    Announced Programs
                  </span>
                  <span className="font-mono font-bold text-primary">
                    {listing.programs.length} Programs
                  </span>
                </div>
              )}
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

              <div className="pt-3 flex flex-col gap-2">
                <a
                  href={applyHref}
                  rel="noopener"
                  target="_blank"
                  className="w-full py-2.5 px-4 rounded-lg bg-primary-container text-on-primary text-center text-[13px] font-bold hover:bg-primary transition-colors flex items-center justify-center gap-1.5 shadow-sm"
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

          <div className="rounded-xl bg-surface-container p-4 text-[12px] text-on-surface-variant flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <p>
              <strong>Radically Honest Civic Utility:</strong> LastBell ek independent portal hai,{" "}
              {orgShort} ya HEC se rasmi taaluq nahi. Hamesha official prospectus se tasdeeq karein.
            </p>
          </div>
        </aside>
      </div>

      {/* Mobile Sticky Bottom Bar */}
      <div className="md:hidden fixed bottom-16 inset-x-0 z-30 bg-surface-container-lowest/95 backdrop-blur-md px-4 py-2.5 shadow-[0_-4px_12px_rgba(0,0,0,0.06)] flex items-center gap-2">
        <div className="flex flex-col flex-1 min-w-0">
          <span className="text-[11px] font-bold text-amber-800 flex items-center gap-1 truncate">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-600 shrink-0" />
            {shortLastDate
              ? `${shortLastDate}${listing.days_left !== null && !listing.is_expired ? ` (${listing.days_left}d left)` : ""}`
              : "Admissions Open"}
          </span>
          <span className="text-[13px] font-bold text-on-surface truncate">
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
          className="h-11 px-4 bg-primary-container active:bg-primary text-on-primary rounded-lg flex items-center justify-center gap-1.5 text-[13px] font-bold shadow-sm shrink-0"
        >
          <span>Apply Online</span>
          <ExternalLink className="w-4 h-4" />
        </a>
      </div>
    </div>
  );
}
