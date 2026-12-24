"use client";

import { ArrowRight, Heart } from "lucide-react";
import { CHAPTERS } from "@/data/story";
import { audio } from "@/lib/audio";
import { useUIStore } from "@/store/uiStore";

export function ChapterIntro() {
  const introChapter = useUIStore((state) => state.introChapter);
  if (!introChapter) return null;
  const chapter = CHAPTERS[introChapter];

  const begin = () => {
    audio.unlock();
    audio.sfx("confirm");
    useUIStore.getState().clearIntro();
  };

  return (
    <div className="chapter-intro" role="dialog" aria-modal="true" aria-labelledby="chapter-intro-title">
      <div className="chapter-intro-content">
        <p className="chapter-intro-label">
          <Heart className="h-3 w-3 fill-current" aria-hidden="true" />
          {chapter.label}
        </p>
        <h2 id="chapter-intro-title" className="chapter-intro-title">
          {chapter.title}
        </h2>
        <p className="chapter-intro-subtitle">{chapter.subtitle}</p>
        <p className="chapter-intro-description">{chapter.description}</p>
        <button type="button" className="pixel-btn pixel-btn-primary chapter-intro-btn" onClick={begin} autoFocus>
          Comenzar
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
