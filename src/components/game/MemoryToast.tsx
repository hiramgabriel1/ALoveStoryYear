"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import { CHAPTERS, MEMORIES, type MemoryId } from "@/data/story";
import { useUIStore } from "@/store/uiStore";
import { MemoryIconGlyph } from "@/components/ui/MemoryIconGlyph";

export function MemoryToast() {
  const toast = useUIStore((state) => state.toast);
  if (!toast) return null;
  return <MemoryToastView key={toast.nonce} memoryId={toast.memoryId} nonce={toast.nonce} />;
}

function MemoryToastView({ memoryId, nonce }: { memoryId: MemoryId; nonce: number }) {
  const memory = MEMORIES[memoryId];

  useEffect(() => {
    const timer = window.setTimeout(() => {
      useUIStore.getState().clearToast(nonce);
    }, 4200);
    return () => window.clearTimeout(timer);
  }, [nonce]);

  return (
    <div className="memory-toast" role="status" aria-live="polite">
      <span className="memory-toast-icon">
        <MemoryIconGlyph icon={memory.icon} className="h-4 w-4" />
      </span>
      <div className="min-w-0">
        <p className="memory-toast-kicker">
          Recuerdo desbloqueado · {CHAPTERS[memory.chapterId].label}
        </p>
        <p className="memory-toast-title">{memory.title}</p>
      </div>
      <button
        type="button"
        className="memory-toast-close"
        aria-label="Cerrar aviso"
        onClick={() => useUIStore.getState().clearToast(nonce)}
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
