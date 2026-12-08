"use client";

import { useCallback, useMemo, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { UserCheck } from "lucide-react";

const EDU_CHIPS = [
  { value: "matric", label: "Matric" },
  { value: "inter", label: "Inter" },
  { value: "bachelor", label: "Bachelor" },
  { value: "master", label: "Master" },
] as const;

const BPS_RANGES = [
  { value: "", label: "BPS Scale" },
  { value: "1-10", label: "BPS 1–10" },
  { value: "11-16", label: "BPS 11–16" },
  { value: "17-22", label: "BPS 17+" },
] as const;

export function HubFilterBar({
  totalOpen,
  femaleCount,
}: {
  totalOpen: number;
  femaleCount: number;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const activeEdu = searchParams.get("education_level") || "";
  const activeGender = searchParams.get("gender") || "";
  const bpsMin = searchParams.get("bps_min") || "";
  const bpsMax = searchParams.get("bps_max") || "";

  const activeBps = useMemo(() => {
    if (!bpsMin && !bpsMax) return "";
    return `${bpsMin}-${bpsMax}`;
  }, [bpsMin, bpsMax]);

  const hasFilters = Boolean(activeEdu || activeGender || activeBps);

  const pushParams = useCallback(
    (mutate: (next: URLSearchParams) => void) => {
      const next = new URLSearchParams(searchParams.toString());
      mutate(next);
      const qs = next.toString();
      startTransition(() => {
        router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
      });
    },
    [pathname, router, searchParams]
  );

  const clearAll = useCallback(() => {
    startTransition(() => {
      router.replace(pathname, { scroll: false });
    });
  }, [pathname, router]);

  return (
    <div className={`mb-4 transition-opacity ${isPending ? "opacity-70" : "opacity-100"}`}>
      <div className="px-4 md:px-8 mb-2 flex items-center justify-between">
        <span className="text-[14px] font-semibold uppercase tracking-wider text-on-surface-variant">
          Taleemi Qabiliyat Filter
        </span>
        {hasFilters && (
          <button
            onClick={clearAll}
            type="button"
            className="text-[14px] font-semibold text-primary hover:underline cursor-pointer"
          >
            Clear all
          </button>
        )}
      </div>

      <div className="flex items-center gap-2 overflow-x-auto px-4 md:px-8 py-1 no-scrollbar text-nowrap">
        <button
          onClick={clearAll}
          type="button"
          className={`h-11 min-h-[44px] px-4 rounded-full text-[14px] font-semibold flex items-center gap-2 flex-shrink-0 cursor-pointer transition-colors ${
            !hasFilters
              ? "bg-primary text-on-primary"
              : "bg-surface-container text-on-surface hover:bg-surface-container-low"
          }`}
        >
          <span>All</span>
          <span
            className={`px-2 py-1 rounded-full text-[14px] ${
              !hasFilters ? "bg-[#0B3F5C] text-on-primary" : "text-on-surface-variant"
            }`}
          >
            {totalOpen}
          </span>
        </button>

        {EDU_CHIPS.map((chip) => {
          const active = activeEdu === chip.value;
          return (
            <button
              key={chip.value}
              onClick={() =>
                pushParams((next) => {
                  if (active) next.delete("education_level");
                  else next.set("education_level", chip.value);
                })
              }
              type="button"
              className={`h-11 min-h-[44px] px-4 rounded-full text-[14px] font-semibold flex items-center gap-1 flex-shrink-0 cursor-pointer transition-colors ${
                active
                  ? "bg-primary text-on-primary"
                  : "bg-surface-container text-on-surface hover:bg-surface-container-low"
              }`}
            >
              <span>{chip.label}</span>
            </button>
          );
        })}

        <button
          onClick={() =>
            pushParams((next) => {
              if (activeGender === "female") next.delete("gender");
              else next.set("gender", "female");
            })
          }
          type="button"
          className={`h-11 min-h-[44px] px-4 rounded-full text-[14px] font-semibold flex items-center gap-1 flex-shrink-0 cursor-pointer transition-colors ${
            activeGender === "female"
              ? "bg-primary text-on-primary"
              : "bg-surface-container text-on-surface hover:bg-surface-container-low"
          }`}
        >
          <UserCheck
            className={`w-4 h-4 ${
              activeGender === "female" ? "text-tertiary-fixed" : "text-on-surface-variant"
            }`}
          />
          <span>Female eligible</span>
          <span className="text-[14px] opacity-80">({femaleCount})</span>
        </button>

        <select
          aria-label="BPS Scale Filter"
          value={activeBps}
          onChange={(e) => {
            const val = e.target.value;
            pushParams((next) => {
              if (!val) {
                next.delete("bps_min");
                next.delete("bps_max");
              } else {
                const [lo, hi] = val.split("-");
                next.set("bps_min", lo);
                next.set("bps_max", hi);
              }
            });
          }}
          className={`h-11 min-h-[44px] px-3 rounded-full text-[14px] font-semibold outline-none flex-shrink-0 cursor-pointer ${
            activeBps
              ? "bg-primary text-on-primary"
              : "bg-surface-container text-on-surface"
          }`}
        >
          {BPS_RANGES.map((r) => (
            <option key={r.value || "all"} value={r.value} className="bg-surface text-on-surface">
              {r.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
