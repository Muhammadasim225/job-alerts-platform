"use client";

import { create } from "zustand";

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
}

interface UIState {
  alertModalOpen: boolean;
  alertPrefillCity: string;
  menuOpen: boolean;
  toasts: ToastMessage[];
  openAlertModal: (city?: string) => void;
  closeAlertModal: () => void;
  setMenuOpen: (open: boolean) => void;
  pushToast: (title: string, description?: string) => void;
  dismissToast: (id: string) => void;
}

export const useUIStore = create<UIState>((set) => ({
  alertModalOpen: false,
  alertPrefillCity: "",
  menuOpen: false,
  toasts: [],
  openAlertModal: (city) =>
    set((s) => ({
      alertModalOpen: true,
      alertPrefillCity: city ?? s.alertPrefillCity,
    })),
  closeAlertModal: () => set({ alertModalOpen: false }),
  setMenuOpen: (open) => set({ menuOpen: open }),
  pushToast: (title, description) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    set((s) => ({ toasts: [...s.toasts.slice(-2), { id, title, description }] }));
    setTimeout(() => {
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
    }, 6000);
  },
  dismissToast: (id) =>
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));
