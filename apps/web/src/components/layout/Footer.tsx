import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DeadlineBellLogo } from "./DeadlineBellLogo";

/**
 * Footer (pass 4 rebuild, F1–F4). Grouped columns with headings brighter
 * than links, brand mark matching the header, and a legal/link row with
 * NO separator dots — gap spacing only, so nothing can float above the
 * baseline or orphan at a wrap point (the pass-3 44px-box defect).
 * Columns may end at different heights; the hairline above the legal row
 * bounds the blank so it reads as column end, not a missing group.
 * The independence disclaimer lives here only (S8) — pages do not repeat it.
 */
const COLUMNS: {
  heading: string;
  links: { label: string; href: string }[];
  all: { label: string; href: string };
}[] = [
  {
    heading: "Shehar",
    links: ["Karachi", "Lahore", "Islamabad", "Rawalpindi", "Multan", "Peshawar", "Quetta"].map(
      (city) => ({ label: city, href: `/jobs?q=${encodeURIComponent(city)}` })
    ),
    all: { label: "Sab shehar", href: "/#browse-section" },
  },
  {
    heading: "Commission",
    links: [
      { label: "NTS", href: "/nts" },
      { label: "PPSC Punjab", href: "/ppsc" },
      { label: "FPSC Federal", href: "/fpsc" },
      { label: "SPSC Sindh", href: "/org/spsc" },
      { label: "KPPSC Khyber", href: "/org/kppsc" },
      { label: "BPSC Balochistan", href: "/org/bpsc" },
    ],
    all: { label: "Sab commissions", href: "/commissions" },
  },
  {
    heading: "Idare",
    links: [
      { label: "Pak Army", href: "/org/pak-army" },
      { label: "Police Dept", href: "/org/punjab-police" },
      { label: "FIA", href: "/org/fia" },
      { label: "NADRA", href: "/org/nadra" },
      { label: "WAPDA", href: "/org/wapda" },
      { label: "ASF", href: "/org/asf" },
      { label: "MoD", href: "/org/ministry-of-defence" },
    ],
    all: { label: "Sab idare", href: "/idare" },
  },
  {
    heading: "Admissions",
    links: [
      { label: "AIOU Matric/MA", href: "/org/aiou" },
      { label: "Nursing / BSN", href: "/admissions?track=bsn" },
      { label: "Medical / MDCAT", href: "/admissions?track=medical" },
      { label: "Postgraduate", href: "/admissions?track=postgrad" },
    ],
    all: { label: "Sab admissions", href: "/admissions" },
  },
];

const LEGAL_LINKS = [
  { label: "About Us", href: "/about" },
  { label: "How it Works", href: "/how-it-works" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
  { label: "Jobs Closing Soon", href: "/closing-soon" },
  { label: "Police Jobs 2026", href: "/police" },
  { label: "Report Error (Ghalti batayein)", href: "/report-error" },
];

export function Footer() {
  return (
    <footer className="w-full bg-ink text-on-primary pt-10 pb-10 px-4 md:px-8">
      <div className="max-w-[1140px] mx-auto flex flex-col gap-8">
        <div>
          <p className="flex items-center gap-2">
            <span className="rounded-lg ring-1 ring-white/25 inline-flex">
              <DeadlineBellLogo className="h-8 w-8" />
            </span>
            <span className="text-[18px] font-bold text-white tracking-tight">DeadlineBell</span>
          </p>
          <p className="text-[14px] text-on-primary-container mt-2">
            Job ki last date ab waqt par milegi.
          </p>
        </div>

        <nav aria-label="Footer" className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-8 text-left">
          {COLUMNS.map((col) => (
            <div key={col.heading} className="flex flex-col">
              <h2 className="text-[14px] font-bold text-white mb-1">{col.heading}</h2>
              {col.links.map((item) => (
                <Link
                  prefetch={false}
                  key={item.label}
                  className="text-[14px] text-on-primary-container hover:text-white hover:underline min-h-11 inline-flex items-center"
                  href={item.href}
                >
                  {item.label}
                </Link>
              ))}
              <Link
                prefetch={false}
                className="text-[14px] font-semibold text-white hover:underline min-h-11 inline-flex items-center gap-1"
                href={col.all.href}
              >
                <span>{col.all.label}</span>
                <ArrowRight aria-hidden="true" className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </nav>

        <div className="border-t border-white/15 pt-2 flex flex-col gap-2">
          <nav aria-label="Legal" className="flex flex-wrap gap-x-6 text-[14px] font-semibold">
            {LEGAL_LINKS.map((item) => (
              <Link
                prefetch={false}
                key={item.href}
                className="text-white hover:underline min-h-11 inline-flex items-center"
                href={item.href}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <p className="text-[14px] leading-relaxed text-on-primary">
            DeadlineBell ek independent website hai, kisi sarkari idare se taaluq nahi. Hamesha official advert se confirm karein.
          </p>
          <p className="text-[14px] text-on-primary-container">
            Copyright © 2026 DeadlineBell Pakistan. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
