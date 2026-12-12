"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Briefcase, CheckCircle2, GraduationCap } from "lucide-react";
import { bottomLayerForPath } from "@/lib/bottom-layer";

/**
 * Browse-route bottom layer: 4 labelled destinations, 64px + safe-area.
 * Unmounts on detail routes (sticky action bar is the sole layer there)
 * and on form routes (neither layer). See lib/bottom-layer.ts.
 */
const TABS = [
  { href: "/", label: "Jobs", icon: Briefcase, match: (p: string) => p === "/" || p.startsWith("/jobs") || p === "/closing-soon" || p.startsWith("/org/") },
  {
    href: "/commissions",
    label: "Commissions",
    icon: CheckCircle2,
    match: (p: string) =>
      p.startsWith("/commissions") ||
      ["/nts", "/ppsc", "/fpsc", "/police", "/idare"].includes(p) ||
      /^\/(ajkpsc|bpsc|fpsc|kppsc|nts|ppsc|spsc)\//.test(p),
  },
  {
    href: "/admissions",
    label: "Admissions",
    icon: GraduationCap,
    match: (p: string) => p.startsWith("/admissions"),
  },
  { href: "/alerts", label: "Alerts", icon: Bell, match: (p: string) => p.startsWith("/alerts") },
];

export function BottomNav() {
  const pathname = usePathname();
  if (bottomLayerForPath(pathname) !== "browse") return null;

  return (
    <nav
      aria-label="Mobile tabs"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 pb-safe bg-surface-container-lowest border-t border-outline-variant"
    >
      <div className="flex justify-around items-stretch h-16 px-2">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = tab.match(pathname);
          return (
            <Link
              key={tab.label}
              aria-current={active ? "page" : undefined}
              href={tab.href}
              className={`flex flex-col items-center justify-center gap-1 flex-1 min-h-[44px] transition-colors ${
                active
                  ? "text-primary font-semibold"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              <Icon aria-hidden="true" className="w-5 h-5" strokeWidth={active ? 2.5 : 2} />
              <span className="text-[14px] leading-tight font-medium">{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
