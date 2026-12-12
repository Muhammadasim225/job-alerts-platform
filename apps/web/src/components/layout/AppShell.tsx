"use client";

import { usePathname } from "next/navigation";
import { bottomLayerForPath } from "@/lib/bottom-layer";

/**
 * Main content shell. Bottom clearance equals the actual mobile bottom
 * layer for this route (64px + safe-area on browse/detail, safe-area only
 * on form routes) so the footer is never hidden behind the layer and no
 * dead space is reserved where there is no layer.
 */
export function AppShell({ children }: { children: React.ReactNode }) {
  const layer = bottomLayerForPath(usePathname());
  const clearance =
    layer === "form"
      ? "pb-[env(safe-area-inset-bottom,0px)]"
      : "pb-[calc(64px+env(safe-area-inset-bottom,0px))]";
  return (
    <main
      id="main-content"
      className={`flex-1 flex flex-col relative w-full pt-14 ${clearance} md:pb-0 bg-background min-h-[calc(100dvh-3.5rem)]`}
    >
      {children}
    </main>
  );
}
