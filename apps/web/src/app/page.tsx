import Link from "next/link";
import { ArrowRight, ChevronDown, ShieldCheck, Timer } from "lucide-react";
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
    q: "How are jobs on DeadlineBell verified as authentic?",
    a: "Every listing on DeadlineBell is verified against circulars from official national daily newspapers and the direct portals of commissions and testing agencies (PPSC, FPSC, NTS, STS). We never include social media rumours or unverified posts.",
  },
  {
    q: "Are there any charges or fees for setting an alert?",
    a: "No. DeadlineBell is a free public civic service. Email and notification alerts are free, and we never charge candidates any membership or subscription fee.",
  },
  {
    q: "When will I receive my reminder?",
    a: "As soon as you subscribe to a category or job, an email about the new vacancy reaches you immediately. You also get a DeadlineBell reminder 2 days before the last date for submitting your application, so your challan or form is not missed.",
  },
  {
    q: "Will I have to give my CNIC number or personal documents?",
    a: "No. DeadlineBell never asks for personal identity documents or a CNIC number. We only use your email to send alerts. Forms and documents are always submitted directly on the concerned department's own website.",
  },
  {
    q: "What happens if a job's last date is extended?",
    a: "Yes, you will know. Whenever a department issues a corrigendum or extension circular, DeadlineBell updates the listing with a \"Date Extended\" badge and sends an email notification to subscribed candidates immediately.",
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
    <div className="w-full max-w-[1140px] mx-auto px-4 md:px-8 py-6 md:py-10 flex flex-col gap-10 md:gap-14">
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        type="application/ld+json"
      />

      {/* 1. HERO & CLOSING-SOON ASYMMETRIC SPLIT */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Hero Offer & Direct Email Alert CTA (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <h1 className="text-[24px] md:text-[30px] leading-tight font-bold text-ink tracking-tight">
            Latest Government Jobs in Pakistan 2026 — Verified, with Last Dates
          </h1>

          <p className="text-[16px] text-on-surface-variant leading-relaxed max-w-xl">
            Job ki last date ab waqt par milegi.{" "}
            <span className="font-semibold text-ink tabular-nums">
              {openTotal} jobs aur admissions
            </span>{" "}
            abhi open hain, har ek official link ke sath.
          </p>

          <HeroAlertForm />

          <p className="text-[14px] text-on-surface-variant tabular-nums">
            Koi fee nahi, koi CNIC nahi
            {stats.checked_today > 0 && (
              <> · Aaj {stats.checked_today} {stats.checked_today === 1 ? "job" : "jobs"} check ki {stats.checked_today === 1 ? "gayi" : "gayin"}</>
            )}
            {stats.last_scraped_at && formatFullDate(stats.last_scraped_at) && (
              <> · Last checked {formatFullDate(stats.last_scraped_at)}</>
            )}
          </p>

          <div className="pt-2">
            <p className="text-[14px] font-semibold text-ink mb-1">Shehar ya idara chunein</p>
            <div className="flex flex-wrap gap-x-5">
              {topCities.map((c) => (
                <Link
                  key={c.slug}
                  prefetch={false}
                  href={`/jobs?q=${encodeURIComponent(c.label)}`}
                  className="min-h-[44px] inline-flex items-center gap-1.5 text-[14px] font-semibold text-primary hover:text-ink hover:underline tabular-nums"
                >
                  {c.label}
                  <span className="text-on-surface-variant font-normal">{c.open_count}</span>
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
                  prefetch={false}
                  href={item.href}
                  className="min-h-[44px] inline-flex items-center text-[14px] font-semibold text-primary hover:text-ink hover:underline"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Compact "Jald Band Ho Rahi Hain" Urgency Feed (5 cols) */}
        <aside className="lg:col-span-5 bg-surface rounded-lg border border-outline-variant overflow-hidden flex flex-col">
          <div className="flex items-baseline justify-between gap-3 px-4 pt-4 pb-2">
            <div>
              <h2 className="text-[20px] font-bold text-on-surface">Jald Band Ho Rahi Hain</h2>
              <p className="text-[14px] font-semibold text-urgent-text tabular-nums">
                {stats.closing_in_7_days} listings is haftay band ho rahi hain
              </p>
            </div>
            <Link
              href="/jobs?sort=closing_soon"
              className="text-[14px] font-semibold text-primary hover:underline flex items-center min-h-11 gap-1 shrink-0 whitespace-nowrap"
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
                    prefetch={false}
                    href={listingHref(item)}
                    className="block px-4 py-3 hover:bg-surface-container-low transition-colors group"
                  >
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <span className="text-[14px] font-medium text-on-surface-variant truncate">
                        {orgLabel}
                      </span>
                      {daysLeft !== null && daysLeft >= 0 && (
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[14px] font-semibold shrink-0 tabular-nums ${
                            isCritical ? "bg-urgent-bg text-urgent-text" : "bg-soon-bg text-soon-text"
                          }`}
                        >
                          <Timer className="w-3.5 h-3.5" aria-hidden="true" />
                          {daysLeft === 0 ? "Aaj aakhri din" : `${daysLeft} din baqi`}
                        </span>
                      )}
                    </div>
                    <h3 className="text-[18px] font-semibold text-on-surface group-hover:text-primary leading-snug line-clamp-2">
                      {item.title}
                    </h3>
                    <div className="mt-1 flex items-center justify-between text-[14px] text-on-surface-variant tabular-nums">
                      <span>
                        {bps ? `${bps} · ` : ""}
                        {item.source.toUpperCase()}
                      </span>
                      {shortDate && (
                        <span className={isCritical ? "text-urgent-text font-bold" : "font-semibold text-on-surface"}>
                          Last date {shortDate}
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

        </aside>
      </section>

      {/* 2. AAJ KI NAYI JOBS */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-[20px] font-bold text-on-surface tabular-nums">
              {todayJobs.length > 0 ? "Aaj ki Nayi Jobs" : "Taza Tareen Jobs"}{" "}
              <span className="text-on-surface-variant font-medium">
                {todayJobs.length > 0 ? todayJobs.length : fresh.total}
              </span>
            </h2>
          </div>
          <Link
            href="/jobs?kind=job&sort=newest"
            className="text-[14px] font-semibold text-primary hover:text-ink flex items-center min-h-11 gap-1 shrink-0 whitespace-nowrap"
          >
            <span>Nayi Jobs Dekhein</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        {freshList.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 border-t border-outline-variant">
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

      <section className="border-y border-outline-variant py-5 flex items-start gap-3">
        <ShieldCheck className="w-6 h-6 text-primary shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <h2 className="text-[20px] font-bold text-on-surface">
            Koi Fake Job Nahi. Sirf Tasdeeq Shuda Ishtihar.
          </h2>
          <p className="text-[14px] text-on-surface-variant leading-relaxed max-w-[70ch]">
            Har listing ke sath official source ka link diya jata hai. Apply karne se pehle official advert se confirm karein.
          </p>
        </div>
      </section>

      {/* 3. BROWSE — flat link lists, hairlines carry the grouping */}
      <section id="browse-section" className="space-y-6">
        <h2 className="text-[20px] font-bold text-on-surface">Browse by City, Agency aur Idara</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
          <div>
            <div className="flex items-baseline justify-between gap-4 pb-2">
              <h3 className="text-[18px] font-semibold text-on-surface">Shehar ke Hisaab se</h3>
              <Link prefetch={false} href="/jobs" className="text-[14px] font-semibold text-primary hover:underline shrink-0">
                Sab shehar
              </Link>
            </div>
            {cityHubs.length > 0 ? (
              <ul className="divide-y divide-outline-variant border-t border-outline-variant">
                {cityHubs.map((c) => (
                  <li key={c.slug}>
                    <Link
                      prefetch={false}
                      href={`/jobs?q=${encodeURIComponent(c.label)}`}
                      className="min-h-[44px] flex items-center justify-between gap-4 py-2 group"
                    >
                      <span className="text-[16px] font-medium text-on-surface group-hover:text-primary">{c.label}</span>
                      <span className="text-[14px] text-on-surface-variant tabular-nums">{c.open_count} open</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[14px] text-on-surface-variant border-t border-outline-variant pt-3">
                Abhi koi city hub database mein mojood nahi.
              </p>
            )}
          </div>

          <div id="commissions">
            <div className="flex items-baseline justify-between gap-4 pb-2">
              <h3 className="text-[18px] font-semibold text-on-surface">Testing Agencies &amp; Commissions</h3>
              <Link prefetch={false} href="/commissions" className="text-[14px] font-semibold text-primary hover:underline shrink-0">
                Sab agencies
              </Link>
            </div>
            <ul className="divide-y divide-outline-variant border-t border-outline-variant">
              {COMMISSIONS.map((c) => {
                const count = hubCountBySlug.get(c.code.toLowerCase());
                return (
                  <li key={c.slug}>
                    <Link prefetch={false} href={c.slug} className="min-h-[44px] flex items-center justify-between gap-4 py-2 group">
                      <span className="text-[16px] font-medium text-on-surface group-hover:text-primary">
                        {c.code} <span className="text-on-surface-variant font-normal">· {c.region}</span>
                      </span>
                      {count !== undefined && (
                        <span className="text-[14px] text-on-surface-variant tabular-nums">{count} open</span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          <div>
            <div className="flex items-baseline justify-between gap-4 pb-2">
              <h3 className="text-[18px] font-semibold text-on-surface">Top Idare</h3>
              <Link prefetch={false} href="/jobs" className="text-[14px] font-semibold text-primary hover:underline shrink-0">
                Sab idare
              </Link>
            </div>
            <ul className="divide-y divide-outline-variant border-t border-outline-variant">
              {POPULAR_AGENCIES.map((org) => (
                <li key={org.slug}>
                  <Link prefetch={false} href={org.slug} className="min-h-[44px] flex items-center py-2 group">
                    <span className="text-[16px] font-medium text-on-surface group-hover:text-primary">{org.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="flex items-baseline justify-between gap-4 pb-2">
              <h3 className="text-[18px] font-semibold text-on-surface">Admissions &amp; Entry Tests</h3>
              <Link prefetch={false} href="/admissions" className="text-[14px] font-semibold text-primary hover:underline shrink-0">
                Admissions hub
              </Link>
            </div>
            {admissions.items.length > 0 ? (
              <ul className="divide-y divide-outline-variant border-t border-outline-variant">
                {admissions.items.map((adm) => (
                  <li key={adm.id}>
                    <Link prefetch={false} href={listingHref(adm)} className="min-h-[44px] flex items-center justify-between gap-4 py-2 group">
                      <span className="min-w-0">
                        <span className="block text-[16px] font-medium text-on-surface group-hover:text-primary truncate">{adm.title}</span>
                        <span className="block text-[14px] text-on-surface-variant truncate">
                          {adm.org?.short_name || adm.organization || adm.source.toUpperCase()}
                        </span>
                      </span>
                      <span className="text-[14px] font-semibold text-on-surface tabular-nums shrink-0">
                        {formatShortDate(adm.last_date) ?? "Open"}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[14px] text-on-surface-variant border-t border-outline-variant pt-3">
                Abhi koi admission listing database mein mojood nahi.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* 4. ALERT KAISE KAAM KARTA HAI */}
      <section className="space-y-6">
        <div className="max-w-[75ch] space-y-1">
          <h2 className="text-[20px] font-bold text-on-surface">Alert Kaise Kaam Karta Hai?</h2>
          <p className="text-[16px] text-on-surface-variant">
            Bina kisi mushkil registration ke, apna personalized notification channel banayein.
          </p>
        </div>

        <ol className="grid grid-cols-1 md:grid-cols-3 gap-x-10 gap-y-6">
          {[
            {
              step: "1",
              title: "Shehar aur Taleem Chunein",
              desc: "Apna shehar, qualification (Matric, Inter, Bachelor ya Master) aur pasandeeda idara select karein.",
            },
            {
              step: "2",
              title: "Email Confirm Karein",
              desc: "Sirf 6-digit verification code. Koi password yaad rakhne ki zaroorat nahi, aur na hi koi CNIC number darkar hai.",
            },
            {
              step: "3",
              title: "Reminder Paayein",
              desc: "Har nayi vacancy ka fori alert aur aakhri tareekh (deadline) khatam hone se 2 din pehle bell reminder.",
            },
          ].map((s) => (
            <li key={s.step} className="border-t-2 border-primary/20 pt-4">
              <p className="text-[14px] font-bold text-primary tabular-nums">Step {s.step}</p>
              <h3 className="text-[18px] font-semibold text-on-surface mt-1">{s.title}</h3>
              <p className="text-[14px] text-on-surface-variant leading-relaxed mt-1">{s.desc}</p>
            </li>
          ))}
        </ol>

        <AlertTriggerButton label="Apna Free Alert Set Karein" variant="secondary" />
      </section>

      {/* 5. CANDIDATE FAQS */}
      <section className="max-w-[65ch] w-full space-y-2">
        <h2 className="text-[20px] font-bold text-on-surface">Frequently Asked Questions</h2>
        <div className="divide-y divide-outline-variant border-y border-outline-variant">
          {FAQS.map((item, idx) => (
            <details key={item.q} open={idx === 0} className="group py-1">
              <summary className="flex items-center justify-between gap-3 cursor-pointer list-none select-none min-h-[44px] py-2">
                <span className="text-[16px] font-semibold text-on-surface">{item.q}</span>
                <ChevronDown className="w-5 h-5 text-on-surface-variant group-open:rotate-180 transition-transform shrink-0" aria-hidden="true" />
              </summary>
              <p className="pb-4 text-[14px] text-on-surface-variant leading-relaxed">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="max-w-[75ch]">
        <h3 className="text-[16px] font-semibold text-on-surface">Rasmi Hidayat Baraye Umeedwaran</h3>
        <p className="text-[14px] text-on-surface-variant leading-relaxed mt-1">
          DeadlineBell sirf public welfare ke tehat ishtiharat aur tareekhein record karta hai. Challan form fee payment se qabal hamesha mutaliqa Commission (FPSC/PPSC), Testing Agency (NTS/PTS/STS) ya Department ki official web portal se sharaait ki tasdeeq farma lein. Fee hamesha official challan ya PSID se ada karein — kisi shakhs ke Easypaisa ya JazzCash number par paisay bhejna fraud hai.
        </p>
      </section>
    </div>
  );
}
