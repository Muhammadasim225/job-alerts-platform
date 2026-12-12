import Link from "next/link";
import { Suspense } from "react";
import {
  BellRing,
  ChevronDown,
  ChevronRight,
  MapPin,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import type { HubDetail, ListingSummary } from "@/lib/api/types";
import { daysLeftPkt, formatFullDate, formatShortDate, listingHref } from "@/lib/domain/dates";
import { ListingCard } from "@/components/listing/ListingCard";
import { AlertTriggerButton } from "@/components/alerts/AlertTriggerButton";
import { HubFilterBar } from "./HubFilterBar";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://lastbell.pk";

export function HubView({
  data,
  femaleListings,
}: {
  data: HubDetail;
  femaleListings: ListingSummary[];
}) {
  const { hub, nearby, last_closed, listings } = data;
  const closingSoonCount = listings.items.filter((item) => {
    const d = daysLeftPkt(item.last_date, item.days_left);
    return d !== null && d >= 0 && d <= 7;
  }).length;
  const nearest = listings.items.find((i) => i.last_date);

  const faqs = [
    {
      q: `${hub.label} mein kitni government jobs open hain?`,
      a: `Is waqt ${hub.label} mein ${hub.open_count} government listings open hain, jin mein ${hub.female_count} female candidates ke liye bhi eligible hain.`,
    },
    {
      q: `${hub.label} mein sab se qareeb last date kaunsi hai?`,
      a: nearest?.last_date
        ? `Sab se qareeb aakhri tareekh ${formatShortDate(nearest.last_date)} hai (${nearest.title}).`
        : `Is waqt koi active deadline darj nahi; nayi asami aate hi yahan update hogi.`,
    },
    {
      q: `Kya ${hub.label} ke liye free alert lagaya ja sakta hai?`,
      a: `Ji haan. Upar "Alert lagayein" par click kar ke apna email darj karein.`,
    },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Jobs", item: `${SITE_URL}/jobs` },
          { "@type": "ListItem", position: 3, name: hub.label, item: `${SITE_URL}/jobs/${hub.slug}` },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };

  return (
    <div className="w-full max-w-[1140px] mx-auto flex flex-col pb-8">
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        type="application/ld+json"
      />

      {/* Breadcrumbs */}
      <div className="px-4 md:px-8 pt-4 pb-1">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-on-surface-variant text-[14px] font-semibold"
        >
          <Link className="hover:text-primary transition-colors" href="/">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-on-surface-variant" />
          <Link className="hover:text-primary transition-colors" href="/jobs">
            Jobs
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-on-surface-variant" />
          <span className="text-primary font-semibold">{hub.label}</span>
        </nav>
      </div>

      {/* Hub Hero Context */}
      <section className="px-4 md:px-8 pt-2 pb-4">
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="inline-flex items-center gap-1 bg-surface-container px-3 py-1 rounded-full text-primary text-[14px] font-semibold">
            <MapPin className="w-3.5 h-3.5" />
            <span>{hub.province || hub.kind.toUpperCase()}</span>
          </div>
          <span className="tabular-nums text-[14px] text-on-surface-variant tracking-tight">
            {hub.kind.toUpperCase()} HUB
          </span>
        </div>

        <h1 className="text-[24px] md:text-[30px] font-bold text-ink tracking-tight leading-tight">
          Latest Govt Jobs in {hub.label} 2026
        </h1>

        <div className="mt-3 bg-surface-container-lowest p-3 rounded-lg border border-outline-variant flex items-start gap-3 text-on-surface">
          <ShieldCheck className="w-5 h-5 text-primary flex-shrink-0 mt-1" />
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[14px]">
              <span className="font-bold text-primary">{hub.open_count} open vacancies</span>
              {closingSoonCount > 0 && (
                <>
                  <span className="text-on-surface-variant">•</span>
                  <span className="text-urgent-text font-semibold">
                    {closingSoonCount} closing this week
                  </span>
                </>
              )}
            </div>
            {hub.last_scraped_at && (
              <p className="tabular-nums text-[14px] text-on-surface-variant mt-1">
                Last checked {formatFullDate(hub.last_scraped_at)}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Dedicated City Alert Card */}
      <div className="px-4 md:px-8 mb-4">
        <div className="bg-surface-container-lowest rounded-lg border border-outline-variant p-4 flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center flex-shrink-0">
            <BellRing className="w-5 h-5 text-tertiary-fixed-dim" />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-[20px] text-on-surface font-semibold leading-snug">
              {hub.label} ki har nayi government job ka free alert
            </h2>
            <p className="text-[14px] text-on-surface-variant mt-1 leading-snug">
              Nayi job aate hi email par direct notification, aur last date se
              pehle reminder.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <AlertTriggerButton
                city={hub.kind === "city" ? hub.label : undefined}
                label="Alert lagayein"
                variant="secondary"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Horizontal Filter Bar */}
      <Suspense fallback={null}>
        <HubFilterBar femaleCount={hub.female_count} totalOpen={hub.open_count} />
      </Suspense>

      {/* Active Vacancies Feed */}
      <section className="px-4 md:px-8 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[20px] font-semibold text-on-surface">
            Active Vacancies ({listings.total})
          </h2>
        </div>

        {listings.items.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 border-t border-outline-variant">
            {listings.items.map((item) => (
              <ListingCard
                key={item.id}
                item={item}
                activeCity={hub.kind === "city" ? hub.label : undefined}
              />
            ))}
          </div>
        ) : (
          <div className="p-4 bg-surface-container-lowest rounded-lg text-[14px] text-on-surface-variant flex flex-col gap-2">
            <p>Is waqt {hub.label} mein in filters ke mutabiq koi open job nahi hai.</p>
            {last_closed && (
              <p className="text-[14px]">
                Pichli job:{" "}
                <Link className="text-primary font-semibold hover:underline" href={listingHref(last_closed)}>
                  {last_closed.title}
                </Link>{" "}
                {last_closed.last_date ? `(band hui ${formatShortDate(last_closed.last_date)})` : ""}.
              </p>
            )}
          </div>
        )}
      </section>

      {/* Female Eligible Section */}
      {hub.female_count > 0 && femaleListings.length > 0 && (
        <section className="mt-6 px-4 md:px-8">
          <div className="bg-surface-container-lowest rounded-lg border border-outline-variant p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 rounded-full bg-secondary text-on-secondary flex items-center justify-center flex-shrink-0">
                <UserCheck className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-[20px] text-on-surface font-bold leading-tight">
                  Female candidates ke liye eligible jobs in {hub.label}
                </h2>
                <span className="text-[14px] text-secondary font-medium">
                  {hub.female_count} listings with women eligibility
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {femaleListings.slice(0, 4).map((item) => (
                <Link
                  key={item.id}
                  href={listingHref(item)}
                  className="bg-surface-container-lowest p-3 rounded-lg border border-outline-variant flex items-center justify-between gap-2 hover:bg-surface-container-low transition-colors"
                >
                  <div className="min-w-0">
                    <h3 className="text-[14px] font-semibold text-on-surface truncate">
                      {item.title}
                    </h3>
                    <p className="text-[14px] text-on-surface-variant truncate">
                      {item.org?.short_name || item.organization || item.source.toUpperCase()}
                      {item.last_date ? ` • Last date ${formatShortDate(item.last_date)}` : ""}
                    </p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-primary flex-shrink-0" />
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Nearby Hubs */}
      {nearby.length > 0 && (
        <section className="mt-6 px-4 md:px-8">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-[20px] font-semibold text-on-surface">
              {hub.label} ke qareeb digar shehar
            </h2>
            {hub.province && (
              <span className="text-[14px] font-semibold text-primary">{hub.province}</span>
            )}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {nearby.map((n) => (
              <Link
                key={n.slug}
                href={`/jobs/${n.slug}`}
                className="bg-surface-container-lowest p-3 rounded-lg border border-outline-variant flex flex-col items-center text-center hover:bg-surface-container transition-colors"
              >
                <span className="text-[14px] text-on-surface font-semibold">{n.label}</span>
                <span className="tabular-nums text-[14px] text-primary font-bold mt-1">
                  {n.open_count} open
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Quick Commissions Directory */}
      <section className="mt-6 px-4 md:px-8">
        <h2 className="text-[20px] font-semibold text-on-surface mb-1">
          Commissions &amp; Popular Agencies
        </h2>
        <p className="text-[14px] text-on-surface-variant mb-2">
          Direct department hubs aur testing services:
        </p>
        <div className="flex flex-wrap gap-2">
          {[
            { href: "/nts", label: "NTS" },
            { href: "/ppsc", label: "PPSC" },
            { href: "/fpsc", label: "FPSC" },
            { href: "/org/nadra", label: "NADRA" },
            { href: "/org/wapda", label: "WAPDA" },
            { href: "/org/fia", label: "FIA" },
            { href: "/org/pak-army", label: "Pak Army" },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="bg-surface-container-lowest px-3 py-2 rounded-lg border border-outline-variant text-primary text-[14px] font-semibold hover:bg-surface-container-low transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="mt-6 px-4 md:px-8">
        <div className="mb-2">
          <h2 className="text-[20px] font-semibold text-on-surface">
            Frequently Asked Questions
          </h2>
          <p className="text-[14px] text-on-surface-variant">
            {hub.label} bhartiyon ke hawalay se ahem sawalaat
          </p>
        </div>
        <div className="flex flex-col gap-2">
          {faqs.map((faq, idx) => (
            <details
              key={faq.q}
              open={idx === 0}
              className="group bg-surface-container-lowest rounded-lg border border-outline-variant overflow-hidden"
            >
              <summary className="flex items-center justify-between p-4 cursor-pointer list-none select-none">
                <span className="text-[14px] text-on-surface font-semibold pr-2">{faq.q}</span>
                <ChevronDown className="w-5 h-5 text-on-surface-variant group-open:rotate-180 transition-transform flex-shrink-0" />
              </summary>
              <div className="px-4 pb-4 text-[14px] text-on-surface-variant">{faq.a}</div>
            </details>
          ))}
        </div>
      </section>

      {/* Disclaimer */}
      <p className="mt-6 px-4 md:px-8 pt-3 border-t border-outline-variant text-[14px] text-on-surface-variant leading-relaxed flex items-start gap-2">
        <ShieldCheck className="w-4 h-4 text-primary shrink-0 mt-1" />
        <span>
          DeadlineBell ek independent website hai, kisi sarkari idare se taaluq nahi. Hamesha
          official advert se confirm karein.
        </span>
      </p>

      {/* End-of-page alert CTA (in flow; bottom nav is the only fixed layer) */}
      <div className="md:hidden px-4 mt-6">
        <div className="bg-primary text-on-primary rounded-lg p-3 px-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <BellRing className="w-5 h-5 text-tertiary-fixed flex-shrink-0" />
            <div className="min-w-0">
              <p className="text-[14px] font-bold truncate">{hub.label} Jobs Alert</p>
              <p className="text-[14px] text-secondary-fixed truncate">
                Nayi asami aane par foran pata chale
              </p>
            </div>
          </div>
          <AlertTriggerButton
            city={hub.kind === "city" ? hub.label : undefined}
            label="Free Alert"
            variant="secondary"
          />
        </div>
      </div>
    </div>
  );
}
