import type { Metadata } from "next";
import { GameShell } from "@/components/game/GameShell";

export const metadata: Metadata = {
  title: "Jugando",
};

export default function PlayPage() {
  return <GameShell />;
}
