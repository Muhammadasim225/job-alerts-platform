/**
 * Mobile bottom layer model (de-slop pass 3, 12 Dec 2026).
 *
 * Exactly ONE persistent bottom layer per route on mobile:
 * - "browse": labelled bottom nav only (home, lists, hubs, results, org).
 * - "detail": sticky action bar only (job/admission detail: Apply + Alert);
 *   the bottom nav unmounts so the two never stack.
 * - "form": neither layer (sign-in, alert wizard, settings) — submit stays
 *   inline above the keyboard.
 *
 * Transient toasts queue ABOVE the single layer (see ToastHost). Banners are
 * inline in flow, never a persistent bottom bar. Layer height budget:
 * 64px + env(safe-area-inset-bottom). Main content clearance matches the
 * actual layer (see AppShell), so the footer is never hidden behind it.
 */
export type BottomLayer = "browse" | "detail" | "form";

/** Listing slugs end in "-<id>"; hub slugs (lahore, police, …) do not. */
const LISTING_PATH_RE = /^\/jobs\/.+-\d+$/;

const FORM_PATHS = new Set(["/signin", "/alerts/new", "/settings"]);

export function bottomLayerForPath(pathname: string): BottomLayer {
  if (FORM_PATHS.has(pathname)) return "form";
  if (LISTING_PATH_RE.test(pathname)) return "detail";
  return "browse";
}

/** Shared classes for the detail-route sticky action bar (the sole layer). */
export const DETAIL_ACTION_BAR_CLASS =
  "md:hidden fixed bottom-0 inset-x-0 z-40 bg-surface border-t border-outline-variant px-4 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom,0px))] flex items-center gap-2";
