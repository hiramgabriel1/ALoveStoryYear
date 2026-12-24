"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { House, Music2, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { CHAPTERS } from "@/data/story";
import { bridge } from "@/game/bridge";
import { audio } from "@/lib/audio";
import { useGameStore } from "@/store/gameStore";
import { useSettingsStore } from "@/store/settingsStore";
import { useUIStore } from "@/store/uiStore";

export function PauseMenu() {
  const router = useRouter();
  const chapterId = useGameStore((state) => state.currentChapter);
  const musicOn = useSettingsStore((state) => state.musicOn);
  const sfxOn = useSettingsStore((state) => state.sfxOn);
  const chapter = CHAPTERS[chapterId];

  const resume = () => {
    audio.sfx("open");
    useUIStore.getState().setOverlay(null);
  };

  const restart = () => {
    audio.sfx("confirm");
    useUIStore.getState().resetPlayUI();
    bridge.emit("restart:chapter");
  };

  const goHome = () => {
    useUIStore.getState().resetPlayUI();
    router.push("/");
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      audio.sfx("open");
      useUIStore.getState().setOverlay(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) resume();
      }}
    >
      <div className="modal-card pause-card" role="dialog" aria-modal="true" aria-labelledby="pause-title">
        <p className="modal-kicker">Un respiro</p>
        <h2 id="pause-title" className="modal-title">
          Pausa
        </h2>
        <p className="modal-subtitle">
          {chapter.label} · {chapter.title}
        </p>

        <div className="pause-actions">
          <button type="button" className="pixel-btn pixel-btn-primary" onClick={resume} autoFocus>
            <Play className="h-4 w-4" aria-hidden="true" />
            Reanudar
          </button>
          <button type="button" className="pixel-btn" onClick={restart}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reiniciar capítulo
          </button>
          <button type="button" className="pixel-btn" onClick={goHome}>
            <House className="h-4 w-4" aria-hidden="true" />
            Volver al inicio
          </button>
        </div>

        <div className="pause-settings">
          <button
            type="button"
            className={`pause-toggle ${musicOn ? "pause-toggle-on" : ""}`}
            aria-pressed={musicOn}
            onClick={() => {
              audio.unlock();
              useSettingsStore.getState().toggleMusic();
              audio.sfx("blip");
            }}
          >
            {musicOn ? (
              <Music2 className="h-4 w-4 text-rose" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4 text-mauve" aria-hidden="true" />
            )}
            <span>Música</span>
            <small>{musicOn ? "Activada" : "Desactivada"}</small>
          </button>
          <button
            type="button"
            className={`pause-toggle ${sfxOn ? "pause-toggle-on" : ""}`}
            aria-pressed={sfxOn}
            onClick={() => {
              audio.unlock();
              useSettingsStore.getState().toggleSfx();
              audio.sfx("blip");
            }}
          >
            {sfxOn ? (
              <Volume2 className="h-4 w-4 text-gold" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4 text-mauve" aria-hidden="true" />
            )}
            <span>Sonidos</span>
            <small>{sfxOn ? "Activados" : "Desactivados"}</small>
          </button>
        </div>

        <p className="pause-tip">
          Muévete con WASD o las flechas. Interactúa con E, Espacio o Enter. En el celular usa los
          controles de abajo.
        </p>
      </div>
    </div>
  );
}
