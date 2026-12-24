"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronRight } from "lucide-react";
import { DIALOGUES, SPEAKERS, type Dialogue } from "@/data/story";
import { bridge } from "@/game/bridge";
import { audio } from "@/lib/audio";
import { useUIStore } from "@/store/uiStore";

const TYPE_SPEED_MS = 16;

export function DialogueBox() {
  const dialogueId = useUIStore((state) => state.dialogueId);
  const openedAt = useUIStore((state) => state.dialogueOpenedAt);

  if (!dialogueId) return null;
  const dialogue = DIALOGUES[dialogueId];
  if (!dialogue) return null;

  return <DialogueView key={`${dialogueId}:${openedAt}`} dialogueId={dialogueId} dialogue={dialogue} />;
}

function DialogueView({ dialogueId, dialogue }: { dialogueId: string; dialogue: Dialogue }) {
  const [nodeId, setNodeId] = useState(dialogue.start);
  const [typing, setTyping] = useState({ nodeId: dialogue.start, count: 0 });
  const timerRef = useRef<number | null>(null);
  const node = dialogue.nodes[nodeId];
  const fullText = node?.text ?? "";
  const displayed = typing.nodeId === nodeId ? Math.min(typing.count, fullText.length) : 0;
  const done = displayed >= fullText.length;

  const stopTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    let count = 0;
    stopTimer();
    if (!fullText) return;
    timerRef.current = window.setInterval(() => {
      count += 1;
      setTyping({ nodeId, count });
      if (count >= fullText.length) stopTimer();
    }, TYPE_SPEED_MS);
    return stopTimer;
  }, [fullText, nodeId, stopTimer]);

  const skip = useCallback(() => {
    stopTimer();
    setTyping({ nodeId, count: fullText.length });
  }, [fullText.length, nodeId, stopTimer]);

  const finish = useCallback(() => {
    stopTimer();
    audio.sfx("confirm");
    useUIStore.getState().closeDialogue();
    bridge.emit("dialogue:finished", dialogueId);
  }, [dialogueId, stopTimer]);

  const goTo = useCallback(
    (nextId: string) => {
      if (!dialogue.nodes[nextId]) return;
      audio.sfx("blip");
      setNodeId(nextId);
    },
    [dialogue.nodes],
  );

  const advance = useCallback(() => {
    if (!node) {
      finish();
      return;
    }
    if (!done) {
      skip();
      return;
    }
    if (node.choices && node.choices.length > 0) return;
    if (node.next) {
      goTo(node.next);
      return;
    }
    finish();
  }, [done, finish, goTo, node, skip]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== " " && event.key !== "Enter") return;
      const target = event.target as HTMLElement | null;
      if (target && target.tagName === "BUTTON") return;
      if (node?.choices && node.choices.length > 0 && done) return;
      event.preventDefault();
      advance();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [advance, done, node]);

  if (!node) {
    return (
      <div className="dialogue-layer">
        <div className="dialogue-box">
          <p className="dialogue-text">La conversación se perdió entre recuerdos.</p>
          <button type="button" className="choice-btn mt-3" onClick={finish}>
            <ChevronRight className="h-4 w-4 text-rose" aria-hidden="true" />
            <span>Continuar</span>
          </button>
        </div>
      </div>
    );
  }

  const speaker = SPEAKERS[node.speaker];
  const hasChoices = Boolean(node.choices && node.choices.length > 0);

  return (
    <div className="dialogue-layer">
      <div
        className="dialogue-box"
        role="dialog"
        aria-label={`Diálogo con ${speaker.name}`}
        onClick={advance}
      >
        <div className="dialogue-header">
          <span className="dialogue-name" style={{ color: speaker.color }}>
            {speaker.name}
          </span>
          <span className="dialogue-role" style={{ backgroundColor: speaker.tint }}>
            {speaker.role}
          </span>
        </div>

        <p className="dialogue-text">
          {fullText.slice(0, displayed)}
          {!done ? <span className="dialogue-caret" aria-hidden="true" /> : null}
        </p>

        {done && hasChoices ? (
          <div className="dialogue-choices" role="group" aria-label="Elige una respuesta">
            {node.choices?.map((choice) => (
              <button
                key={choice.next + choice.label}
                type="button"
                className="choice-btn"
                onClick={(event) => {
                  event.stopPropagation();
                  goTo(choice.next);
                }}
              >
                <ChevronRight className="h-4 w-4 shrink-0 text-rose" aria-hidden="true" />
                <span>{choice.label}</span>
              </button>
            ))}
          </div>
        ) : (
          <div className="dialogue-footer" aria-hidden="true">
            <span>{done ? "Continuar" : "Saltar texto"}</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </div>
        )}
      </div>
    </div>
  );
}
