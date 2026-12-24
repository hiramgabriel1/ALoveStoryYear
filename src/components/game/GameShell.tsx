"use client";

import { useRouter } from "next/navigation";
import { BookHeart, ChevronLeft, Pause, RefreshCw, TriangleAlert } from "lucide-react";
import { CHAPTERS } from "@/data/story";
import { AlbumModal } from "@/components/ui/AlbumModal";
import { SoundToggles } from "@/components/ui/SoundToggles";
import { audio } from "@/lib/audio";
import { useGameStore } from "@/store/gameStore";
import { useUIStore } from "@/store/uiStore";
import { ArcEnding } from "./ArcEnding";
import { ChapterComplete } from "./ChapterComplete";
import { ChapterIntro } from "./ChapterIntro";
import { DialogueBox } from "./DialogueBox";
import { GameCanvas } from "./GameCanvas";
import { MemoryToast } from "./MemoryToast";
import { TipCard } from "./TipCard";
import { PauseMenu } from "./PauseMenu";
import { PromptChip } from "./PromptChip";
import { TouchControls } from "./TouchControls";

export function GameShell() {
  const router = useRouter();
  const hydrated = useUIStore((state) => state.hydrated);
  const gameReady = useUIStore((state) => state.gameReady);
  const gameError = useUIStore((state) => state.gameError);
  const dialogueId = useUIStore((state) => state.dialogueId);
  const overlay = useUIStore((state) => state.overlay);
  const hint = useUIStore((state) => state.hint);
  const introChapter = useUIStore((state) => state.introChapter);
  const chapterId = useGameStore((state) => state.currentChapter);
  const chapter = CHAPTERS[chapterId];

  const busy = Boolean(dialogueId || introChapter || overlay);
  const worldActive = gameReady && !dialogueId && !overlay && !introChapter;

  if (!hydrated) {
    return (
      <main className="play-screen play-screen-loading">
        <div className="boot-card" role="status">
          <div className="boot-heart" aria-hidden="true" />
          <p className="boot-title">Cargando nuestra historia...</p>
          <p className="boot-sub">Preparando los recuerdos guardados.</p>
        </div>
      </main>
    );
  }

  const goHome = () => {
    if (busy) return;
    audio.sfx("open");
    useUIStore.getState().resetPlayUI();
    router.push("/");
  };

  const openAlbum = () => {
    if (busy || !gameReady) return;
    audio.sfx("open");
    useUIStore.getState().setOverlay("album");
  };

  const openPause = () => {
    if (busy || !gameReady) return;
    audio.sfx("open");
    useUIStore.getState().setOverlay("pause");
  };

  return (
    <main className="play-screen">
      <header className="play-hud">
        <button type="button" className="hud-back" onClick={goHome} disabled={busy}>
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          <span>Inicio</span>
        </button>

        <div className="hud-title">
          <p className="hud-chapter-label">{chapter.label}</p>
          <h1 className="hud-chapter-title">{chapter.title}</h1>
        </div>

        <div className="hud-tools">
          <SoundToggles />
          <button
            type="button"
            className="icon-btn"
            onClick={openAlbum}
            disabled={busy || !gameReady}
            aria-label="Abrir álbum de recuerdos"
            title="Álbum de recuerdos"
          >
            <BookHeart className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={openPause}
            disabled={busy || !gameReady}
            aria-label="Pausar juego"
            title="Pausa (Esc)"
          >
            <Pause className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </header>

      <section className="stage-wrap" aria-label="Escena del juego">
        <div className="stage">
          {hydrated ? <GameCanvas /> : null}

          {!gameReady && !gameError ? (
            <div className="stage-loading" role="status">
              <div className="boot-heart" aria-hidden="true" />
              <p>Cargando el mundo...</p>
            </div>
          ) : null}

          {gameError ? (
            <div className="stage-error" role="alert">
              <TriangleAlert className="h-8 w-8 text-rose" aria-hidden="true" />
              <p className="stage-error-title">Algo salió mal</p>
              <p className="stage-error-text">{gameError}</p>
              <button type="button" className="pixel-btn" onClick={() => window.location.reload()}>
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Recargar
              </button>
            </div>
          ) : null}

          {worldActive ? (
            <>
              <div className="prompt-layer">
                <PromptChip />
              </div>
              <TouchControls />
            </>
          ) : null}

          <ChapterIntro />
          <DialogueBox />
        </div>

        <div className="stage-footer">
          <p className="stage-hint">
            {hint ?? "Explora con calma. Algo bonito te espera en algún rincón."}
          </p>
          <p className="stage-controls-hint">
            WASD / Flechas · E o Enter para interactuar · Esc para pausa
          </p>
        </div>
      </section>

      <MemoryToast />
      <TipCard />

      {overlay === "pause" ? <PauseMenu /> : null}
      {overlay === "chapterComplete" ? <ChapterComplete /> : null}
      {overlay === "arcEnding" ? <ArcEnding /> : null}
      {overlay === "album" ? (
        <AlbumModal onClose={() => useUIStore.getState().setOverlay(null)} />
      ) : null}
    </main>
  );
}
