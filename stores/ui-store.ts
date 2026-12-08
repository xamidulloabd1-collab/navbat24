import { create } from 'zustand';

interface UIState {
  isCommandOpen: boolean;
  isSidebarOpen: boolean;
  setCommandOpen: (open: boolean) => void;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  isCommandOpen: false,
  isSidebarOpen: true,
  setCommandOpen: (open) => set({ isCommandOpen: open }),
  setSidebarOpen: (open) => set({ isSidebarOpen: open }),
  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
}));
