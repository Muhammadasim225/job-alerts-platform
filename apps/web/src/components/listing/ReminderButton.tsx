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
        aria-haspopup="dialog"
        onClick={() => openAlertModal(city)}
        type="button"
        className="h-11 px-4 bg-surface border border-primary text-primary active:bg-fresh-bg rounded-lg flex items-center justify-center gap-2 text-[14px] font-semibold flex-shrink-0 cursor-pointer"
      >
        <BellRing className="w-5 h-5 text-tertiary-fixed-dim" aria-hidden="true" />
        <span>{label}</span>
      </button>
    );
  }

  return (
    <button
      aria-haspopup="dialog"
        onClick={() => openAlertModal(city)}
      type="button"
      className="h-12 px-3 rounded-lg bg-surface border border-primary hover:bg-fresh-bg text-primary text-[14px] font-semibold flex items-center justify-center gap-2 transition-colors min-h-[48px] cursor-pointer"
    >
      <BellRing className="w-[18px] h-[18px] text-tertiary-fixed-dim" aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}
