import { create } from "zustand";
import { CHAPTERS, type ChapterId, type MemoryId } from "@/data/story";

export type OverlayId = "pause" | "album" | "chapterComplete" | "arcEnding" | null;

export type PromptState = {
  id: string;
  label: string;
};

export type ToastState = {
  memoryId: MemoryId;
  nonce: number;
};

export type TipState = {
  text: string;
  nonce: number;
};

type UIState = {
  hydrated: boolean;
  gameReady: boolean;
  gameError: string | null;
  dialogueId: string | null;
  dialogueOpenedAt: number;
  overlay: OverlayId;
  prompt: PromptState | null;
  hint: string | null;
  introChapter: ChapterId | null;
  introNonce: number;
  completedChapter: ChapterId | null;
  toast: ToastState | null;
  tip: TipState | null;
  openDialogue: (id: string) => void;
  closeDialogue: () => void;
  setOverlay: (overlay: OverlayId) => void;
  setPrompt: (prompt: PromptState | null) => void;
  setHint: (hint: string | null) => void;
  showIntro: (chapterId: ChapterId) => void;
  clearIntro: () => void;
  showChapterComplete: (chapterId: ChapterId) => void;
  showToast: (memoryId: MemoryId) => void;
  clearToast: (nonce: number) => void;
  showTip: (text: string) => void;
  clearTip: () => void;
  setGameReady: (ready: boolean) => void;
  setGameError: (message: string | null) => void;
  resetPlayUI: () => void;
};

let toastCounter = 0;
let tipCounter = 0;

export const useUIStore = create<UIState>()((set) => ({
  hydrated: false,
  gameReady: false,
  gameError: null,
  dialogueId: null,
  dialogueOpenedAt: 0,
  overlay: null,
  prompt: null,
  hint: null,
  introChapter: null,
  introNonce: 0,
  completedChapter: null,
  toast: null,
  tip: null,
  openDialogue: (id) =>
    set({
      dialogueId: id,
      dialogueOpenedAt: Date.now(),
    }),
  closeDialogue: () => set({ dialogueId: null, dialogueOpenedAt: 0 }),
  setOverlay: (overlay) => set({ overlay }),
  setPrompt: (prompt) => set({ prompt }),
  setHint: (hint) => set({ hint }),
  showIntro: (chapterId) =>
    set((state) => ({ introChapter: chapterId, introNonce: state.introNonce + 1 })),
  clearIntro: () => set({ introChapter: null }),
  showChapterComplete: (chapterId) =>
    set({
      completedChapter: chapterId,
      overlay: CHAPTERS[chapterId].next ? "chapterComplete" : "arcEnding",
      prompt: null,
    }),
  showToast: (memoryId) => {
    toastCounter += 1;
    set({ toast: { memoryId, nonce: toastCounter } });
  },
  clearToast: (nonce) =>
    set((state) => (state.toast?.nonce === nonce ? { toast: null } : state)),
  showTip: (text) => {
    tipCounter += 1;
    set({ tip: { text, nonce: tipCounter } });
  },
  clearTip: () => set({ tip: null }),
  setGameReady: (ready) => set({ gameReady: ready }),
  setGameError: (message) => set({ gameError: message, gameReady: false }),
  resetPlayUI: () =>
    set({
      dialogueId: null,
      dialogueOpenedAt: 0,
      overlay: null,
      prompt: null,
      hint: null,
      introChapter: null,
      completedChapter: null,
      toast: null,
    }),
}));
