import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { safeStorage } from "@/lib/browserStorage";

type SettingsState = {
  musicOn: boolean;
  sfxOn: boolean;
  toggleMusic: () => void;
  toggleSfx: () => void;
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      musicOn: true,
      sfxOn: true,
      toggleMusic: () => set((state) => ({ musicOn: !state.musicOn })),
      toggleSfx: () => set((state) => ({ sfxOn: !state.sfxOn })),
    }),
    {
      name: "nh-settings-v1",
      version: 1,
      storage: createJSONStorage(() => safeStorage),
      skipHydration: true,
      partialize: (state) => ({ musicOn: state.musicOn, sfxOn: state.sfxOn }),
    },
  ),
);
