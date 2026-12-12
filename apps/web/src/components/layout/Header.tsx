"use client";

import Link from "next/link";
import Image from "next/image";
import { Bell, Menu, Search, User, X } from "lucide-react";
import { DeadlineBellLogo } from "./DeadlineBellLogo";
import { usePathname } from "next/navigation";
import { useUIStore } from "@/lib/store/ui";
import { useDialog } from "@/lib/use-dialog";

const NAV_LINKS = [
  { href: "/jobs", label: "Jobs", match: (p: string) => p === "/jobs" || p.startsWith("/jobs/") },
  { href: "/closing-soon", label: "Closing Soon", match: (p: string) => p === "/closing-soon" },
  {
    href: "/commissions",
    label: "Commissions",
    match: (p: string) =>
      p === "/commissions" || ["/nts", "/ppsc", "/fpsc", "/police", "/idare"].includes(p),
  },
  { href: "/admissions", label: "Admissions", match: (p: string) => p.startsWith("/admissions") },
];

const DRAWER_LINKS = [
  { href: "/jobs", label: "Jobs" },
  { href: "/closing-soon", label: "Closing Soon" },
  { href: "/commissions", label: "Commissions" },
  { href: "/admissions", label: "Admissions" },
  { href: "/jobs", label: "Search Vacancies" },
  { href: "/alerts", label: "Mere Alerts" },
  { href: "/settings", label: "Settings" },
  { href: "/signin", label: "Sign In" },
  { href: "/about", label: "About & How it Works" },
];

export function Header() {
  const pathname = usePathname();
  const openAlertModal = useUIStore((s) => s.openAlertModal);
  const menuOpen = useUIStore((s) => s.menuOpen);
  const setMenuOpen = useUIStore((s) => s.setMenuOpen);
  const drawerRef = useDialog<HTMLDivElement>(menuOpen, () => setMenuOpen(false));

  return (
    <>
      <header className="fixed top-0 inset-x-0 z-40 bg-surface-container-lowest border-b border-outline-variant pt-safe">
        <div className="max-w-[1140px] mx-auto h-14 px-4 md:px-8 flex items-center justify-between gap-2 lg:grid lg:grid-cols-[1fr_auto_1fr]">
          {/* header: one filled action (Alert); search/account stay quiet icons */}
          <div className="flex items-center gap-2 min-w-0">
            <button
              aria-controls="mobile-drawer"
              aria-expanded={menuOpen}
              aria-haspopup="dialog"
              aria-label="Menu Kholein"
              className="lg:hidden w-11 h-11 flex items-center justify-center -ml-2 rounded-lg text-on-surface hover:bg-surface-container-low"
              onClick={() => setMenuOpen(true)}
              type="button"
            >
              <Menu aria-hidden="true" className="w-5 h-5" />
            </button>

            <Link aria-label="DeadlineBell home" className="flex items-center gap-2 min-w-0 min-h-[44px]" href="/">
              <DeadlineBellLogo className="h-8 w-8 flex-shrink-0 sm:hidden" />
              <span aria-hidden="true" className="sm:hidden text-[16px] font-bold text-ink tracking-tight">
                DeadlineBell
              </span>
              <Image
                src="/logo.svg"
                alt=""
                width={252}
                height={48}
                priority
                className="hidden sm:block h-8 w-auto flex-shrink-0"
              />
            </Link>

          </div>

          {/* Centre zone: nav is its own group, not glued to the logo (H1).
              Active page = weight + amber underline + aria-current (H2). */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Primary">
            {NAV_LINKS.map((item) => {
              const active = item.match(pathname);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`text-[14px] px-3 rounded-lg min-h-[44px] inline-flex items-center transition-colors hover:bg-surface-container-low hover:text-primary ${
                    active
                      ? "font-bold text-primary underline decoration-tertiary-fixed-dim decoration-2 underline-offset-8"
                      : "font-medium text-on-surface-variant"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 flex-shrink-0 lg:justify-self-end">
            <Link
              aria-label="Search Vacancies"
              title="Search Vacancies"
              className="hidden sm:flex w-11 h-11 items-center justify-center rounded-lg text-on-surface hover:text-primary hover:bg-surface-container-low transition-colors"
              href="/jobs"
            >
              <Search aria-hidden="true" className="w-5 h-5" />
            </Link>
            <button
              aria-haspopup="dialog"
              className="min-h-[44px] px-4 bg-primary hover:bg-ink text-on-primary text-[14px] font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer"
              onClick={() => openAlertModal()}
              type="button"
            >
              <Bell aria-hidden="true" className="w-5 h-5 text-tertiary-fixed-dim" />
              <span>Alert</span>
            </button>
            <Link
              aria-label="My Alerts"
              title="My Alerts"
              className="w-11 h-11 flex items-center justify-center flex-shrink-0 rounded-lg text-on-surface hover:text-primary hover:bg-surface-container-low transition-colors"
              href="/alerts"
            >
              <User aria-hidden="true" className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            aria-hidden="true"
            className="fixed inset-0 bg-inverse-surface/40"
            onClick={() => setMenuOpen(false)}
          />
          <div
            ref={drawerRef}
            aria-label="Menu"
            aria-modal="true"
            id="mobile-drawer"
            role="dialog"
            className="relative w-72 max-w-[82vw] bg-surface-container-lowest h-full p-4 flex flex-col gap-4 shadow-2xl overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <DeadlineBellLogo className="h-8 w-8" />
                <span className="text-[16px] font-bold text-ink tracking-tight">DeadlineBell</span>
              </div>
              <button
                aria-label="Menu Band Karein"
                className="w-11 h-11 flex items-center justify-center text-on-surface-variant hover:text-on-surface"
                onClick={() => setMenuOpen(false)}
                type="button"
              >
                <X aria-hidden="true" className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex flex-col gap-1" aria-label="Mobile drawer">
              {DRAWER_LINKS.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  aria-current={pathname === item.href ? "page" : undefined}
                  className={`px-3 min-h-[44px] flex items-center rounded-lg text-[16px] hover:bg-surface-container-low ${
                    pathname === item.href
                      ? "font-bold text-primary underline decoration-tertiary-fixed-dim decoration-2 underline-offset-4"
                      : "font-medium text-on-surface"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      )}
    </>
  );
}
