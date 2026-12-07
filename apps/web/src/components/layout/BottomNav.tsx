"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Briefcase, Building2, CheckCircle2, GraduationCap } from "lucide-react";

const TABS = [
  { href: "/", label: "Jobs", icon: Briefcase, match: (p: string) => p === "/" || p.startsWith("/jobs") },
  { href: "/#browse-section", label: "Shehar", icon: Building2, match: () => false },
  {
    href: "/commissions",
    label: "Commissions",
    icon: CheckCircle2,
    match: (p: string) =>
      p.startsWith("/commissions") || p === "/nts" || p === "/ppsc" || p === "/fpsc",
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

  return (
    <nav
      aria-label="Mobile tabs"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 pb-safe bg-surface-container-lowest border-t border-outline-variant"
    >
      <div className="flex justify-around items-center h-16 px-2">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = tab.match(pathname);
          return (
            <Link
              key={tab.label}
              aria-current={active ? "page" : undefined}
              href={tab.href}
              className={`flex flex-col items-center justify-center gap-0.5 min-w-[56px] min-h-[44px] transition-colors ${
                active
                  ? "text-primary font-semibold"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[12px] leading-tight font-medium">{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
