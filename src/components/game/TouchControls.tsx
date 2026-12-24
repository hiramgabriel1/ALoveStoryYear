"use client";

import { useEffect } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, MessageCircleHeart } from "lucide-react";
import { bridge } from "@/game/bridge";
import { resetTouch, setTouchDir, type TouchDir } from "@/game/touchInput";
import { useUIStore } from "@/store/uiStore";

export function TouchControls() {
  const prompt = useUIStore((state) => state.prompt);

  useEffect(() => {
    const clear = () => resetTouch();
    window.addEventListener("blur", clear);
    return () => {
      window.removeEventListener("blur", clear);
      resetTouch();
    };
  }, []);

  return (
    <div className="touch-controls" aria-label="Controles táctiles">
      <div className="dpad" role="group" aria-label="Movimiento">
        <span />
        <DpadButton dir="up" label="Mover arriba">
          <ChevronUp className="h-5 w-5" aria-hidden="true" />
        </DpadButton>
        <span />
        <DpadButton dir="left" label="Mover a la izquierda">
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </DpadButton>
        <span className="dpad-center" aria-hidden="true" />
        <DpadButton dir="right" label="Mover a la derecha">
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </DpadButton>
        <span />
        <DpadButton dir="down" label="Mover abajo">
          <ChevronDown className="h-5 w-5" aria-hidden="true" />
        </DpadButton>
        <span />
      </div>

      <div className="touch-action-wrap">
        {prompt ? <span className="touch-prompt-label">{prompt.label}</span> : <span className="touch-prompt-idle">Acércate a algo interesante</span>}
        <button
          type="button"
          className="touch-action-btn"
          aria-label="Interactuar"
          onPointerDown={(event) => {
            event.preventDefault();
            bridge.emit("interact:press");
          }}
          onContextMenu={(event) => event.preventDefault()}
        >
          <MessageCircleHeart className="h-6 w-6" aria-hidden="true" />
          <span>Hablar</span>
        </button>
      </div>
    </div>
  );
}

function DpadButton({ dir, label, children }: { dir: TouchDir; label: string; children: React.ReactNode }) {
  const release = () => setTouchDir(dir, false);

  return (
    <button
      type="button"
      className="dpad-btn"
      aria-label={label}
      onPointerDown={(event) => {
        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        setTouchDir(dir, true);
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
      onContextMenu={(event) => event.preventDefault()}
    >
      {children}
    </button>
  );
}
