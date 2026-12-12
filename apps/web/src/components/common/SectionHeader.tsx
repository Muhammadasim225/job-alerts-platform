import Link from "next/link";
import { ArrowRight } from "lucide-react";

/**
 * Shared section header (pass 4, P3). One alignment model: title block and
 * optional action link share a centred 44px row (never baseline/end mixes),
 * the link is always a >=44px target, and the caller owns the
 * heading-to-content gap (16px) so it stays smaller than the section gap.
 */
export function SectionHeader({
  title,
  sub,
  href,
  linkLabel,
  level = 2,
}: {
  title: React.ReactNode;
  sub?: React.ReactNode;
  href?: string;
  linkLabel?: string;
  level?: 2 | 3;
}) {
  const TitleTag = level === 2 ? "h2" : "h3";
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="min-w-0">
        <TitleTag
          className={
            level === 2
              ? "text-[20px] font-bold leading-snug text-on-surface"
              : "text-[18px] font-semibold leading-snug text-on-surface"
          }
        >
          {title}
        </TitleTag>
        {sub}
      </div>
      {href && linkLabel && (
        <Link
          prefetch={false}
          href={href}
          className="text-[14px] font-semibold text-primary hover:text-ink hover:underline inline-flex items-center gap-1 min-h-[44px] shrink-0 whitespace-nowrap"
        >
          <span>{linkLabel}</span>
          <ArrowRight aria-hidden="true" className="w-4 h-4" />
        </Link>
      )}
    </div>
  );
}
