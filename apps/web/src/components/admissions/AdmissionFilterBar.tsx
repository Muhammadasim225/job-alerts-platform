"use client";

import { useCallback, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

const PILLS = [
  { key: "", label: "All Admissions" },
  { key: "aiou", label: "AIOU Islamabad", q: "AIOU" },
  { key: "bsn", label: "Nursing / BSN 4-Year", level: "BSN" },
  { key: "medical", label: "Medical & Allied", q: "Medical" },
  { key: "postgrad", label: "Post-Graduate", level: "MPhil" },
] as const;

export function AdmissionFilterBar({ total }: { total: number }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const activeKey = searchParams.get("track") || "";

  const selectTrack = useCallback(
    (key: string) => {
      const next = new URLSearchParams();
      if (key) next.set("track", key);
      const qs = next.toString();
      startTransition(() => {
        router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
      });
    },
    [pathname, router]
  );

  return (
    <div className={`mt-1 mb-2 transition-opacity ${isPending ? "opacity-70" : "opacity-100"}`}>
      <div className="flex items-center gap-2 px-4 md:px-8 overflow-x-auto no-scrollbar py-1.5">
        {PILLS.map((pill) => {
          const active = activeKey === pill.key;
          return (
            <button
              key={pill.key || "all"}
              onClick={() => selectTrack(pill.key)}
              type="button"
              className={`h-9 px-3.5 rounded-full text-[12px] font-semibold whitespace-nowrap flex items-center gap-1.5 flex-shrink-0 cursor-pointer transition-colors ${
                active
                  ? "bg-primary text-on-primary shadow-sm"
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
    </div>
  );
}
