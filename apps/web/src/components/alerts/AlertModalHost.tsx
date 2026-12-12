"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { useUIStore } from "@/lib/store/ui";

// The alert modal is the heaviest client component on the site; it should
// not ship in the initial bundle of every route. It loads on first open
// and stays mounted afterwards so reopening is instant.
const AlertModal = dynamic(
  () => import("./AlertModal").then((m) => m.AlertModal),
  { ssr: false }
);

export function AlertModalHost() {
  const open = useUIStore((s) => s.alertModalOpen);
  const [everOpened, setEverOpened] = useState(false);

  // Adjust state during render when the modal first opens (React docs
  // pattern) instead of an effect.
  if (open && !everOpened) setEverOpened(true);

  if (!everOpened) return null;
  return <AlertModal />;
}
