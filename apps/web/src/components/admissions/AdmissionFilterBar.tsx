"use client";

import { useCallback, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";

const PILLS = [
  { key: "", label: "All Admissions" },
  { key: "aiou", label: "AIOU Islamabad" },
  { key: "bsn", label: "Nursing / BSN 4-Year" },
  { key: "medical", label: "Medical & Allied" },
  { key: "postgrad", label: "Post-Graduate" },
] as const;

export function AdmissionFilterBar({ total }: { total: number }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const activeKey = searchParams.get("track") || "";
  const [query, setQuery] = useState(searchParams.get("q") || "");

  const applyParams = useCallback(
    (trackKey: string, qVal: string) => {
      const next = new URLSearchParams();
      if (trackKey) next.set("track", trackKey);
      if (qVal.trim()) next.set("q", qVal.trim());
      const qs = next.toString();
      startTransition(() => {
        router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
      });
    },
    [pathname, router]
  );

  return (
    <div
      className={`mt-1 mb-4 px-4 md:px-8 transition-opacity ${isPending ? "opacity-70" : "opacity-100"}`}
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 md:bg-surface-container-lowest md:p-2.5 md:rounded-xl md:shadow-sm">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 md:py-0">
          {PILLS.map((pill) => {
            const active = activeKey === pill.key;
            return (
              <button
                key={pill.key || "all"}
                onClick={() => applyParams(pill.key, query)}
                type="button"
                className={`h-9 px-3.5 rounded-full text-[12px] font-semibold whitespace-nowrap flex items-center gap-1.5 flex-shrink-0 cursor-pointer transition-colors ${
                  active
                    ? "bg-primary-container text-on-primary shadow-sm"
                    : "bg-surface-container-high text-on-surface hover:bg-secondary-container"
                }`}
              >
                <span>{pill.label}</span>
                {pill.key === "" && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                      active ? "bg-on-primary/20" : "bg-surface-container-lowest text-primary"
                    }`}
                  >
                    {total}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            applyParams(activeKey, query);
          }}
          className="relative flex items-center flex-shrink-0"
        >
          <Search className="w-4 h-4 text-outline absolute left-3 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Program ya college search karein..."
            className="w-full md:w-60 h-9 pl-9 pr-3 bg-surface-container-lowest md:bg-surface rounded-lg text-[13px] text-on-surface placeholder:text-outline outline-none focus:ring-2 focus:ring-primary-container shadow-sm md:shadow-none"
          />
        </form>
      </div>
    </div>
  );
}
