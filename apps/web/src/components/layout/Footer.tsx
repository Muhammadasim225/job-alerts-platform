import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function Footer() {
  return (
    <footer className="w-full bg-ink text-on-primary mt-8 pt-8 pb-12 px-4 md:px-8">
      <div className="max-w-[1140px] mx-auto flex flex-col gap-8">
        <div>
          <p className="text-[18px] font-bold text-on-primary">DeadlineBell</p>
          <p className="text-[14px] text-on-primary-container mt-1">
            Job ki last date ab waqt par milegi.
          </p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-left">
          <div className="flex flex-col">
            <span className="text-[14px] font-semibold text-on-primary-container ">
              Shehar
            </span>
            {["Karachi", "Lahore", "Islamabad", "Rawalpindi", "Multan", "Peshawar", "Quetta"].map(
              (city) => (
                <Link
                  prefetch={false}
                  key={city}
                  className="text-[14px] text-on-primary hover:text-white min-h-11 inline-flex items-center"
                  href={`/jobs?q=${encodeURIComponent(city)}`}
                >
                  {city}
                </Link>
              )
            )}
            <Link
              prefetch={false}
              className="text-[14px] font-semibold text-on-primary-container hover:underline min-h-11 inline-flex items-center gap-1"
              href="/#browse-section"
            >
              <span>Sab shehar</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="flex flex-col">
            <span className="text-[14px] font-semibold text-on-primary-container ">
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
                prefetch={false}
                key={item.label}
                className="text-[14px] text-on-primary hover:text-white min-h-11 inline-flex items-center"
                href={item.href}
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="flex flex-col">
            <span className="text-[14px] font-semibold text-on-primary-container ">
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
                prefetch={false}
                key={item.label}
                className="text-[14px] text-on-primary hover:text-white min-h-11 inline-flex items-center"
                href={item.href}
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="flex flex-col">
            <span className="text-[14px] font-semibold text-on-primary-container ">
              Admissions
            </span>
            <Link
              prefetch={false}
              className="text-[14px] text-on-primary hover:text-white min-h-11 inline-flex items-center"
              href="/org/aiou"
            >
              AIOU Matric/MA
            </Link>
            <Link
              prefetch={false}
              className="text-[14px] text-on-primary hover:text-white min-h-11 inline-flex items-center"
              href="/admissions?track=bsn"
            >
              Nursing / BSN
            </Link>
            <Link
              prefetch={false}
              className="text-[14px] text-on-primary hover:text-white min-h-11 inline-flex items-center"
              href="/admissions?track=medical"
            >
              Medical / MDCAT
            </Link>
            <Link
              prefetch={false}
              className="text-[14px] text-on-primary hover:text-white min-h-11 inline-flex items-center"
              href="/admissions?track=postgrad"
            >
              Postgraduate
            </Link>
            <Link
              prefetch={false}
              className="text-[14px] font-semibold text-on-primary-container hover:underline min-h-11 inline-flex items-center gap-1"
              href="/admissions"
            >
              <span>Sab admissions</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="flex flex-wrap gap-x-3 gap-y-1 text-[14px] font-semibold text-on-primary">
          <Link prefetch={false} className="hover:text-white min-h-11 inline-flex items-center" href="/about">
            About Us
          </Link>
          <span>•</span>
          <Link prefetch={false} className="hover:text-white min-h-11 inline-flex items-center" href="/how-it-works">
            How it Works
          </Link>
          <span>•</span>
          <Link prefetch={false} className="hover:text-white min-h-11 inline-flex items-center" href="/privacy">
            Privacy Policy
          </Link>
          <span>•</span>
          <Link prefetch={false} className="hover:text-white min-h-11 inline-flex items-center" href="/terms">
            Terms
          </Link>
          <span>•</span>
          <Link prefetch={false} className="hover:text-white min-h-11 inline-flex items-center" href="/closing-soon">
            Jobs Closing Soon
          </Link>
          <span>•</span>
          <Link prefetch={false} className="hover:text-white min-h-11 inline-flex items-center" href="/police">
            Police Jobs 2026
          </Link>
          <span>•</span>
          <Link prefetch={false} className="hover:text-white text-on-primary-container min-h-11 inline-flex items-center" href="/report-error">
            Report Error (Ghalti batayein)
          </Link>
        </div>

        <div className="pt-4 border-t border-white/15 flex flex-col gap-1">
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
