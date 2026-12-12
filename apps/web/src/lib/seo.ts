const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://lastbell.pk";

/**
 * Shared social-share image. Every page that defines its own openGraph /
 * twitter block must include this — a per-page block without images
 * overrides the layout image and shares render with no preview (audit S1).
 * Job detail pages are the exception: they generate their own image via
 * jobs/[slug]/opengraph-image.tsx.
 */
export const OG_IMAGE = {
  url: `${SITE_URL}/og.png`,
  width: 1200,
  height: 630,
  alt: "DeadlineBell – Job ki last date ab waqt par milegi.",
};

export const OG_IMAGE_URL = `${SITE_URL}/og.png`;
