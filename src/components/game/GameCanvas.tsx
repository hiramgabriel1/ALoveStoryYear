"use client";

import { useEffect, useRef } from "react";
import type Phaser from "phaser";
import { bridge } from "@/game/bridge";
import { useGameStore } from "@/store/gameStore";
import { useUIStore } from "@/store/uiStore";

export function GameCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let game: Phaser.Game | null = null;
    let cancelled = false;
    let unsubscribe: (() => void) | null = null;

    const mount = async () => {
      try {
        await document.fonts.ready;
        if (cancelled || !containerRef.current) return;

        const { createGame } = await import("@/game/createGame");
        if (cancelled || !containerRef.current) return;

        game = createGame(containerRef.current);
        unsubscribe = useGameStore.subscribe((state, previous) => {
          if (state.currentChapter !== previous.currentChapter) {
            bridge.emit("chapter:change", state.currentChapter);
          }
        });
      } catch (error) {
        if (cancelled) return;
        console.error(error);
        useUIStore
          .getState()
          .setGameError(
            "No pudimos cargar el mundo del juego. Recarga la página para intentarlo de nuevo.",
          );
      }
    };

    void mount();

    return () => {
      cancelled = true;
      unsubscribe?.();
      unsubscribe = null;
      if (game) {
        game.destroy(true);
        game = null;
      }
    };
  }, []);

  return <div ref={containerRef} className="game-canvas" aria-label="Mundo de Nuestra Historia" />;
}
