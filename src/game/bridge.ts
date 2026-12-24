import type { ChapterId } from "@/data/story";

type BridgeEvents = {
  "chapter:change": ChapterId;
  "restart:chapter": undefined;
  "interact:press": undefined;
  "dialogue:finished": string;
};

type Listener<T> = (payload: T) => void;

const listeners = new Map<keyof BridgeEvents, Set<Listener<never>>>();

export const bridge = {
  on<K extends keyof BridgeEvents>(event: K, handler: Listener<BridgeEvents[K]>): () => void {
    let set = listeners.get(event);
    if (!set) {
      set = new Set();
      listeners.set(event, set);
    }
    set.add(handler as Listener<never>);
    return () => {
      set?.delete(handler as Listener<never>);
    };
  },
  emit<K extends keyof BridgeEvents>(
    event: K,
    ...args: BridgeEvents[K] extends undefined ? [] : [BridgeEvents[K]]
  ): void {
    const set = listeners.get(event);
    if (!set) return;
    const payload = args[0] as BridgeEvents[K];
    for (const handler of set) {
      (handler as Listener<BridgeEvents[K]>)(payload);
    }
  },
};
