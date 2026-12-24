import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  CHAPTER_ORDER,
  CHAPTERS,
  MEMORIES,
  getNextChapter,
  type ChapterId,
  type MemoryId,
} from "@/data/story";
import { safeStorage } from "@/lib/browserStorage";

type GameState = {
  started: boolean;
  currentChapter: ChapterId;
  unlockedChapters: ChapterId[];
  completedChapters: ChapterId[];
  memories: MemoryId[];
  startChapter: (id: ChapterId) => void;
  unlockMemory: (id: MemoryId) => boolean;
  completeChapter: (id: ChapterId) => void;
  resetProgress: () => void;
};

const INITIAL = {
  started: false,
  currentChapter: "prologue" as ChapterId,
  unlockedChapters: ["prologue"] as ChapterId[],
  completedChapters: [] as ChapterId[],
  memories: [] as MemoryId[],
};

function isChapterId(value: unknown): value is ChapterId {
  return typeof value === "string" && CHAPTER_ORDER.includes(value as ChapterId);
}

function isMemoryId(value: unknown): value is MemoryId {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(MEMORIES, value);
}

export const useGameStore = create<GameState>()(
  persist(
    (set) => ({
      ...INITIAL,
      startChapter: (id) =>
        set((state) => {
          if (!state.unlockedChapters.includes(id)) return state;
          return { currentChapter: id, started: true };
        }),
      unlockMemory: (id) => {
        let added = false;
        set((state) => {
          if (state.memories.includes(id)) return state;
          added = true;
          return { memories: [...state.memories, id] };
        });
        return added;
      },
      completeChapter: (id) =>
        set((state) => {
          const completed = state.completedChapters.includes(id)
            ? state.completedChapters
            : [...state.completedChapters, id];
          const next = getNextChapter(id);
          const unlocked =
            next && !state.unlockedChapters.includes(next)
              ? [...state.unlockedChapters, next]
              : state.unlockedChapters;
          return { completedChapters: completed, unlockedChapters: unlocked, started: true };
        }),
      resetProgress: () => set({ ...INITIAL }),
    }),
    {
      name: "nh-progress-v1",
      version: 1,
      storage: createJSONStorage(() => safeStorage),
      skipHydration: true,
      partialize: (state) => ({
        started: state.started,
        currentChapter: state.currentChapter,
        unlockedChapters: state.unlockedChapters,
        completedChapters: state.completedChapters,
        memories: state.memories,
      }),
      merge: (persisted, current) => {
        const raw = (persisted ?? {}) as Partial<GameState>;
        const completed = Array.isArray(raw.completedChapters)
          ? raw.completedChapters.filter(isChapterId)
          : [];
        const unlockedSet = new Set<ChapterId>(
          Array.isArray(raw.unlockedChapters) ? raw.unlockedChapters.filter(isChapterId) : [],
        );
        unlockedSet.add("prologue");
        for (const id of completed) {
          const next = getNextChapter(id);
          if (next) unlockedSet.add(next);
        }
        const unlocked = CHAPTER_ORDER.filter((id) => unlockedSet.has(id));
        const currentChapter =
          isChapterId(raw.currentChapter) && unlockedSet.has(raw.currentChapter)
            ? raw.currentChapter
            : "prologue";
        const memories = Array.isArray(raw.memories)
          ? Array.from(new Set(raw.memories.filter(isMemoryId)))
          : [];
        return {
          ...current,
          started: Boolean(raw.started),
          currentChapter,
          unlockedChapters: unlocked,
          completedChapters: CHAPTER_ORDER.filter((id) => completed.includes(id)),
          memories,
        };
      },
    },
  ),
);

export function canStartChapter(state: Pick<GameState, "unlockedChapters">, id: ChapterId) {
  return state.unlockedChapters.includes(id) && Boolean(CHAPTERS[id]);
}
