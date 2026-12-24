"use client";

import { useSyncExternalStore } from "react";
import { Heart } from "lucide-react";

export const DATING_DATE = new Date("2026-08-24T00:00:00");
export const RELATIONSHIP_DATE = new Date("2026-09-21T00:00:00");

type CounterValues = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

function subscribe(callback: () => void) {
  const id = window.setInterval(callback, 1000);
  return () => window.clearInterval(id);
}

function getSnapshot() {
  return Math.floor(Date.now() / 1000);
}

function getServerSnapshot() {
  return 0;
}

function difference(from: Date, nowMs: number): CounterValues {
  const elapsed = Math.max(0, nowMs - from.getTime());
  const totalSeconds = Math.floor(elapsed / 1000);
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

export function CounterCard({
  label,
  from,
  accent = "rose",
  compact = false,
}: {
  label: string;
  from: Date;
  accent?: "rose" | "gold";
  compact?: boolean;
}) {
  const nowSeconds = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const values = nowSeconds === 0 ? null : difference(from, nowSeconds * 1000);
  const units = [
    { key: "d", name: "días", value: values?.days },
    { key: "h", name: "horas", value: values?.hours },
    { key: "m", name: "min", value: values?.minutes },
    { key: "s", name: "seg", value: values?.seconds },
  ];

  return (
    <div
      className={`counter-card ${accent === "gold" ? "counter-card-gold" : "counter-card-rose"} ${
        compact ? "counter-card-compact" : ""
      }`}
    >
      <div className="counter-card-head">
        <Heart className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
        <span>{label}</span>
      </div>
      <div className="counter-grid">
        {units.map((unit) => (
          <div className="counter-unit" key={unit.key}>
            <span>{unit.value === undefined ? "--" : String(unit.value).padStart(2, "0")}</span>
            <small>{unit.name}</small>
          </div>
        ))}
      </div>
    </div>
  );
}
