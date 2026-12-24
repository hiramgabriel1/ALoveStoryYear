"use client";

import { useUIStore } from "@/store/uiStore";

export function PromptChip() {
  const prompt = useUIStore((state) => state.prompt);
  if (!prompt) return null;

  return (
    <div className="prompt-chip" role="status">
      <kbd className="prompt-key">E</kbd>
      <span>{prompt.label}</span>
    </div>
  );
}
