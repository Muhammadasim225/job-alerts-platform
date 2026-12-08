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
import { daysLeftPkt, formatBpsRange, formatFullDate, formatShortDate, isTodayPkt, listingHref } from "@/lib/domain/dates";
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
  { slug: "/org/punjab-police", label: "Punjab Police" },
  { slug: "/org/fia", label: "FIA" },
  { slug: "/org/nadra", label: "NADRA" },
  { slug: "/org/wapda", label: "WAPDA" },
  { slug: "/org/asf", label: "ASF" },
  { slug: "/org/ministry-of-defence", label: "Ministry of Defence" },
  { slug: "/org/pakistan-railways", label: "Pakistan Railways" },
];

const FAQS = [
  {
    q: "LastBell par jobs authentic kaise hoti hain?",
    a: "LastBell par har ek listing official national daily newspapers aur direct commission/testing agency portals (PPSC, FPSC, NTS, STS) ke circulars se tasdeeq shuda hoti hai. Hum kisi social media rumour ya unverified post ko shamil nahi karte.",
  },
  {
    q: "Kya alert lagane ke koi charges ya fees hain?",
    a: "Bilkul nahi! LastBell ek public civic utility service hai. Email aur notification alerts muft hain aur hum kisi candidate se koi membership ya subscription fee charge nahi karte.",
  },
  {
    q: "Mujhe reminder kab receive hoga?",
    a: "Jaise hi aap kisi category ya job ko subscribe karte hain, nayi vacancy ka email fori pohanchta hai. Iske ilawa application jama karwane ki aakhri tareekh (Last Date) se 2 din pehle aapko LastBell reminder bheja jata hai taake aapka challan ya form miss na ho.",
  },
  {
    q: "Kya mujhe CNIC number ya personal documents dene pareinge?",
    a: "Hargiz nahi! LastBell par koi bhi personal identity documents ya CNIC number darkar nahi hota. Hum sirf aapka email alerts bhejne ke liye istemal karte hain. Form aur documents hamesha direct mutaliqa idare ki website par hi jama hote hain.",
  },
  {
    q: "Agar kisi job ki last date barh jaye to kya pata chalega?",
    a: 'Jee haan! Jab bhi koi idara corrigendum ya extension circular jari karta hai, LastBell us listing ko "Date Extended" badge ke sath update karta hai aur subscribed candidates ko fori email notification dispatch karta hai.',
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
    <div className="w-full max-w-[1140px] mx-auto px-4 md:px-8 py-4 md:py-8 flex flex-col gap-8 md:gap-12">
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
            Job ki last date ab waqt par milegi.
          </h1>

          <p className="text-[16px] text-on-surface-variant leading-relaxed max-w-xl">
            Apna shehar aur taleem chunein. Nayi job aate hi free alert, aur last date se 2 din pehle prompt reminder.
          </p>

          <HeroAlertForm />

          {/* Live Telemetry & Civic Trust Indicators */}
          <div className="flex flex-wrap items-center gap-y-2 gap-x-4 pt-1 text-[14px] font-medium text-on-surface-variant tabular-nums">
            <div className="flex items-center gap-2 text-primary">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
              <span>
                Aaj {stats.checked_today} {stats.checked_today === 1 ? "job" : "jobs"} check ki{" "}
                {stats.checked_today === 1 ? "gayi" : "gayin"}
              </span>
            </div>
            <span className="hidden sm:inline text-on-surface-variant">·</span>
            <div className="flex items-center gap-2 text-primary">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
              <span>Har job ke sath official link</span>
            </div>
            <span className="hidden sm:inline text-on-surface-variant">·</span>
            <div className="flex items-center gap-2 text-primary">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
              <span>Koi fee nahi, koi CNIC nahi</span>
            </div>
            {stats.last_scraped_at && formatFullDate(stats.last_scraped_at) && (
              <>
                <span className="hidden sm:inline text-on-surface-variant">·</span>
                <span>Last checked {formatFullDate(stats.last_scraped_at)}</span>
              </>
            )}
          </div>

          {/* Quick Navigation Target Chips */}
          <div className="pt-1 space-y-2">
            <span className="text-[14px] font-semibold text-on-surface-variant block">
              Fauri Talash (Quick Hubs)
            </span>
            <div className="flex flex-wrap gap-2">
              {topCities.length > 0 ? (
                topCities.map((c) => (
                  <Link
                    key={c.slug}
                    href={`/jobs?q=${encodeURIComponent(c.label)}`}
                    className="min-h-[44px] inline-flex items-center px-3 py-2 rounded-full bg-surface-container-lowest border border-outline-variant hover:border-primary text-on-surface text-[14px] font-medium transition-colors tabular-nums"
                  >
                    {c.label}{" "}
                    <span className="text-on-surface-variant ml-1">({c.open_count})</span>
                  </Link>
                ))
              ) : (
                <span className="text-[14px] text-on-surface-variant">
                  Abhi koi city hub database mein mojood nahi.
                </span>
              )}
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
                  className="min-h-[44px] inline-flex items-center px-3 py-2 rounded-full bg-surface-container-lowest border border-outline-variant hover:border-primary text-on-surface text-[14px] font-medium transition-colors"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/jobs"
                className="min-h-[44px] inline-flex items-center gap-1 px-3 py-2 text-primary text-[14px] font-semibold hover:underline"
              >
                <span>Sab Hubs Dekhein</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>

        {/* Right Column: Compact "Jald Band Ho Rahi Hain" Urgency Feed (5 cols) */}
        <aside className="lg:col-span-5 bg-surface-container-lowest rounded-lg border border-outline-variant overflow-hidden flex flex-col">
          <div className="flex items-center justify-between px-4 py-3 border-b border-outline-variant bg-surface-container-low">
            <div className="flex items-center gap-2">
              <AlarmClock className="w-5 h-5 text-error" aria-hidden="true" />
              <h2 className="text-[20px] font-bold text-on-surface">Jald Band Ho Rahi Hain</h2>
              <span className="px-2 py-1 rounded-full bg-error-container text-on-error-container text-[14px] font-bold tabular-nums border border-[#FECACA]">
                {stats.closing_in_7_days}
              </span>
            </div>
            <Link
              href="/jobs?sort=closing_soon"
              className="text-[14px] font-semibold text-primary hover:underline flex items-center min-h-6 gap-1"
            >
              <span>Sab Dekhein</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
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
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[14px] font-semibold shrink-0 tabular-nums border ${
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
                    <h3 className="text-[18px] font-semibold text-on-surface group-hover:text-primary leading-snug line-clamp-1">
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

          <div className="px-4 py-3 border-t border-outline-variant bg-surface-container-low flex items-center gap-2 text-[14px] font-medium text-on-surface-variant">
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
            className="text-[14px] font-semibold text-primary hover:text-ink flex items-center min-h-6 gap-1 flex-shrink-0"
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

      {/* TRUST VERIFICATION BANNER (Flat Ink #0B3F5C. No gradient) */}
      <section className="w-full bg-ink text-on-primary rounded-lg p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <ShieldCheck className="w-6 h-6 text-tertiary-fixed-dim shrink-0" aria-hidden="true" />
          <div>
            <h2 className="text-[20px] font-bold text-on-primary">
              Koi Fake Job Nahi. Sirf Tasdeeq Shuda Ishtihar.
            </h2>
            <p className="text-[14px] text-on-primary">
              Har listing ke sath official source ka link diya jata hai. Apply karne se pehle official advert se confirm karein.
            </p>
          </div>
        </div>
        <span className="text-[14px] font-semibold text-on-primary shrink-0 tabular-nums">
          {openTotal} open listings
        </span>
      </section>

      {/* 3. DENSE STRUCTURED BROWSE GRIDS (4 Dimensions) */}
      <section id="browse-section" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-[20px] font-bold text-on-surface">
              Browse By Categories &amp; Hubs
            </h2>
          </div>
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
                className="text-[14px] font-semibold text-primary hover:underline flex items-center min-h-6 gap-1"
              >
                <span>All Cities</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
            {cityHubs.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {cityHubs.map((c) => (
                  <Link
                    key={c.slug}
                    href={`/jobs?q=${encodeURIComponent(c.label)}`}
                    className="p-3 rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors text-center group"
                  >
                    <div className="text-[14px] font-bold text-on-surface group-hover:text-primary truncate">
                      {c.label}
                    </div>
                    <div className="tabular-nums text-[14px] text-primary font-semibold">
                      {c.open_count} Open
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-[14px] text-on-surface-variant">
                Abhi koi city hub database mein mojood nahi.
              </p>
            )}
          </div>

          {/* Grid 2: Testing Agencies & Commissions */}
          <div
            id="commissions"
            className="p-4 rounded-lg bg-surface-container-lowest border border-outline-variant flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileCheck2 className="w-5 h-5 text-primary" />
                <h3 className="text-[18px] font-bold text-on-surface">
                  Testing Agencies &amp; Commissions
                </h3>
              </div>
              <Link
                href="/commissions"
                className="text-[14px] font-semibold text-primary hover:underline flex items-center min-h-6 gap-1"
              >
                <span>All Agencies</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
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
                      <div className="text-[16px] font-bold text-on-surface group-hover:text-primary">
                        {c.code}
                      </div>
                      <span className="text-[14px] text-on-surface-variant">{c.region}</span>
                    </div>
                    {count !== undefined ? (
                      <span className="px-2 py-1 rounded-full bg-secondary-container text-on-secondary-container tabular-nums text-[14px] font-bold">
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

          {/* Grid 3: Top Idare */}
          <div className="p-4 rounded-lg bg-surface-container-lowest border border-outline-variant flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Landmark className="w-5 h-5 text-primary" />
                <h3 className="text-[18px] font-bold text-on-surface">
                  Top Idare
                </h3>
              </div>
              <Link
                href="/jobs"
                className="text-[14px] font-semibold text-primary hover:underline flex items-center min-h-6 gap-1"
              >
                <span>All Departments</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {POPULAR_AGENCIES.map((org) => (
                <Link
                  key={org.slug}
                  href={org.slug}
                  className="p-3 rounded-lg bg-surface-container-low hover:bg-secondary-fixed text-on-surface text-[14px] font-semibold transition-colors flex items-center gap-2"
                >
                  <Landmark className="w-4 h-4 text-primary flex-shrink-0" />
                  <span className="truncate">{org.label}</span>
                </Link>
              ))}
            </div>
          </div>

          {/* Grid 4: Admissions & Entry Tests */}
          <div className="p-4 rounded-lg bg-surface-container-lowest border border-outline-variant flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-primary" />
                <h3 className="text-[18px] font-bold text-on-surface">
                  Admissions &amp; Entry Tests
                </h3>
              </div>
              <Link
                href="/admissions"
                className="text-[14px] font-semibold text-primary hover:underline flex items-center min-h-6 gap-1"
              >
                <span>Full Admissions Hub</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="space-y-2">
              {admissions.items.length > 0 ? (
                admissions.items.map((adm) => (
                  <Link
                    key={adm.id}
                    href={listingHref(adm)}
                    className="p-3 rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-[14px] font-bold text-on-surface truncate">
                        {adm.title}
                      </div>
                      <div className="text-[14px] text-on-surface-variant truncate">
                        {adm.org?.short_name || adm.organization || adm.source.toUpperCase()}
                      </div>
                    </div>
                    <span className="px-2 py-1 rounded bg-surface-container text-primary tabular-nums text-[14px] font-semibold shrink-0">
                      {formatShortDate(adm.last_date) ?? "Open"}
                    </span>
                  </Link>
                ))
              ) : (
                <Link
                  href="/admissions"
                  className="p-3 rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors flex items-center justify-between"
                >
                  <span className="text-[14px] font-semibold text-on-surface">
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
      <section className="p-4 md:p-8 rounded-lg bg-surface-container-lowest border border-outline-variant space-y-6">
        <div className="max-w-[75ch] space-y-2">
          <h2 className="text-[20px] font-bold text-on-surface">
            Alert Kaise Kaam Karta Hai?
          </h2>
          <p className="text-[14px] md:text-[16px] text-on-surface-variant">
            Bina kisi mushkil registration ke, apna personalized notification channel banayein.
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
              tag: "Password-less, secure",
              icon: Lock,
            },
            {
              step: "3",
              title: "Reminder Paayein",
              desc: "Har nayi vacancy ka fori alert aur aakhri tareekh (deadline) khatam hone se 2 din pehle bell reminder.",
              tag: "Waqt par reminder",
              icon: BellRing,
            },
          ].map((s) => {
            const StepIcon = s.icon;
            return (
              <div
                key={s.step}
                className="p-4 rounded-lg bg-surface-container-low flex flex-col justify-between gap-3"
              >
                <div className="w-10 h-10 rounded-lg bg-primary text-on-primary text-[18px] font-bold flex items-center justify-center shrink-0">
                  {s.step}
                </div>
                <div className="space-y-1">
                  <h3 className="text-[18px] font-bold text-on-surface">{s.title}</h3>
                  <p className="text-[14px] text-on-surface-variant leading-relaxed">{s.desc}</p>
                </div>
                <div className="pt-1 flex items-center gap-2 text-[14px] font-semibold text-primary">
                  <StepIcon className="w-4 h-4" />
                  <span>{s.tag}</span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex justify-center">
          <AlertTriggerButton label="Apna Free Alert Set Karein" variant="secondary" />
        </div>
      </section>

      {/* 5. CANDIDATE FAQS ACCORDION */}
      <section className="max-w-[65ch] w-full space-y-4">
        <div className="space-y-1">
          <h2 className="text-[20px] font-bold text-on-surface">
            Umeedwaron Ke Ahem Sawalaat
          </h2>
          <p className="text-[14px] text-on-surface-variant">
            Shaffafiyat aur tasdeeq ke hawale se aksar pooche jane wale sawalat.
          </p>
        </div>

        <div className="space-y-3">
          {FAQS.map((item, idx) => (
            <details
              key={item.q}
              open={idx === 0}
              className="group p-4 rounded-lg bg-surface-container-lowest border border-outline-variant"
            >
              <summary className="flex items-center justify-between gap-3 cursor-pointer list-none select-none">
                <span className="text-[16px] font-bold text-on-surface">{item.q}</span>
                <ChevronDown className="w-5 h-5 text-on-surface-variant group-open:rotate-180 transition-transform shrink-0" />
              </summary>
              <p className="pt-3 text-[14px] text-on-surface-variant leading-relaxed">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* CIVIC DISCLAIMER BANNER */}
      <section className="p-4 rounded-lg bg-surface-container flex items-start gap-3">
        <Info className="w-5 h-5 text-primary shrink-0 mt-1" />
        <div className="space-y-1">
          <h3 className="text-[16px] font-bold text-on-surface">
            Rasmi Hidayat Baraye Umeedwaran
          </h3>
          <p className="text-[14px] text-on-surface-variant leading-relaxed max-w-[75ch]">
            LastBell sirf public welfare ke tehat ishtiharat aur tareekhein record karta hai. Challan form fee payment se qabal hamesha mutaliqa Commission (FPSC/PPSC), Testing Agency (NTS/PTS/STS) ya Department ki official web portal se sharaait ki tasdeeq farma lein.
          </p>
        </div>
      </section>
    </div>
  );
}
