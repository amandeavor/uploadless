import { create } from "zustand";
import { persist } from "zustand/middleware";

const MAX_RECENT = 8;

interface ToolHistoryState {
  favorites: string[];
  recent: string[];
  toggleFavorite: (toolId: string) => void;
  recordRecent: (toolId: string) => void;
  clearRecent: () => void;
  isFavorite: (toolId: string) => boolean;
}

export const useToolHistoryStore = create<ToolHistoryState>()(
  persist(
    (set, get) => ({
      favorites: [],
      recent: [],
      toggleFavorite: (toolId) =>
        set((state) => {
          const exists = state.favorites.includes(toolId);
          return {
            favorites: exists
              ? state.favorites.filter((id) => id !== toolId)
              : [toolId, ...state.favorites],
          };
        }),
      recordRecent: (toolId) =>
        set((state) => ({
          recent: [toolId, ...state.recent.filter((id) => id !== toolId)].slice(
            0,
            MAX_RECENT,
          ),
        })),
      clearRecent: () => set({ recent: [] }),
      isFavorite: (toolId) => get().favorites.includes(toolId),
    }),
    {
      name: "obsidiankit-tool-history-v1",
      partialize: (state) => ({
        favorites: state.favorites,
        recent: state.recent,
      }),
    },
  ),
);
