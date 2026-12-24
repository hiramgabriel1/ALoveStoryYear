"use client";

import { useEffect, type ReactNode } from "react";
import { audio } from "@/lib/audio";
import { useGameStore } from "@/store/gameStore";
import { useSettingsStore } from "@/store/settingsStore";
import { useUIStore } from "@/store/uiStore";

export function Providers({ children }: { children: ReactNode }) {
  useEffect(() => {
    let cancelled = false;

    const hydrate = async () => {
      await Promise.resolve(useGameStore.persist.rehydrate());
      await Promise.resolve(useSettingsStore.persist.rehydrate());
      if (cancelled) return;
      const { musicOn, sfxOn } = useSettingsStore.getState();
      audio.configure(musicOn, sfxOn);
      useUIStore.setState({ hydrated: true });
    };

    void hydrate();

    const unsubscribe = useSettingsStore.subscribe((state) => {
      audio.configure(state.musicOn, state.sfxOn);
    });

    const unlock = () => {
      const state = useSettingsStore.getState();
      audio.configure(state.musicOn, state.sfxOn);
      audio.unlock();
    };

    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });

    return () => {
      cancelled = true;
      unsubscribe();
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  return <>{children}</>;
}
