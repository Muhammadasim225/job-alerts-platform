"use client";

import { startTransition, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

const POLL_INTERVAL_MS = 20_000;

/**
 * Silently watches `/api/live-version` while the tab is visible.
 * When new jobs are scraped and the backend cache version increments,
 * `startTransition(() => router.refresh())` updates only changed Server Component
 * data in place — no full page reload, no spinner, no scroll reset.
 */
export function LiveFeedRefresher() {
  const router = useRouter();
  const versionRef = useRef<string | null>(null);

  useEffect(() => {
    let active = true;

    async function checkVersion() {
      if (!active || document.visibilityState !== "visible") return;
      try {
        const res = await fetch("/api/live-version", { cache: "no-store" });
        if (!res.ok) return;
        const data: { version?: string | null } = await res.json();
        const nextVer = data.version;
        if (!nextVer) return;
        if (versionRef.current === null) {
          versionRef.current = nextVer;
          return;
        }
        if (nextVer !== versionRef.current) {
          versionRef.current = nextVer;
          startTransition(() => {
            router.refresh();
          });
        }
      } catch {
        // Silent fail; next poll will retry
      }
    }

    checkVersion();
    const timer = setInterval(checkVersion, POLL_INTERVAL_MS);
    const onVisibility = () => {
      if (document.visibilityState === "visible") checkVersion();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      active = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [router]);

  return null;
}
