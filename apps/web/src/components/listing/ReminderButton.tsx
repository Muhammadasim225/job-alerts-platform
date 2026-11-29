"use client";

import { BellRing } from "lucide-react";
import { useUIStore } from "@/lib/store/ui";

export function ReminderButton({
  city,
  variant = "primary",
  label = "Reminder Lagayein",
}: {
  city?: string;
  variant?: "primary" | "sticky";
  label?: string;
}) {
  const openAlertModal = useUIStore((s) => s.openAlertModal);

  if (variant === "sticky") {
    return (
      <button
        onClick={() => openAlertModal(city)}
        type="button"
        className="h-12 px-4 bg-[#FEF3C7] active:bg-[#FDE68A] text-[#92400E] rounded-lg flex items-center justify-center gap-1.5 text-[14px] font-semibold shadow-sm min-h-[48px] flex-shrink-0 cursor-pointer"
      >
        <BellRing className="w-5 h-5 text-[#D97706]" />
        <span>{label}</span>
      </button>
    );
  }

  return (
    <button
      onClick={() => openAlertModal(city)}
      type="button"
      className="h-12 px-3 rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-primary text-[14px] font-semibold flex items-center justify-center gap-1.5 shadow-sm transition-colors min-h-[48px] cursor-pointer"
    >
      <BellRing className="w-[18px] h-[18px] text-tertiary-container" />
      <span>{label}</span>
    </button>
  );
}
