import type { Metadata } from "next";
import { OG_IMAGE, OG_IMAGE_URL } from "@/lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Building2, ExternalLink, Home } from "lucide-react";
import { getOrgDetail } from "@/lib/api/client";
import { ListingCard } from "@/components/listing/ListingCard";
import { AlertTriggerButton } from "@/components/alerts/AlertTriggerButton";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://lastbell.pk";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getOrgDetail(slug);
  if (!data)
    return { title: "Organization Not Found", robots: { index: false, follow: false } };
  const label = data.org.short_name || data.org.name;
  const title = `${label} Jobs 2026 – Last Date & Online Apply`;
  const description = `Latest government jobs at ${data.org.name}, ${data.open_count} open posts and official apply links.`;
  const canonical = `${SITE_URL}/org/${data.org.slug}`;
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      type: "website",
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      images: [OG_IMAGE_URL],
      title,
      description,
    },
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

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: label, item: `${SITE_URL}/org/${org.slug}` },
    ],
  };

  return (
    <div className="w-full max-w-[1140px] mx-auto px-4 md:px-8 py-5 flex flex-col gap-5">
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
        type="application/ld+json"
      />
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[14px] font-semibold text-on-surface-variant">
        <Link className="hover:text-primary flex items-center gap-1" href="/">
          <Home className="w-3.5 h-3.5" />
          <span>Home</span>
        </Link>
        <span>›</span>
        <span className="text-primary">{label}</span>
      </nav>

      <header className="bg-surface-container-lowest p-5 rounded-lg border border-outline-variant flex flex-col gap-3">
        <div className="flex items-center gap-2 text-primary text-[14px] font-semibold ">
          <Building2 className="w-4 h-4" />
          <span>{org.kind}</span>
        </div>
        <h1 className="text-[24px] md:text-[30px] font-bold text-ink leading-tight">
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 border-t border-outline-variant">
            {listings.items.map((item) => (
              <ListingCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <div className="p-4 bg-surface-container-lowest rounded-lg border border-outline-variant text-[14px] text-on-surface-variant">
            Is waqt {label} ki koi listing database mein mojood nahi. Nayi asami aate hi yahan update hogi.
          </div>
        )}
      </section>

      <p className="pt-3 mt-1 border-t border-outline-variant text-[14px] text-on-surface-variant leading-relaxed">
        DeadlineBell ek independent website hai, kisi sarkari idare se taaluq nahi. Hamesha
        official advert se confirm karein.
      </p>
    </div>
  );
}
