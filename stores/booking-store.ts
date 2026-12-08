import { create } from 'zustand';

interface BookingState {
  isQuickOpen: boolean;
  openQuick: () => void;
  closeQuick: () => void;
  
  selectedDate: string; // YYYY-MM-DD
  setSelectedDate: (d: string) => void;
  
  viewMode: 'day' | 'week' | 'month';
  setViewMode: (v: 'day' | 'week' | 'month') => void;
}

export const useBookingStore = create<BookingState>((set) => ({
  isQuickOpen: false,
  openQuick: () => set({ isQuickOpen: true }),
  closeQuick: () => set({ isQuickOpen: false }),
  
  selectedDate: new Date().toISOString().slice(0, 10),
  setSelectedDate: (d) => set({ selectedDate: d }),
  
  viewMode: 'week',
  setViewMode: (v) => set({ viewMode: v }),
}));
