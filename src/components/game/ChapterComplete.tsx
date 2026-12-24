"use client";

import { useRouter } from "next/navigation";
import { ArrowRight, Heart, House, Sparkles } from "lucide-react";
import { CHAPTERS, MEMORY_ORDER } from "@/data/story";
import { audio } from "@/lib/audio";
import { useGameStore } from "@/store/gameStore";
import { useUIStore } from "@/store/uiStore";

export function ChapterComplete() {
  const router = useRouter();
  const completedChapter = useUIStore((state) => state.completedChapter);
  const memories = useGameStore((state) => state.memories);

  if (!completedChapter) return null;
  const chapter = CHAPTERS[completedChapter];
  const next = chapter.next ? CHAPTERS[chapter.next] : null;

  const goNext = () => {
    if (!chapter.next) return;
    audio.sfx("confirm");
    useUIStore.getState().resetPlayUI();
    useGameStore.getState().startChapter(chapter.next);
  };

  const goHome = () => {
    audio.sfx("open");
    useUIStore.getState().resetPlayUI();
    router.push("/");
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-card completion-card" role="dialog" aria-modal="true" aria-labelledby="complete-title">
        <div className="completion-emblem" aria-hidden="true">
          <Sparkles className="h-6 w-6" />
        </div>
        <p className="modal-kicker">
          <Heart className="h-3 w-3 fill-current" aria-hidden="true" />
          Capítulo completado
        </p>
        <h2 id="complete-title" className="modal-title completion-title">
          {chapter.title}
        </h2>
        <p className="modal-subtitle">
          {chapter.label} · {chapter.subtitle}
        </p>
        <p className="completion-count">
          Recuerdos guardados: <strong>{memories.length}</strong> de {MEMORY_ORDER.length}
        </p>

        {next ? (
          <div className="completion-next">
            <p className="completion-next-kicker">A continuación</p>
            <p className="completion-next-label">{next.label}</p>
            <h3 className="completion-next-title">{next.title}</h3>
            <p className="completion-next-text">{next.description}</p>
          </div>
        ) : null}

        <div className="completion-actions">
          {chapter.next ? (
            <button type="button" className="pixel-btn pixel-btn-primary" onClick={goNext} autoFocus>
              Siguiente capítulo
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}
          <button type="button" className="pixel-btn" onClick={goHome}>
            <House className="h-4 w-4" aria-hidden="true" />
            Volver al inicio
          </button>
        </div>
      </div>
    </div>
  );
}
