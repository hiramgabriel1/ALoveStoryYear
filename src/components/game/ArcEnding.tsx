"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BookHeart, Heart, House } from "lucide-react";
import { MEMORY_ORDER } from "@/data/story";
import { AlbumModal } from "@/components/ui/AlbumModal";
import { CounterCard, RELATIONSHIP_DATE } from "@/components/title/CounterCard";
import { audio } from "@/lib/audio";
import { useGameStore } from "@/store/gameStore";
import { useUIStore } from "@/store/uiStore";

export function ArcEnding() {
  const router = useRouter();
  const memories = useGameStore((state) => state.memories);
  const [albumOpen, setAlbumOpen] = useState(false);

  const goHome = () => {
    audio.sfx("open");
    useUIStore.getState().resetPlayUI();
    router.push("/");
  };

  return (
    <>
      <div className="modal-backdrop">
        <div className="modal-card arc-card" role="dialog" aria-modal="true" aria-labelledby="arc-title">
          <div className="arc-heart" aria-hidden="true">
            <Heart className="h-8 w-8 fill-current" />
          </div>
          <p className="modal-kicker">Fin del primer arco</p>
          <h2 id="arc-title" className="modal-title arc-title">
            Continuará...
          </h2>
          <p className="arc-text">
            Esta fue solo la primera parte de nuestra historia. Todavía quedan muchísimos recuerdos
            por vivir y por convertir en capítulos.
          </p>
          <p className="arc-text arc-text-soft">
            Gracias por jugar algo hecho con todo el cariño para ti, Nairin.
          </p>
          <p className="arc-text" style={{ marginTop: "12px", fontSize: "0.92rem" }}>
            Hoy cumplimos tres meses. Estamos a punto de cerrar el 2026. Y este... este va a ser el
            año más importante de nuestras vidas.
          </p>
          <p className="arc-text arc-text-soft" style={{ fontSize: "0.95rem", fontWeight: 600 }}>
            Te amo amor. Eres el amor de mi vida y mi existencia. Mi motor para seguir
            esforzándome.
          </p>

          <div className="arc-meta">
            <CounterCard label="Somos novios" from={RELATIONSHIP_DATE} accent="gold" compact />
            <div className="arc-memories">
              <p className="arc-memories-count">
                {memories.length} / {MEMORY_ORDER.length}
              </p>
              <p className="arc-memories-label">recuerdos guardados</p>
            </div>
          </div>

          <div className="completion-actions">
            <button type="button" className="pixel-btn pixel-btn-primary" onClick={goHome} autoFocus>
              <House className="h-4 w-4" aria-hidden="true" />
              Volver al inicio
            </button>
            <button type="button" className="pixel-btn" onClick={() => setAlbumOpen(true)}>
              <BookHeart className="h-4 w-4" aria-hidden="true" />
              Ver álbum de recuerdos
            </button>
          </div>
        </div>
      </div>
      {albumOpen ? <AlbumModal onClose={() => setAlbumOpen(false)} /> : null}
    </>
  );
}
