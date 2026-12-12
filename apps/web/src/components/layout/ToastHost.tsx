"use client";

import { usePathname } from "next/navigation";
import { CheckCircle2, X } from "lucide-react";
import { useUIStore } from "@/lib/store/ui";
import { bottomLayerForPath } from "@/lib/bottom-layer";

/**
 * Toasts: one at a time (queue in the store), announced via aria-live,
 * and positioned ABOVE the single mobile bottom layer so they never cover
 * the nav / Apply bar. Critical information is always also shown inline
 * where it happened — a toast is never the only carrier.
 */
export function ToastHost() {
  const toasts = useUIStore((s) => s.toasts);
  const dismiss = useUIStore((s) => s.dismissToast);
  const layer = bottomLayerForPath(usePathname());
  const toast = toasts[0];

  const bottom =
    layer === "form"
      ? "bottom-[calc(1rem+env(safe-area-inset-bottom,0px))]"
      : "bottom-[calc(64px+0.75rem+env(safe-area-inset-bottom,0px))]";

  return (
    <div
      aria-live="polite"
      role="status"
      className={`fixed ${bottom} md:bottom-6 inset-x-4 sm:left-auto sm:right-4 z-50 flex flex-col gap-2 sm:max-w-sm pointer-events-none`}
    >
      {toast && (
        <div className="pointer-events-auto bg-on-surface text-surface rounded-lg pl-4 pr-1 py-1 shadow-lg flex items-center gap-3">
          <CheckCircle2 aria-hidden="true" className="w-5 h-5 text-tertiary-fixed-dim flex-shrink-0" />
          <div className="flex-1 min-w-0 py-2">
            <p className="text-[14px] font-semibold">{toast.title}</p>
            {toast.description && (
              <p className="text-[14px] text-surface/80 mt-1">{toast.description}</p>
            )}
          </div>
          <button
            aria-label="Band karein"
            className="w-11 h-11 flex items-center justify-center text-surface/70 hover:text-surface cursor-pointer shrink-0"
            onClick={() => dismiss(toast.id)}
            type="button"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
