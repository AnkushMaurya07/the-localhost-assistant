"use client";

import { create } from "zustand";

interface UIState {
  sidebarOpen: boolean;
  useRag: boolean;
  useTools: boolean;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  setUseRag: (useRag: boolean) => void;
  setUseTools: (useTools: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: true,
  useRag: true,
  useTools: false,
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setUseRag: (useRag) => set({ useRag }),
  setUseTools: (useTools) => set({ useTools }),
}));
