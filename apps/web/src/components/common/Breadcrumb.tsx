import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";

export type Crumb = { label: string; href?: string };

/**
 * Shared breadcrumb (pass 4, S1). One model everywhere: 44px row, Home icon
 * on the first crumb, ChevronRight separators (aria-hidden), current page
 * last with aria-current, single line that scrolls instead of wrapping so
 * page-top rhythm never changes height. Pages place it first inside the
 * standard container (py-5, gap-4) so the H1 lands at the same y.
 */
export function Breadcrumb({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <ol className="flex items-center gap-1 text-[14px] font-semibold text-on-surface-variant overflow-x-auto whitespace-nowrap no-scrollbar">
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={`${item.label}-${i}`} className="flex items-center gap-1 shrink-0 min-w-0">
              {i > 0 && <ChevronRight aria-hidden="true" className="w-3.5 h-3.5 shrink-0" />}
              {last || !item.href ? (
                <span
                  aria-current={last ? "page" : undefined}
                  className="text-primary font-bold min-h-[44px] inline-flex items-center max-w-[46vw] sm:max-w-none truncate"
                >
                  {item.label}
                </span>
              ) : (
                <Link
                  className="hover:text-primary transition-colors min-h-[44px] inline-flex items-center gap-1 px-1 -mx-1"
                  href={item.href}
                >
                  {i === 0 && <Home aria-hidden="true" className="w-3.5 h-3.5" />}
                  <span>{item.label}</span>
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
