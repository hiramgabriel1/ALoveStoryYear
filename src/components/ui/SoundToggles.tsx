"use client";

import { Music2, Volume2, VolumeX } from "lucide-react";
import { audio } from "@/lib/audio";
import { useSettingsStore } from "@/store/settingsStore";

export function SoundToggles({ className = "" }: { className?: string }) {
  const musicOn = useSettingsStore((state) => state.musicOn);
  const sfxOn = useSettingsStore((state) => state.sfxOn);

  const toggleMusic = () => {
    audio.unlock();
    useSettingsStore.getState().toggleMusic();
    audio.sfx("blip");
  };

  const toggleSfx = () => {
    audio.unlock();
    useSettingsStore.getState().toggleSfx();
    audio.sfx("blip");
  };

  return (
    <div className={`flex items-center gap-1.5 ${className}`}>
      <button
        type="button"
        className={`icon-btn ${musicOn ? "" : "icon-btn-off"}`}
        aria-pressed={musicOn}
        aria-label={musicOn ? "Silenciar música" : "Activar música"}
        title={musicOn ? "Música activada" : "Música desactivada"}
        onClick={toggleMusic}
      >
        {musicOn ? (
          <Music2 className="h-4 w-4" aria-hidden="true" />
        ) : (
          <VolumeX className="h-4 w-4" aria-hidden="true" />
        )}
      </button>
      <button
        type="button"
        className={`icon-btn ${sfxOn ? "" : "icon-btn-off"}`}
        aria-pressed={sfxOn}
        aria-label={sfxOn ? "Silenciar efectos" : "Activar efectos"}
        title={sfxOn ? "Efectos activados" : "Efectos desactivados"}
        onClick={toggleSfx}
      >
        {sfxOn ? (
          <Volume2 className="h-4 w-4" aria-hidden="true" />
        ) : (
          <VolumeX className="h-4 w-4" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
