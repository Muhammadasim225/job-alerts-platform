import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page Not Found",
  description: "The page you are looking for does not exist on DeadlineBell.",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <div className="w-full max-w-[1140px] mx-auto px-4 md:px-8 py-10 flex flex-col gap-4">
      <h1 className="text-[24px] md:text-[30px] font-bold text-ink tracking-tight">
        Page nahi mila
      </h1>
      <p className="text-[16px] text-on-surface-variant leading-relaxed max-w-prose">
        Yeh page mojood nahi hai, ya listing band ho chuki hai. Neeche se koi
        section chunein — har listing ke sath official link aur last date di
        hoti hai.
      </p>
      <nav aria-label="Recovery" className="flex flex-wrap gap-2">
        {[
          { href: "/jobs", label: "Tamam Jobs" },
          { href: "/closing-soon", label: "Closing Soon" },
          { href: "/commissions", label: "Commissions" },
          { href: "/admissions", label: "Admissions" },
        ].map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="min-h-[44px] px-4 rounded-lg border border-primary text-primary text-[14px] font-semibold inline-flex items-center hover:bg-fresh-bg transition-colors"
          >
            {l.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
