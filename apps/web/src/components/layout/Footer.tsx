import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function Footer() {
  return (
    <footer className="w-full bg-primary text-surface-container-high mt-8 pt-8 pb-12 px-4 md:px-8">
      <div className="max-w-5xl mx-auto flex flex-col gap-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-left">
          <div className="flex flex-col gap-1">
            <span className="text-[14px] font-semibold text-tertiary-fixed uppercase tracking-wider">
              Shehar
            </span>
            {["Karachi", "Lahore", "Islamabad", "Rawalpindi", "Multan", "Peshawar", "Quetta"].map(
              (city) => (
                <Link
                  key={city}
                  className="text-[14px] text-surface-container-low hover:text-white py-1"
                  href={`/jobs/${city.toLowerCase()}`}
                >
                  {city}
                </Link>
              )
            )}
            <Link
              className="text-[12px] font-semibold text-on-primary-container hover:underline pt-1 flex items-center gap-1"
              href="/#browse-section"
            >
              <span>Sab shehar</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-[14px] font-semibold text-tertiary-fixed uppercase tracking-wider">
              Commission
            </span>
            {[
              { label: "NTS", href: "/nts" },
              { label: "PPSC Punjab", href: "/ppsc" },
              { label: "FPSC Federal", href: "/fpsc" },
              { label: "SPSC Sindh", href: "/org/spsc" },
              { label: "KPPSC Khyber", href: "/org/kppsc" },
            ].map((item) => (
              <Link
                key={item.label}
                className="text-[14px] text-surface-container-low hover:text-white py-1"
                href={item.href}
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-[14px] font-semibold text-tertiary-fixed uppercase tracking-wider">
              Idare
            </span>
            {[
              { label: "Pak Army", href: "/org/pak-army" },
              { label: "Police Dept", href: "/org/punjab-police" },
              { label: "FIA", href: "/org/fia" },
              { label: "NADRA", href: "/org/nadra" },
              { label: "WAPDA", href: "/org/wapda" },
              { label: "ASF", href: "/org/asf" },
              { label: "MoD", href: "/org/ministry-of-defence" },
            ].map((item) => (
              <Link
                key={item.label}
                className="text-[14px] text-surface-container-low hover:text-white py-1"
                href={item.href}
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-[14px] font-semibold text-tertiary-fixed uppercase tracking-wider">
              Admissions
            </span>
            <Link
              className="text-[14px] text-surface-container-low hover:text-white py-1"
              href="/org/aiou"
            >
              AIOU Matric/MA
            </Link>
            <Link
              className="text-[14px] text-surface-container-low hover:text-white py-1"
              href="/jobs?kind=admission"
            >
              Nursing / BSN
            </Link>
            <Link
              className="text-[12px] font-semibold text-on-primary-container hover:underline pt-1 flex items-center gap-1"
              href="/jobs?kind=admission"
            >
              <span>Sab admissions</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="flex flex-wrap gap-x-3 gap-y-1 text-[12px] font-semibold text-surface-container-high">
          <Link className="hover:text-white" href="/about">
            About Us
          </Link>
          <span>•</span>
          <Link className="hover:text-white" href="/how-it-works">
            How it Works
          </Link>
          <span>•</span>
          <Link className="hover:text-white" href="/privacy">
            Privacy Policy
          </Link>
          <span>•</span>
          <Link className="hover:text-white" href="/terms">
            Terms
          </Link>
          <span>•</span>
          <Link className="hover:text-tertiary-fixed text-tertiary-fixed-dim" href="/report-error">
            Report Error (Ghalti batayein)
          </Link>
        </div>

        <div className="p-3 bg-on-primary-fixed/40 rounded-lg flex flex-col gap-1">
          <p className="text-[14px] leading-relaxed text-surface-container-low">
            LastBell ek independent website hai, kisi sarkari idare se taaluq nahi. Hamesha official advert se confirm karein.
          </p>
          <p className="text-[12px] text-surface-variant/80">
            Copyright © 2026 LastBell Pakistan. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
