import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Building2, ExternalLink, Home } from "lucide-react";
import { getOrgDetail } from "@/lib/api/client";
import { ListingCard } from "@/components/listing/ListingCard";
import { AlertTriggerButton } from "@/components/alerts/AlertTriggerButton";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getOrgDetail(slug);
  if (!data) return { title: "Organization Not Found" };
  const label = data.org.short_name || data.org.name;
  return {
    title: `${label} Jobs 2026 – Latest Advertisement, Last Date & Online Apply`,
    description: `${data.org.name} ki latest government jobs, open posts (${data.open_count}) aur official apply links.`,
    alternates: { canonical: `/org/${data.org.slug}` },
    robots: { index: data.indexable, follow: true },
  };
}

export default async function OrgHubPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getOrgDetail(slug, { status: "any", limit: 30 });
  if (!data) notFound();

  const { org, open_count, closed_count, listings } = data;
  const label = org.short_name || org.name;

  return (
    <div className="w-full max-w-[1140px] mx-auto px-4 md:px-8 py-5 flex flex-col gap-5">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[14px] font-semibold text-on-surface-variant">
        <Link className="hover:text-primary flex items-center gap-1" href="/">
          <Home className="w-3.5 h-3.5" />
          <span>Home</span>
        </Link>
        <span>›</span>
        <span className="text-primary">{label}</span>
      </nav>

      <header className="bg-surface-container-lowest p-5 rounded-lg border border-[#E2E8F0] flex flex-col gap-3">
        <div className="flex items-center gap-2 text-primary text-[14px] font-semibold uppercase tracking-wider">
          <Building2 className="w-4 h-4" />
          <span>{org.kind}</span>
        </div>
        <h1 className="text-[24px] md:text-[30px] font-bold text-[#0B3F5C] leading-tight">
          {org.name}{" "}
          {org.short_name && org.short_name.toLowerCase() !== org.name.toLowerCase()
            ? `(${org.short_name})`
            : ""}{" "}
          Jobs 2026
        </h1>
        <div className="flex flex-wrap items-center gap-3 text-[14px] text-on-surface-variant">
          <span>
            <strong className="text-primary">{open_count}</strong> open
          </span>
          <span>•</span>
          <span>{closed_count} archived</span>
          {org.official_url && (
            <>
              <span>•</span>
              <a
                href={org.official_url}
                rel="noopener"
                target="_blank"
                className="text-primary font-semibold inline-flex items-center gap-1 hover:underline"
              >
                <span>Official Website</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </>
          )}
        </div>
        <div>
          <AlertTriggerButton label={`${label} Jobs Alert Lagayein`} variant="secondary" />
        </div>
      </header>

      <section className="flex flex-col gap-3">
        <h2 className="text-[20px] font-semibold text-on-surface">
          All Listings ({listings.total})
        </h2>
        {listings.items.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {listings.items.map((item) => (
              <ListingCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <div className="p-4 bg-surface-container-lowest rounded-lg border border-[#E2E8F0] text-[14px] text-on-surface-variant">
            Is waqt {label} ki koi listing database mein mojood nahi. Nayi asami aate hi yahan update hogi.
          </div>
        )}
      </section>

      <p className="pt-3 mt-1 border-t border-[#E2E8F0] text-[14px] text-on-surface-variant leading-relaxed">
        LastBell ek independent website hai, kisi sarkari idare se taaluq nahi. Hamesha
        official advert se confirm karein.
      </p>
    </div>
  );
}
