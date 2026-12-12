"use client";

import { Printer } from "lucide-react";

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="flex items-center gap-2 rounded-lg min-h-[44px] px-3 py-2 text-[14px] font-medium text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-on-surface"
    >
      <Printer className="w-3.5 h-3.5" aria-hidden="true" />
      Print Page
    </button>
  );
}
