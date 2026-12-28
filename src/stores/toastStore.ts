import { create } from "zustand";

export interface ToastState {
  message: string | null;
  notify: (message: string) => void;
  clear: () => void;
}

let timerId: number | undefined;

export const useToastStore = create<ToastState>((set) => ({
  message: null,
  notify: (message) => {
    if (typeof window !== "undefined" && timerId !== undefined) {
      window.clearTimeout(timerId);
    }
    set({ message });
    if (typeof window !== "undefined") {
      timerId = window.setTimeout(() => {
        set({ message: null });
        timerId = undefined;
      }, 2200);
    }
  },
  clear: () => set({ message: null }),
}));
