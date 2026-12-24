"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BookHeart,
  Check,
  Heart,
  Lock,
  Play,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { CHAPTER_ORDER, CHAPTERS, MEMORIES, MEMORY_ORDER, type ChapterId } from "@/data/story";
import { AlbumModal } from "@/components/ui/AlbumModal";
import { SoundToggles } from "@/components/ui/SoundToggles";
import { CounterCard, DATING_DATE, RELATIONSHIP_DATE } from "@/components/title/CounterCard";
import { audio } from "@/lib/audio";
import { useGameStore } from "@/store/gameStore";
import { useUIStore } from "@/store/uiStore";

export function TitleScreen() {
  const router = useRouter();
  const hydrated = useUIStore((state) => state.hydrated);
  const started = useGameStore((state) => state.started);
  const currentChapter = useGameStore((state) => state.currentChapter);
  const unlockedChapters = useGameStore((state) => state.unlockedChapters);
  const completedChapters = useGameStore((state) => state.completedChapters);
  const memories = useGameStore((state) => state.memories);
  const [confirmNew, setConfirmNew] = useState(false);
  const [albumOpen, setAlbumOpen] = useState(false);

  const current = CHAPTERS[currentChapter];
  const unlockedSet = new Set(unlockedChapters);
  const completedSet = new Set(completedChapters);
  const memorySet = new Set(memories);

  const playCurrent = () => {
    if (!hydrated) return;
    audio.unlock();
    audio.sfx("confirm");
    const game = useGameStore.getState();
    game.startChapter(game.started ? game.currentChapter : "prologue");
    router.push("/play");
  };

  const playChapter = (id: ChapterId) => {
    if (!hydrated || !unlockedSet.has(id)) return;
    audio.unlock();
    audio.sfx("confirm");
    useGameStore.getState().startChapter(id);
    router.push("/play");
  };

  const startNewStory = () => {
    if (!hydrated) return;
    audio.unlock();
    audio.sfx("confirm");
    const game = useGameStore.getState();
    game.resetProgress();
    game.startChapter("prologue");
    setConfirmNew(false);
    router.push("/play");
  };

  return (
    <main className="title-screen">
      <header className="title-topbar">
        <div className="brand-chip">
          <Heart className="h-3.5 w-3.5 fill-current text-rose" aria-hidden="true" />
          <span>Hiram &amp; Nairin</span>
        </div>
        <SoundToggles />
      </header>

      <div className="title-layout">
        <section className="title-hero" aria-labelledby="game-title">
          <p className="title-eyebrow">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Una historia real, contada en píxeles
          </p>

          <h1 id="game-title" className="title-logo">
            <span>Nuestra</span>
            <span>Historia</span>
          </h1>

          <p className="title-lead">
            Dos personas, un Office Depot y un montón de recuerdos que merecían su propio
            videojuego.
          </p>

          {started ? (
            <p className="title-resume">
              <span>Tu historia va por</span>
              <strong>
                {current.label} · {current.title}
              </strong>
            </p>
          ) : null}

          <div className="title-actions">
            <button
              type="button"
              className="pixel-btn pixel-btn-primary title-main-btn"
              onClick={playCurrent}
              disabled={!hydrated}
            >
              {started ? (
                <Play className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Heart className="h-4 w-4 fill-current" aria-hidden="true" />
              )}
              {started ? "Continuar" : "Comenzar la historia"}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              className="pixel-btn"
              onClick={() => setAlbumOpen(true)}
              disabled={!hydrated}
            >
              <BookHeart className="h-4 w-4" aria-hidden="true" />
              Álbum de recuerdos
              <span className="btn-count">
                {memories.length}/{MEMORY_ORDER.length}
              </span>
            </button>

            {started ? (
              <button
                type="button"
                className="pixel-btn title-reset-btn"
                onClick={() => setConfirmNew(true)}
                disabled={!hydrated}
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Nueva historia
              </button>
            ) : null}
          </div>

          {confirmNew ? (
            <div className="confirm-box" role="alertdialog" aria-label="Confirmar nueva historia">
              <p>
                Esto borrará los capítulos, recuerdos y avances guardados. ¿Empezamos otra vez
                desde el prólogo?
              </p>
              <div className="confirm-actions">
                <button type="button" className="pixel-btn pixel-btn-danger" onClick={startNewStory}>
                  Sí, empezar de nuevo
                </button>
                <button type="button" className="pixel-btn" onClick={() => setConfirmNew(false)}>
                  Cancelar
                </button>
              </div>
            </div>
          ) : null}

          <div className="title-counters">
            <CounterCard label="Días desde «Te me declaré»" from={DATING_DATE} accent="rose" />
            <CounterCard label="Días desde «Somos novios»" from={RELATIONSHIP_DATE} accent="gold" />
          </div>

          <div className="title-note">
            <p>
              <strong>Cómo se juega:</strong> camina con WASD o las flechas, y pulsa E, Espacio o
              Enter para interactuar. En el celular aparecen los controles en pantalla.
            </p>
            <p>Tu avance se guarda automáticamente en este dispositivo.</p>
          </div>
        </section>

        <section className="title-chapters" aria-labelledby="chapters-title">
          <div className="chapters-head">
            <div>
              <p className="chapters-kicker">Seis capítulos</p>
              <h2 id="chapters-title" className="chapters-title">
                Nuestra ruta
              </h2>
            </div>
            <span className="chapters-count" aria-label={`${completedChapters.length} capítulos completados`}>
              {completedChapters.length}/{CHAPTER_ORDER.length}
            </span>
          </div>

          <div className="chapter-list">
            {CHAPTER_ORDER.map((id, index) => {
              const chapter = CHAPTERS[id];
              const locked = !unlockedSet.has(id);
              const completed = completedSet.has(id);
              const isCurrent = started && currentChapter === id;
              const chapterMemories = MEMORY_ORDER.filter(
                (memoryId) => MEMORIES[memoryId].chapterId === id,
              );
              const found = chapterMemories.filter((memoryId) => memorySet.has(memoryId)).length;

              return (
                <button
                  key={id}
                  type="button"
                  className={`chapter-row ${locked ? "chapter-row-locked" : ""} ${
                    isCurrent ? "chapter-row-current" : ""
                  } ${completed ? "chapter-row-completed" : ""}`}
                  disabled={!hydrated || locked}
                  onClick={() => playChapter(id)}
                  aria-label={
                    locked
                      ? `${chapter.label}: bloqueado`
                      : `${chapter.label}: ${chapter.title}. ${completed ? "Completado" : "Disponible"}.`
                  }
                >
                  <span className="chapter-row-num" aria-hidden="true">
                    {String(index).padStart(2, "0")}
                  </span>
                  <span className="chapter-row-main">
                    <span className="chapter-row-meta">
                      {chapter.label}
                      {completed ? " · Completado" : isCurrent ? " · En curso" : ""}
                    </span>
                    <span className="chapter-row-title">
                      {locked ? "Por descubrir" : chapter.title}
                    </span>
                    <span className="chapter-row-sub">
                      {locked ? "Completa el capítulo anterior" : chapter.subtitle}
                    </span>
                    {!locked ? (
                      <span className="chapter-row-mem">
                        <Heart className="h-3 w-3 fill-current" aria-hidden="true" />
                        {found}/{chapterMemories.length} recuerdos
                      </span>
                    ) : null}
                  </span>
                  <span className="chapter-row-side" aria-hidden="true">
                    {locked ? (
                      <Lock className="h-4 w-4" />
                    ) : completed ? (
                      <Check className="h-4 w-4 text-gold" />
                    ) : (
                      <ArrowRight className="h-4 w-4" />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      <footer className="title-footer">
        <span>Una historia de Hiram &amp; Nairin</span>
        <span className="title-footer-dot" aria-hidden="true">
          ·
        </span>
        <span>Hecha con amor, píxeles y código</span>
      </footer>

      {albumOpen ? <AlbumModal onClose={() => setAlbumOpen(false)} /> : null}
    </main>
  );
}
