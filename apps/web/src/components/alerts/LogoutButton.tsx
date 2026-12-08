"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

export function LogoutButton() {
  const router = useRouter();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.refresh();
  }

  return (
    <button
      onClick={logout}
      type="button"
      className="h-11 px-4 rounded-lg bg-surface-container text-on-surface text-[14px] font-semibold inline-flex items-center gap-2 hover:bg-surface-container-low cursor-pointer"
    >
      <LogOut className="w-3.5 h-3.5" />
      <span>Sign Out</span>
    </button>
  );
}
