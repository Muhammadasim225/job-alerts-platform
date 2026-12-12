"use client";

import { BellPlus } from "lucide-react";
import { useUIStore } from "@/lib/store/ui";

export function AlertTriggerButton({
  label,
  variant = "hero",
  city,
}: {
  label: string;
  variant?: "hero" | "secondary" | "bar";
  city?: string;
}) {
  const openAlertModal = useUIStore((s) => s.openAlertModal);

  return (
    <button
      aria-haspopup="dialog"
      onClick={() => openAlertModal(city)}
      type="button"
      className={
        variant === "bar"
          ? "h-11 px-4 shrink-0 bg-primary hover:bg-ink text-on-primary text-[14px] font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer"
          : variant === "hero"
            ? "w-full md:w-auto md:px-6 h-12 bg-primary hover:bg-ink text-on-primary text-[14px] font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer"
            : "w-full md:w-auto md:px-6 h-11 bg-primary hover:bg-ink text-on-primary text-[14px] font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer"
      }
    >
      <BellPlus aria-hidden="true" className="w-5 h-5 text-tertiary-fixed-dim" />
      <span>{label}</span>
    </button>
  );
}
