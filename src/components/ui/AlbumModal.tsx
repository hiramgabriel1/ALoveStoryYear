"use client";

import { useEffect } from "react";
import { BookHeart, Lock, X } from "lucide-react";
import { CHAPTERS, MEMORIES, MEMORY_ORDER } from "@/data/story";
import { useGameStore } from "@/store/gameStore";
import { MemoryIconGlyph } from "./MemoryIconGlyph";

export function AlbumModal({ onClose }: { onClose: () => void }) {
  const memories = useGameStore((state) => state.memories);
  const unlocked = new Set<string>(memories);
  const collected = MEMORY_ORDER.filter((id) => unlocked.has(id)).length;
  const total = MEMORY_ORDER.length;
  const progress = total === 0 ? 0 : Math.round((collected / total) * 100);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="album-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="album-title"
      >
        <div className="album-head">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <span className="album-badge">
                <BookHeart className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 id="album-title" className="font-pixel text-[13px] leading-relaxed text-cream sm:text-sm">
                  Álbum de recuerdos
                </h2>
                <p className="text-sm text-mauve">
                  {collected} de {total} recuerdos guardados
                </p>
              </div>
            </div>
            <div className="album-progress" aria-hidden="true">
              <div className="album-progress-fill" style={{ width: `${progress}%` }} />
            </div>
          </div>
          <button type="button" className="icon-btn shrink-0" onClick={onClose} aria-label="Cerrar álbum">
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="album-body">
          <div className="memory-grid">
            {MEMORY_ORDER.map((id) => {
              const memory = MEMORIES[id];
              const isUnlocked = unlocked.has(id);
              const chapter = CHAPTERS[memory.chapterId];
              if (!isUnlocked) {
                return (
                  <article className="memory-item memory-item-locked" key={id}>
                    <div className="memory-icon memory-icon-locked">
                      <Lock className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="memory-chapter">
                        {chapter.label} · {chapter.title}
                      </p>
                      <h3 className="memory-title">Recuerdo por descubrir</h3>
                      <p className="memory-text">Sigue jugando para guardarlo en el álbum.</p>
                    </div>
                  </article>
                );
              }
              return (
                <article className="memory-item memory-item-unlocked" key={id}>
                  <div className="memory-icon">
                    <MemoryIconGlyph icon={memory.icon} className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="memory-chapter">
                      {chapter.label} · {chapter.title}
                    </p>
                    <h3 className="memory-title">{memory.title}</h3>
                    <p className="memory-text">{memory.text}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
