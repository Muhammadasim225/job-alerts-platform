import type { Metadata } from "next";
import Link from "next/link";
import { Home, Search } from "lucide-react";
import { getListings } from "@/lib/api/client";
import { ListingCard } from "@/components/listing/ListingCard";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "All Government Jobs & Admissions 2026",
  description:
    "Browse verified Pakistan government jobs, NTS/PPSC/FPSC vacancies and university admissions with official apply links.",
  alternates: { canonical: "/jobs" },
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

  const page = await getListings({ q: q || undefined, kind, sort, limit: 30 });

  return (
    <div className="w-full max-w-5xl mx-auto px-4 md:px-8 py-5 flex flex-col gap-4">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[12px] font-semibold text-on-surface-variant">
        <Link className="hover:text-primary flex items-center gap-1" href="/">
          <Home className="w-3.5 h-3.5" />
          <span>Home</span>
        </Link>
        <span>›</span>
        <span className="text-primary">All Listings</span>
      </nav>

      <div className="flex flex-col gap-1">
        <h1 className="text-[24px] md:text-[30px] font-bold text-on-surface">
          {kind === "admission"
            ? "Government Admissions & Entry Tests 2026"
            : "Latest Government Jobs in Pakistan 2026"}
        </h1>
        <p className="text-[14px] text-on-surface-variant">
          {page.total} open listings • Verified official sources
        </p>
      </div>

      <form action="/jobs" method="GET" className="flex gap-2">
        {kind && <input name="kind" type="hidden" value={kind} />}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-outline absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            name="q"
            defaultValue={q}
            placeholder="Post, department ya shehar likhein (maslan Computer Operator)..."
            className="w-full h-11 pl-9 pr-3 rounded-lg bg-surface-container-lowest text-[14px] text-on-surface shadow-sm outline-none focus:ring-2 focus:ring-primary-container"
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
            className={`h-9 px-3.5 rounded-full text-[12px] font-semibold flex items-center flex-shrink-0 ${
              chip.active
                ? "bg-primary text-on-primary"
                : "bg-surface-container text-on-surface hover:bg-surface-container-high"
            }`}
          >
            {chip.label}
          </Link>
        ))}
      </div>

      {page.items.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {page.items.map((item) => (
            <ListingCard key={item.id} item={item} />
          ))}
        </div>
      ) : (
        <div className="p-4 bg-surface-container-lowest rounded-xl text-[14px] text-on-surface-variant">
          Koi matching listing nahi mili. Filter ya search lafz tabdeel kar ke dekhein.
        </div>
      )}
    </div>
  );
}
