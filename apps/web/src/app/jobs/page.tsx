import type { Metadata } from "next";
import { OG_IMAGE, OG_IMAGE_URL } from "@/lib/seo";
import Link from "next/link";
import { Home, Search } from "lucide-react";
import { getListingsResult } from "@/lib/api/client";
import { ListingCard } from "@/components/listing/ListingCard";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://lastbell.pk";

export const revalidate = 60;

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const sp = await searchParams;
  const hasQuery = typeof sp.q === "string" && sp.q.trim().length > 0;
  return {
    ...baseMetadata,
    // Search variants canonicalise to /jobs and stay out of the index.
    ...(hasQuery ? { robots: { index: false, follow: true } } : {}),
  };
}

const baseMetadata: Metadata = {
  title: "All Government Jobs & Admissions 2026",
  description:
    "Browse Pakistan government jobs, NTS/PPSC/FPSC vacancies and university admissions with official apply links.",
  alternates: { canonical: `${SITE_URL}/jobs` },
  openGraph: {
    title: "All Government Jobs & Admissions 2026",
    description: "Browse Pakistan government jobs, NTS/PPSC/FPSC vacancies and university admissions with official apply links.",
    url: `${SITE_URL}/jobs`,
    type: "website",
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    images: [OG_IMAGE_URL],
    title: "All Government Jobs & Admissions 2026",
    description: "Browse Pakistan government jobs, NTS/PPSC/FPSC vacancies and university admissions with official apply links.",
  },
};

export default async function JobsIndexPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const kind = typeof sp.kind === "string" ? sp.kind : undefined;
  const sortParam = typeof sp.sort === "string" ? sp.sort : undefined;
  const sort =
    sortParam === "newest" || sortParam === "closing_last" ? sortParam : "closing_soon";

  const { page, unavailable } = await getListingsResult({ q: q || undefined, kind, sort, limit: 30 });

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: "Jobs", item: `${SITE_URL}/jobs` },
    ],
  };

  return (
    <div className="w-full max-w-[1140px] mx-auto px-4 md:px-8 py-5 flex flex-col gap-4">
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
        type="application/ld+json"
      />
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[14px] font-semibold text-on-surface-variant">
        <Link className="hover:text-primary flex items-center gap-1 min-h-[44px]" href="/">
          <Home className="w-3.5 h-3.5" />
          <span>Home</span>
        </Link>
        <span>›</span>
        <span className="text-primary">All Listings</span>
      </nav>

      <div className="flex flex-col gap-1">
        <h1 className="text-[24px] md:text-[30px] font-bold text-ink">
          {kind === "admission"
            ? "Government Admissions & Entry Tests 2026"
            : "Latest Government Jobs in Pakistan 2026"}
        </h1>
        {!unavailable && (
          <p className="text-[14px] text-on-surface-variant">{page.total} open listings</p>
        )}
      </div>

      <form action="/jobs" method="GET" className="flex gap-2">
        {kind && <input name="kind" type="hidden" value={kind} />}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
          <label className="sr-only" htmlFor="jobs-search-input">
            Jobs talash karein
          </label>
          <input
            id="jobs-search-input"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Post, department ya shehar likhein (maslan Computer Operator)..."
            className="placeholder:text-on-surface-variant w-full h-11 pl-9 pr-3 rounded-lg bg-surface border border-outline-variant text-[16px] text-on-surface focus:border-primary"
          />
        </div>
        <button
          type="submit"
          className="h-11 px-4 bg-primary text-on-primary text-[14px] font-semibold rounded-lg cursor-pointer"
        >
          Search
        </button>
      </form>

      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {[
          { label: "Closing Soon", href: `/jobs?sort=closing_soon${q ? `&q=${encodeURIComponent(q)}` : ""}`, active: sort === "closing_soon" },
          { label: "Newest First", href: `/jobs?sort=newest${q ? `&q=${encodeURIComponent(q)}` : ""}`, active: sort === "newest" },
          { label: "Jobs Only", href: "/jobs?kind=job", active: kind === "job" },
          { label: "Admissions", href: "/jobs?kind=admission", active: kind === "admission" },
        ].map((chip) => (
          <Link
            key={chip.label}
            href={chip.href}
            className={`h-11 min-h-[44px] px-4 rounded-full text-[14px] font-semibold flex items-center flex-shrink-0 ${
              chip.active
                ? "bg-primary text-on-primary"
                : "bg-surface-container text-on-surface hover:bg-surface-container-low"
            }`}
          >
            {chip.label}
          </Link>
        ))}
      </div>

      {unavailable ? (
        <div className="py-8 flex flex-col items-center gap-3 text-center" role="alert">
          <p className="text-[16px] text-on-surface-variant max-w-prose">
            Is waqt listings load nahi ho sakeen — server se rabta nahi ho saka.
            Yeh khali feed nahi hai.
          </p>
          <Link
            href="/jobs"
            className="min-h-[44px] px-4 rounded-lg bg-primary hover:bg-ink text-on-primary text-[14px] font-semibold inline-flex items-center transition-colors"
          >
            Dobara Koshish Karein
          </Link>
        </div>
      ) : page.items.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 border-t border-outline-variant">
          {page.items.map((item) => (
            <ListingCard headingLevel={2} key={item.id} item={item} />
          ))}
        </div>
      ) : (
        <div className="py-8 text-center text-[16px] text-on-surface-variant">
          {q
            ? `"${q}" ke liye koi matching listing nahi mili. Search lafz tabdeel kar ke dekhein, ya `
            : "Koi matching listing nahi mili. Filter tabdeel kar ke dekhein, ya "}
          <Link className="text-primary font-semibold underline" href="/jobs">
            tamam jobs dekhein
          </Link>
          .
        </div>
      )}

      <p className="pt-3 mt-1 border-t border-outline-variant text-[14px] text-on-surface-variant leading-relaxed">
        DeadlineBell ek independent website hai, kisi sarkari idare se taaluq nahi. Hamesha
        official advert se confirm karein.
      </p>
    </div>
  );
}
