import Link from "next/link";
import {
  AlarmClock,
  ArrowRight,
  BellRing,
  Building2,
  CheckCircle2,
  ChevronDown,
  FileCheck2,
  GraduationCap,
  Info,
  Landmark,
  Lock,
  ShieldCheck,
  SlidersHorizontal,
  Timer,
} from "lucide-react";
import { getHubs, getListings, getStats } from "@/lib/api/client";
import { daysLeftPkt, formatBpsRange, formatShortDate, isTodayPkt, listingHref } from "@/lib/domain/dates";
import { AlertTriggerButton } from "@/components/alerts/AlertTriggerButton";
import { HeroAlertForm } from "@/components/home/HeroAlertForm";
import { ListingCard } from "@/components/listing/ListingCard";

export const revalidate = 60;

const COMMISSIONS = [
  { slug: "/nts", code: "NTS", region: "National" },
  { slug: "/ppsc", code: "PPSC", region: "Punjab" },
  { slug: "/fpsc", code: "FPSC", region: "Federal" },
  { slug: "/org/spsc", code: "SPSC", region: "Sindh" },
  { slug: "/org/kppsc", code: "KPPSC", region: "KPK" },
  { slug: "/org/bpsc", code: "BPSC", region: "Balochistan" },
];

const POPULAR_AGENCIES = [
  { slug: "/org/pak-army", label: "Pak Army" },
  { slug: "/org/punjab-police", label: "Police Range" },
  { slug: "/org/fia", label: "FIA Bureau" },
  { slug: "/org/nadra", label: "NADRA" },
  { slug: "/org/wapda", label: "WAPDA" },
  { slug: "/org/asf", label: "ASF Forces" },
  { slug: "/org/ministry-of-defence", label: "MoD Defence" },
  { slug: "/org/pakistan-railways", label: "Pak Railways" },
];

const FAQS = [
  {
    q: "LastBell par jobs authentic kaise hoti hain?",
    a: "LastBell par har ek listing official national daily newspapers aur direct commission/testing agency portals (PPSC, FPSC, NTS, STS) ke circulars se tasdeeq shuda hoti hai. Hum kisi social media rumour ya unverified post ko shamil nahi karte.",
  },
  {
    q: "Kya alert lagane ke koi charges ya fees hain?",
    a: "Bilkul nahi! LastBell ek public civic utility service hai. Email aur notification alerts 100% muft hain aur hum kisi candidate se koi membership ya subscription fee charge nahi karte.",
  },
  {
    q: "Mujhe reminder kab receive hoga?",
    a: "Jaise hi aap kisi category ya job ko subscribe karte hain, nayi vacancy ka email fori pohanchta hai. Iske ilawa application jama karwane ki aakhri tareekh (Last Date) se theek 48 ghantay pehle aapko LastBell reminder bheja jata hai taake aapka challan ya form miss na ho.",
  },
  {
    q: "Kya mujhe CNIC number ya personal documents dene pareinge?",
    a: "Hargiz nahi! LastBell par koi bhi personal identity documents ya CNIC number darkar nahi hota. Hum sirf aapka email alerts bhejne ke liye istemal karte hain. Form aur documents hamesha direct mutaliqa sarkari idare ki website par hi jama hote hain.",
  },
  {
    q: "Agar kisi job ki last date barh jaye to kya pata chalega?",
    a: 'Jee haan! Jab bhi koi sarkari idara corrigendum ya extension circular jari karta hai, LastBell us listing ko "Date Extended" badge ke sath update karta hai aur subscribed candidates ko fori email notification dispatch karta hai.',
  },
];

export default async function HomePage() {
  const [stats, hubs, urgent, fresh, admissions] = await Promise.all([
    getStats(),
    getHubs(),
    getListings({ sort: "closing_soon", limit: 6 }),
    getListings({ kind: "job", sort: "newest", limit: 24 }),
    getListings({ kind: "admission", limit: 4 }),
  ]);

  const todayJobs = fresh.items.filter((item) => isTodayPkt(item.first_seen_at));
  const freshList = todayJobs.length > 0 ? todayJobs.slice(0, 6) : fresh.items.slice(0, 6);

  const cityHubs = hubs.filter((h) => h.kind === "city").slice(0, 8);
  const topCities = cityHubs.slice(0, 5);
  const hubCountBySlug = new Map(hubs.map((h) => [h.slug.toLowerCase(), h.open_count]));
  const openTotal = Object.values(stats.open_listings).reduce((sum, n) => sum + n, 0);

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <div className="w-full max-w-[1120px] mx-auto px-4 md:px-8 py-5 md:py-8 flex flex-col gap-10 md:gap-12">
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        type="application/ld+json"
      />

      {/* 1. HERO & CLOSING-SOON ASYMMETRIC SPLIT */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Hero Offer & Direct Email Alert CTA (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <p className="text-[14px] font-semibold text-primary tabular-nums">
            Daily Circular Verification · {openTotal} Open Listings
          </p>

          <h1 className="text-[24px] md:text-[30px] leading-tight font-bold text-ink tracking-tight">
            Sarkari job ki last date ab kabhi miss nahi hogi.
          </h1>

          <p className="text-[16px] text-on-surface-variant leading-relaxed max-w-xl">
            Apna shehar aur taleem chunein. Nayi job aate hi free alert, aur last date se 2 din pehle prompt reminder.
          </p>

          <HeroAlertForm />

          {/* Live Telemetry & Civic Trust Indicators */}
          <div className="flex flex-wrap items-center gap-y-2 gap-x-4 pt-1 text-[14px] font-medium text-on-surface-variant tabular-nums">
            <div className="flex items-center gap-1.5 text-primary">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
              <span>
                Aaj {stats.checked_today} {stats.checked_today === 1 ? "job" : "jobs"} check ki{" "}
                {stats.checked_today === 1 ? "gayi" : "gayin"}
              </span>
            </div>
            <span className="hidden sm:inline text-outline-variant">·</span>
            <div className="flex items-center gap-1.5 text-primary">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
              <span>Har job ke sath official link</span>
            </div>
            <span className="hidden sm:inline text-outline-variant">·</span>
            <div className="flex items-center gap-1.5 text-primary">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
              <span>Koi fee nahi, koi CNIC nahi</span>
            </div>
          </div>

          {/* Quick Navigation Target Chips */}
          <div className="pt-1 space-y-2">
            <span className="text-[14px] font-semibold text-on-surface-variant block">
              Fauri Talash (Quick Hubs)
            </span>
            <div className="flex flex-wrap gap-2">
              {(topCities.length > 0
                ? topCities
                : [
                    { slug: "karachi", label: "Karachi", open_count: 0 },
                    { slug: "lahore", label: "Lahore", open_count: 0 },
                    { slug: "islamabad", label: "Islamabad", open_count: 0 },
                  ]
              ).map((c) => (
                <Link
                  key={c.slug}
                  href={`/jobs/${c.slug}`}
                  className="min-h-[36px] inline-flex items-center px-3 py-1.5 rounded-full bg-surface-container-lowest border border-outline-variant hover:border-primary text-on-surface text-[14px] font-medium transition-colors tabular-nums"
                >
                  {c.label}{" "}
                  <span className="text-on-surface-variant ml-1">({c.open_count})</span>
                </Link>
              ))}
              {[
                { href: "/nts", label: "NTS" },
                { href: "/ppsc", label: "PPSC" },
                { href: "/fpsc", label: "FPSC" },
                { href: "/org/pak-army", label: "Pak Army" },
                { href: "/org/punjab-police", label: "Police" },
                { href: "/org/wapda", label: "WAPDA" },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="min-h-[36px] inline-flex items-center px-3 py-1.5 rounded-full bg-surface-container-lowest border border-outline-variant hover:border-primary text-on-surface text-[14px] font-medium transition-colors"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/jobs"
                className="min-h-[36px] inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-primary text-on-primary text-[14px] font-semibold hover:bg-ink transition-colors"
              >
                + Sab Hubs Dekhein →
              </Link>
            </div>
          </div>
        </div>

        {/* Right Column: Compact "Jald Band Ho Rahi Hain" Urgency Feed (5 cols) */}
        <aside className="lg:col-span-5 bg-surface-container-lowest rounded-lg border border-outline-variant overflow-hidden flex flex-col">
          <div className="flex items-center justify-between px-4 py-3 border-b border-outline-variant bg-surface-container-low">
            <div className="flex items-center gap-2">
              <AlarmClock className="w-5 h-5 text-error" aria-hidden="true" />
              <h2 className="text-[18px] font-bold text-on-surface">Jald Band Ho Rahi Hain</h2>
              <span className="px-2 py-0.5 rounded-full bg-error-container text-on-error-container text-[14px] font-bold tabular-nums border border-[#FECACA]">
                {stats.closing_in_7_days}
              </span>
            </div>
            <Link
              href="/jobs?sort=closing_soon"
              className="text-[14px] font-semibold text-primary hover:underline flex items-center gap-0.5"
            >
              Sab Dekhein →
            </Link>
          </div>

          {urgent.items.length > 0 ? (
            <div className="divide-y divide-outline-variant">
              {urgent.items.slice(0, 4).map((item) => {
                const orgLabel =
                  item.org?.short_name || item.organization || item.source.toUpperCase();
                const bps = formatBpsRange(item.bps_min, item.bps_max);
                const shortDate = formatShortDate(item.last_date);
                const daysLeft = daysLeftPkt(item.last_date, item.days_left);
                const isCritical = daysLeft !== null && daysLeft <= 3;

                return (
                  <Link
                    key={item.id}
                    href={listingHref(item)}
                    className="block px-4 py-3 hover:bg-surface-container-low transition-colors group"
                  >
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <span className="text-[14px] font-medium text-on-surface-variant truncate">
                        {orgLabel}
                      </span>
                      {daysLeft !== null && daysLeft >= 0 && (
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[14px] font-semibold shrink-0 tabular-nums border ${
                            isCritical
                              ? "bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]"
                              : "bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]"
                          }`}
                        >
                          <Timer className="w-3.5 h-3.5" aria-hidden="true" />
                          {daysLeft === 0 ? "Aaj aakhri din" : `${daysLeft} din baqi`}
                        </span>
                      )}
                    </div>
                    <h3 className="text-[16px] font-semibold text-on-surface group-hover:text-primary leading-snug line-clamp-1">
                      {item.title}
                    </h3>
                    <div className="mt-1 flex items-center justify-between text-[14px] text-on-surface-variant tabular-nums">
                      <span>
                        {bps ? `${bps} · ` : ""}
                        {item.source.toUpperCase()}
                      </span>
                      {shortDate && (
                        <span className={isCritical ? "text-error font-semibold" : "font-medium"}>
                          Last: {shortDate}
                        </span>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="p-4 text-[14px] text-on-surface-variant">
              Abhi koi urgent closing listing database mein mojood nahi.
            </div>
          )}

          <div className="px-4 py-2.5 border-t border-outline-variant bg-surface-container-low flex items-center gap-2 text-[14px] font-medium text-on-surface-variant">
            <BellRing className="w-4 h-4 text-primary flex-shrink-0" aria-hidden="true" />
            <span>Zero spam · Bilkul muft email &amp; push alerts</span>
          </div>
        </aside>
      </section>

      {/* 2. AAJ KI NAYI JOBS */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <span className="text-[14px] font-semibold text-primary block">
              {todayJobs.length > 0 ? "Verified Today" : "Latest Verified Jobs"}
            </span>
            <h2 className="text-[20px] font-bold text-on-surface tabular-nums">
              {todayJobs.length > 0 ? "Aaj ki Nayi Jobs" : "Taza Tareen Jobs"}{" "}
              <span className="text-primary font-normal">
                ({todayJobs.length > 0 ? todayJobs.length : fresh.total})
              </span>
            </h2>
          </div>
          <Link
            href="/jobs?kind=job&sort=newest"
            className="text-[14px] font-semibold text-primary hover:text-ink flex items-center gap-1 flex-shrink-0"
          >
            <span>Nayi Jobs Dekhein</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        {freshList.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {freshList.map((item) => (
              <ListingCard key={item.id} item={item} variant="fresh" />
            ))}
          </div>
        ) : (
          <div className="p-4 bg-surface-container-lowest rounded-lg border border-outline-variant text-[16px] text-on-surface-variant">
            Abhi koi nayi listing database mein mojood nahi.
          </div>
        )}
      </section>

      {/* TRUST VERIFICATION BANNER (Flat Ink #0B3F5C — no gradient) */}
      <section className="w-full bg-ink text-on-primary rounded-lg p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6 text-tertiary-fixed-dim" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-[18px] font-bold text-on-primary">
              Koi Fake Job Nahi. Sirf Tasdeeq Shuda Ishtihar.
            </h2>
            <p className="text-[14px] text-white/85">
              Every posting links directly to official gazette circulars, NTS/PPSC portals, or department challans.
            </p>
          </div>
        </div>
        <span className="text-[14px] font-semibold bg-white/10 border border-white/20 px-3 py-1.5 rounded-lg text-on-primary shrink-0 tabular-nums">
          {openTotal} Verified Active
        </span>
      </section>

      {/* 3. DENSE STRUCTURED BROWSE GRIDS (4 Dimensions) */}
      <section id="browse-section" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <span className="text-[14px] font-semibold text-primary block">
              Structured Discovery
            </span>
            <h2 className="text-[20px] font-bold text-on-surface">
              Browse By Categories &amp; Hubs
            </h2>
          </div>
          <span className="text-[14px] text-on-surface-variant">
            4 Essential Navigation Dimensions
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Grid 1: Shehar ke Hisaab se */}
          <div className="p-4 rounded-lg bg-surface-container-lowest border border-outline-variant flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-primary" aria-hidden="true" />
                <h3 className="text-[18px] font-semibold text-on-surface">
                  Shehar ke Hisaab se (Cities)
                </h3>
              </div>
              <Link
                href="/jobs"
                className="text-[14px] font-semibold text-primary hover:underline"
              >
                All Cities →
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(cityHubs.length > 0
                ? cityHubs
                : [
                    { slug: "karachi", label: "Karachi", open_count: 0 },
                    { slug: "lahore", label: "Lahore", open_count: 0 },
                    { slug: "islamabad", label: "Islamabad", open_count: 0 },
                    { slug: "rawalpindi", label: "Rawalpindi", open_count: 0 },
                    { slug: "multan", label: "Multan", open_count: 0 },
                    { slug: "faisalabad", label: "Faisalabad", open_count: 0 },
                    { slug: "peshawar", label: "Peshawar", open_count: 0 },
                    { slug: "quetta", label: "Quetta", open_count: 0 },
                  ]
              ).map((c) => (
                <Link
                  key={c.slug}
                  href={`/jobs/${c.slug}`}
                  className="p-2.5 rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors text-center group"
                >
                  <div className="text-[14px] font-bold text-on-surface group-hover:text-primary-container truncate">
                    {c.label}
                  </div>
                  <div className="font-mono text-[12px] text-primary font-semibold">
                    {c.open_count} Open
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Grid 2: Testing Agencies & Commissions */}
          <div
            id="commissions"
            className="p-5 rounded-xl bg-surface-container-lowest border border-outline-variant/20 shadow-sm flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileCheck2 className="w-5 h-5 text-primary-container" />
                <h3 className="text-[17px] font-bold text-on-surface">
                  Testing Agencies &amp; Commissions
                </h3>
              </div>
              <Link
                href="/commissions"
                className="text-[12px] font-semibold text-primary-container hover:underline"
              >
                All Agencies →
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {COMMISSIONS.map((c) => {
                const count = hubCountBySlug.get(c.code.toLowerCase());
                return (
                  <Link
                    key={c.slug}
                    href={c.slug}
                    className="p-3 rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors flex items-center justify-between group"
                  >
                    <div>
                      <div className="text-[15px] font-bold text-on-surface group-hover:text-primary-container">
                        {c.code}
                      </div>
                      <span className="text-[11px] text-outline">{c.region}</span>
                    </div>
                    {count !== undefined ? (
                      <span className="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-mono text-[12px] font-bold">
                        {count}
                      </span>
                    ) : (
                      <ArrowRight className="w-4 h-4 text-secondary" />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Grid 3: Top Sarkari Idare */}
          <div className="p-5 rounded-xl bg-surface-container-lowest border border-outline-variant/20 shadow-sm flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Landmark className="w-5 h-5 text-primary-container" />
                <h3 className="text-[17px] font-bold text-on-surface">
                  Top Sarkari Idare (Organizations)
                </h3>
              </div>
              <Link
                href="/jobs"
                className="text-[12px] font-semibold text-primary-container hover:underline"
              >
                All Departments →
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {POPULAR_AGENCIES.map((org) => (
                <Link
                  key={org.slug}
                  href={org.slug}
                  className="p-2.5 rounded-lg bg-surface-container-low hover:bg-secondary-fixed text-on-surface text-[13px] font-semibold transition-colors flex items-center gap-1.5"
                >
                  <Landmark className="w-4 h-4 text-primary flex-shrink-0" />
                  <span className="truncate">{org.label}</span>
                </Link>
              ))}
            </div>
          </div>

          {/* Grid 4: Admissions & Entry Tests */}
          <div className="p-5 rounded-xl bg-surface-container-lowest border border-outline-variant/20 shadow-sm flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-primary-container" />
                <h3 className="text-[17px] font-bold text-on-surface">
                  Admissions &amp; Entry Tests
                </h3>
              </div>
              <Link
                href="/admissions"
                className="text-[12px] font-semibold text-primary-container hover:underline"
              >
                Full Admissions Hub →
              </Link>
            </div>
            <div className="space-y-2">
              {admissions.items.length > 0 ? (
                admissions.items.map((adm) => (
                  <Link
                    key={adm.id}
                    href={listingHref(adm)}
                    className="p-2.5 rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-[14px] font-bold text-on-surface truncate">
                        {adm.title}
                      </div>
                      <div className="text-[12px] text-on-surface-variant truncate">
                        {adm.org?.short_name || adm.organization || adm.source.toUpperCase()}
                      </div>
                    </div>
                    <span className="px-2 py-1 rounded bg-surface-container text-primary font-mono text-[12px] font-semibold shrink-0">
                      {formatShortDate(adm.last_date) ?? "Open"}
                    </span>
                  </Link>
                ))
              ) : (
                <Link
                  href="/admissions"
                  className="p-3 rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors flex items-center justify-between"
                >
                  <span className="text-[13px] font-semibold text-on-surface">
                    University &amp; Entry Test Admissions Tracker dekhein
                  </span>
                  <ArrowRight className="w-4 h-4 text-primary" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 4. ALERT KAISE KAAM KARTA HAI */}
      <section className="p-5 md:p-8 rounded-2xl bg-surface-container-lowest border border-outline-variant/20 shadow-md space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-1.5">
          <span className="text-[11px] font-bold text-primary-container uppercase tracking-wider block">
            Transparent &amp; Simple
          </span>
          <h2 className="text-[22px] md:text-[26px] font-bold text-on-surface">
            Alert Kaise Kaam Karta Hai?
          </h2>
          <p className="text-[14px] md:text-[15px] text-on-surface-variant">
            Bina kisi mushkil registration ke, 30 seconds me apna personalized notification channel banayein.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              step: "1",
              title: "Shehar aur Taleem Chunein",
              desc: "Apna shehar, qualification (Matric, Inter, Bachelor ya Master) aur pasandeeda idara select karein.",
              tag: "Customized filtering",
              icon: SlidersHorizontal,
            },
            {
              step: "2",
              title: "Email Confirm Karein",
              desc: "Sirf 6-digit verification code. Koi password yaad rakhne ki zaroorat nahi, aur na hi koi CNIC number darkar hai.",
              tag: "Password-less 100% secure",
              icon: Lock,
            },
            {
              step: "3",
              title: "Reminder Paayein",
              desc: "Har nayi vacancy ka fori alert aur aakhri tareekh (deadline) khatam hone se theek 2 din pehle bell reminder.",
              tag: "Never miss a single deadline",
              icon: BellRing,
            },
          ].map((s) => {
            const StepIcon = s.icon;
            return (
              <div
                key={s.step}
                className="p-4 rounded-xl bg-surface-container-low flex flex-col justify-between gap-3"
              >
                <div className="w-10 h-10 rounded-lg bg-primary-container text-on-primary text-[18px] font-bold flex items-center justify-center shrink-0">
                  {s.step}
                </div>
                <div className="space-y-1">
                  <h3 className="text-[16px] font-bold text-on-surface">{s.title}</h3>
                  <p className="text-[13px] text-on-surface-variant leading-relaxed">{s.desc}</p>
                </div>
                <div className="pt-1 flex items-center gap-1.5 text-[12px] font-semibold text-primary">
                  <StepIcon className="w-4 h-4" />
                  <span>{s.tag}</span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex justify-center">
          <AlertTriggerButton label="Apna Free Alert Set Karein →" variant="secondary" />
        </div>
      </section>

      {/* 5. CANDIDATE FAQS ACCORDION */}
      <section className="max-w-3xl mx-auto w-full space-y-4">
        <div className="text-center space-y-1">
          <span className="text-[11px] font-bold text-primary-container uppercase tracking-wider block">
            Candidate FAQs
          </span>
          <h2 className="text-[22px] md:text-[26px] font-bold text-on-surface">
            Umeedwaron Ke Ahem Sawalaat
          </h2>
          <p className="text-[14px] text-on-surface-variant">
            Shaffafiyat aur tasdeeq ke hawale se aksar pooche jane wale sawalat.
          </p>
        </div>

        <div className="space-y-2.5">
          {FAQS.map((item, idx) => (
            <details
              key={item.q}
              open={idx === 0}
              className="group p-4 rounded-xl bg-surface-container-lowest border border-outline-variant/20 shadow-sm"
            >
              <summary className="flex items-center justify-between gap-3 cursor-pointer list-none select-none">
                <span className="text-[15px] font-bold text-on-surface">{item.q}</span>
                <ChevronDown className="w-5 h-5 text-outline group-open:rotate-180 transition-transform shrink-0" />
              </summary>
              <p className="pt-2.5 text-[13px] text-on-surface-variant leading-relaxed">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* CIVIC DISCLAIMER BANNER */}
      <section className="p-4 md:p-5 rounded-xl bg-surface-container flex items-start gap-3">
        <Info className="w-5 h-5 text-primary-container shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h4 className="text-[15px] font-bold text-on-surface">
            Rasmi Hidayat Baraye Umeedwaran
          </h4>
          <p className="text-[13px] text-on-surface-variant leading-relaxed">
            LastBell sirf public welfare ke tehat ishtiharat aur tareekhein record karta hai. Challan form fee payment se qabal hamesha mutaliqa Commission (FPSC/PPSC), Testing Agency (NTS/PTS/STS) ya Department ki official web portal se sharaait ki tasdeeq farma lein.
          </p>
        </div>
      </section>
    </div>
  );
}
