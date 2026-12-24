"use client";

import { useEffect } from "react";
import { Lightbulb, X } from "lucide-react";
import { useUIStore } from "@/store/uiStore";

export function TipCard() {
  const tip = useUIStore((state) => state.tip);

  useEffect(() => {
    if (!tip) return;
    const timer = window.setTimeout(() => {
      useUIStore.getState().clearTip();
    }, 8000);
    return () => window.clearTimeout(timer);
  }, [tip?.nonce]);

  if (!tip) return null;

  return (
    <div className="tip-card" role="status" aria-live="polite">
      <div className="tip-icon">
        <Lightbulb className="h-4 w-4" aria-hidden="true" />
      </div>
      <div className="tip-content">
        <span className="tip-label">Consejo:</span>
        <p className="tip-text">{tip.text}</p>
      </div>
      <button
        type="button"
        className="tip-close"
        aria-label="Cerrar consejo"
        onClick={() => useUIStore.getState().clearTip()}
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
