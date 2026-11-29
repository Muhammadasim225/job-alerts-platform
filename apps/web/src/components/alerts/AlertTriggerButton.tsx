"use client";

import { BellPlus } from "lucide-react";
import { useUIStore } from "@/lib/store/ui";

export function AlertTriggerButton({
  label,
  variant = "hero",
  city,
}: {
  label: string;
  variant?: "hero" | "secondary";
  city?: string;
}) {
  const openAlertModal = useUIStore((s) => s.openAlertModal);

  return (
    <button
      onClick={() => openAlertModal(city)}
      type="button"
      className={
        variant === "hero"
          ? "w-full md:w-auto md:px-6 h-12 bg-primary hover:bg-primary-container text-on-primary text-[14px] font-semibold rounded-lg flex items-center justify-center gap-2 shadow-md active:scale-[0.98] transition-all cursor-pointer"
          : "w-full md:w-auto md:px-6 h-11 bg-primary hover:bg-primary-container text-on-primary text-[14px] font-semibold rounded-lg flex items-center justify-center gap-1.5 shadow-sm active:scale-[0.98] transition-transform cursor-pointer"
      }
    >
      <BellPlus className="w-5 h-5 text-tertiary-fixed" />
      <span>{label}</span>
    </button>
  );
}
