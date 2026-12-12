"use client";

import Link from "next/link";
import Image from "next/image";
import { Bell, Menu, Search, User, X } from "lucide-react";
import { DeadlineBellLogo } from "./DeadlineBellLogo";
import { useUIStore } from "@/lib/store/ui";

const NAV_LINKS = [
  { href: "/jobs", label: "Jobs" },
  { href: "/#browse-section", label: "Shehar" },
  { href: "/commissions", label: "Commissions" },
  { href: "/admissions", label: "Admissions" },
];

export function Header() {
  const openAlertModal = useUIStore((s) => s.openAlertModal);
  const menuOpen = useUIStore((s) => s.menuOpen);
  const setMenuOpen = useUIStore((s) => s.setMenuOpen);

  return (
    <>
      <header className="fixed top-0 inset-x-0 z-40 bg-surface-container-lowest border-b border-outline-variant pt-safe">
        <div className="max-w-[1140px] mx-auto h-14 px-4 md:px-8 flex items-center justify-between gap-2">
          {/* header: one filled action (Alert); search/account stay quiet icons */}
          <div className="flex items-center gap-2 min-w-0">
            <button
              aria-label="Menu Kholein"
              className="md:hidden w-11 h-11 flex items-center justify-center -ml-2 text-on-surface"
              onClick={() => setMenuOpen(true)}
              type="button"
            >
              <Menu className="w-6 h-6" />
            </button>

            <Link className="flex items-center gap-2 min-w-0" href="/">
              <DeadlineBellLogo className="h-8 w-8 flex-shrink-0 sm:hidden" />
              <Image
                src="/logo.svg"
                alt="DeadlineBell"
                width={252}
                height={48}
                priority
                className="hidden sm:block h-8 w-auto flex-shrink-0"
              />
            </Link>

            <nav className="hidden md:flex items-center gap-4 ml-8" aria-label="Primary">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-[14px] font-medium text-on-surface-variant hover:text-primary transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <Link
              aria-label="Search Vacancies"
              className="w-11 h-11 flex items-center justify-center text-on-surface hover:text-primary transition-colors"
              href="/jobs"
            >
              <Search className="w-5 h-5" />
            </Link>
            <button
              className="min-h-[44px] px-4 bg-primary hover:bg-ink text-on-primary text-[14px] font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer"
              onClick={() => openAlertModal()}
              type="button"
            >
              <Bell className="w-4 h-4 text-tertiary-fixed-dim" />
              <span>Alert</span>
            </button>
            <Link
              aria-label="My Alerts"
              className="w-11 h-11 flex items-center justify-center flex-shrink-0 text-on-surface hover:text-primary transition-colors"
              href="/alerts"
            >
              <User className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-inverse-surface/40"
            onClick={() => setMenuOpen(false)}
          />
          <aside className="relative w-72 max-w-[82vw] bg-surface-container-lowest h-full p-4 flex flex-col gap-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <DeadlineBellLogo className="h-7 w-7" />
                <span className="text-[18px] font-semibold text-primary">DeadlineBell</span>
              </div>
              <button
                aria-label="Menu Band Karein"
                className="w-11 h-11 flex items-center justify-center text-on-surface-variant hover:text-on-surface"
                onClick={() => setMenuOpen(false)}
                type="button"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex flex-col gap-1" aria-label="Mobile drawer">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="px-3 py-3 rounded-lg text-[16px] font-medium text-on-surface hover:bg-surface-container-low"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/about"
                onClick={() => setMenuOpen(false)}
                className="px-3 py-3 rounded-lg text-[16px] font-medium text-on-surface-variant hover:bg-surface-container-low"
              >
                About &amp; How it Works
              </Link>
            </nav>
          </aside>
        </div>
      )}
    </>
  );
}
