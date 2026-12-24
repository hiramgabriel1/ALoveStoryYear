import type { ChapterId } from "@/data/story";
import { WORLD_COLS, WORLD_ROWS } from "./constants";
import type { CharacterDir, PropType } from "./textures";

export type MarkerKind = "heart" | "star" | "talk" | "door" | "note" | "eye" | "phone" | "camera" | "none";

export type PropDef = { type: PropType; tx: number; ty: number };

export type NpcKind = "nairin" | "friend" | "manager" | "coworker";

export type NpcDef = {
  id: string;
  kind: NpcKind;
  tx: number;
  ty: number;
  name?: string;
  facing?: CharacterDir;
  hidden?: boolean;
};

export type InteractableDef = {
  id: string;
  tx: number;
  ty: number;
  label: string;
  marker?: MarkerKind;
  active?: boolean;
  radius?: number;
};

export type TriggerDef = {
  id: string;
  tx: number;
  ty: number;
  radius: number;
  once?: boolean;
};

export type MapLabel = {
  text: string;
  tx: number;
  ty: number;
  size?: number;
  color?: string;
};

export type TileDef = { texture: string; blocking?: boolean };

export type ChapterMap = {
  tiles: string[];
  legend: Record<string, TileDef>;
  spawn: { tx: number; ty: number; dir?: CharacterDir };
  props: PropDef[];
  npcs: NpcDef[];
  interactables: InteractableDef[];
  triggers?: TriggerDef[];
  intro?: string;
  hint: string;
  labels?: MapLabel[];
  sign?: { text: string; tx: number; ty: number; size?: number; color?: string };
};

function boxedMap(floor: string, bottom: string, columns = WORLD_COLS, rows = WORLD_ROWS): string[] {
  const result: string[] = ["#".repeat(columns)];
  for (let y = 1; y < rows - 1; y += 1) {
    result.push("#" + floor.repeat(columns - 2) + "#");
  }
  result.push(bottom);
  return result;
}

const all = (char: string, count = WORLD_COLS) => char.repeat(count);

const prologueTiles = boxedMap(".", "#".repeat(15) + "D" + "#".repeat(14));

const ch1Tiles = [
  ...Array.from({ length: 3 }, () => all("#")),
  ...Array.from({ length: 4 }, () => all("=")),
  all(";"),
  ...Array.from({ length: 8 }, () => all(":")),
];

const ch2Tiles = boxedMap(".", "#".repeat(5) + "D" + "#".repeat(24));

const ch3Rows: string[] = [all("#")];
for (let y = 1; y < WORLD_ROWS - 1; y += 1) {
  ch3Rows.push("#" + "-".repeat(14) + "+".repeat(14) + "#");
}
ch3Rows.push("#".repeat(27) + "D" + "##");
const ch3Tiles = ch3Rows;

const ch4Tiles = [
  ...Array.from({ length: 3 }, () => all("#")),
  ...Array.from({ length: 4 }, () => all("=")),
  all(";"),
  ...Array.from({ length: 8 }, () => all(":")),
];

const ch5Tiles = boxedMap(".", "#".repeat(15) + "D" + "#".repeat(14));

export const CHAPTER_MAPS: Record<ChapterId, ChapterMap> = {
  prologue: {
    tiles: prologueTiles,
    legend: {
      "#": { texture: "tile-home-wall", blocking: true },
      ".": { texture: "tile-home-floor" },
      D: { texture: "tile-door" },
    },
    spawn: { tx: 15, ty: 13, dir: "up" },
    props: [
      { type: "window", tx: 4, ty: 0 },
      { type: "window", tx: 22, ty: 0 },
      { type: "desk", tx: 7, ty: 3 },
      { type: "bed", tx: 20, ty: 3 },
      { type: "suitcase", tx: 10, ty: 10 },
      { type: "plant", tx: 2, ty: 2 },
    ],
    npcs: [],
    interactables: [
      { id: "prologue-desk", tx: 8, ty: 3, label: "Revisar el escritorio", marker: "note" },
      { id: "prologue-bed", tx: 21, ty: 4, label: "Mirar la cama", marker: "none" },
      { id: "prologue-suitcase", tx: 10, ty: 10, label: "Abrir la maleta", marker: "heart" },
      { id: "prologue-window", tx: 4, ty: 0, label: "Mirar por la ventana", marker: "none" },
      { id: "prologue-exit", tx: 15, ty: 15, label: "Salir a buscar empleo", marker: "door", radius: 74 },
    ],
    intro: "prologue-intro",
    hint: "Explora tu cuarto. Cuando estés listo, sal por la puerta.",
  },

  ch1: {
    tiles: ch1Tiles,
    legend: {
      "#": { texture: "tile-store-wall", blocking: true },
      "=": { texture: "tile-sidewalk" },
      ";": { texture: "tile-curb" },
      ":": { texture: "tile-road" },
    },
    spawn: { tx: 15, ty: 13, dir: "up" },
    props: [
      { type: "sign-panel", tx: 11, ty: 0 },
      { type: "store-window", tx: 4, ty: 1 },
      { type: "store-window", tx: 23, ty: 1 },
      { type: "door-store", tx: 14, ty: 1 },
      { type: "car", tx: 4, ty: 10 },
      { type: "car", tx: 23, ty: 11 },
      { type: "bin", tx: 26, ty: 4 },
    ],
    npcs: [
      { id: "manager", kind: "manager", tx: 19, ty: 3, name: "Encargado", facing: "down" },
      { id: "nairin", kind: "nairin", tx: 16, ty: 4, name: "Nairin", facing: "left", hidden: true },
      { id: "coworker", kind: "coworker", tx: 17, ty: 4, name: "Compañero", facing: "left", hidden: true },
    ],
    interactables: [
      {
        id: "ch1-ask",
        tx: 19,
        ty: 3,
        label: "Preguntar por el empleo",
        marker: "talk",
        active: false,
      },
    ],
    triggers: [{ id: "ch1-gut", tx: 15, ty: 3, radius: 78, once: true }],
    intro: "ch1-intro",
    hint: "Sigue la corazonada: acércate a la entrada del Office Depot.",
    labels: [{ text: "OFFICE DEPOT", tx: 14.5, ty: 0, size: 15, color: "#ffe9c7" }],
  },

  ch2: {
    tiles: ch2Tiles,
    legend: {
      "#": { texture: "tile-store-wall", blocking: true },
      ".": { texture: "tile-store-floor" },
      D: { texture: "tile-door" },
    },
    spawn: { tx: 3, ty: 13, dir: "up" },
    props: [
      { type: "shelf", tx: 3, ty: 3 },
      { type: "shelf", tx: 3, ty: 8 },
      { type: "shelf", tx: 7, ty: 5 },
      { type: "shelf", tx: 7, ty: 10 },
      { type: "shelf", tx: 11, ty: 3 },
      { type: "shelf", tx: 11, ty: 8 },
      { type: "shelf", tx: 15, ty: 5 },
      { type: "shelf", tx: 15, ty: 10 },
      { type: "photo-wall", tx: 8, ty: 0 },
      { type: "counter", tx: 21, ty: 4 },
      { type: "bin", tx: 25, ty: 6 },
      { type: "box", tx: 2, ty: 2 },
      { type: "box", tx: 27, ty: 13 },
      { type: "plant", tx: 1, ty: 1 },
      { type: "plant", tx: 28, ty: 2 },
      { type: "papers", tx: 6, ty: 11 },
    ],
    npcs: [{ id: "nairin", kind: "nairin", tx: 23, ty: 5, name: "Nairin", facing: "down" }],
    interactables: [
      { id: "ch2-photo", tx: 8, ty: 0, label: "Mirar la pared de fotos", marker: "camera" },
      { id: "ch2-papers", tx: 6, ty: 11, label: "Recoger unos papeles", marker: "note" },
      { id: "ch2-nairin", tx: 23, ty: 5, label: "Hablar con Nairin", marker: "talk" },
      { id: "ch2-gaze", tx: 18, ty: 6, label: "Mirar de reojo hacia servicentro", marker: "eye" },
      { id: "ch2-exit", tx: 5, ty: 15, label: "Ir a los lockers", marker: "door", radius: 74 },
    ],
    intro: "ch2-intro",
    hint: "Recoge los papeles del piso y luego habla con Nairin en servicentro.",
    labels: [
      { text: "PISO", tx: 4, ty: 0, size: 10, color: "#5c6f6c" },
      { text: "SERVICENTRO", tx: 24.5, ty: 0, size: 9, color: "#5c6f6c" },
    ],
  },

  ch3: {
    tiles: ch3Tiles,
    legend: {
      "#": { texture: "tile-backroom-wall", blocking: true },
      "-": { texture: "tile-backroom-floor" },
      "+": { texture: "tile-comedor-floor" },
      D: { texture: "tile-door" },
    },
    spawn: { tx: 14, ty: 8, dir: "left" },
    props: [
      { type: "locker", tx: 8, ty: 1 },
      { type: "locker", tx: 9, ty: 1 },
      { type: "locker", tx: 10, ty: 1 },
      { type: "locker", tx: 11, ty: 1 },
      { type: "locker", tx: 12, ty: 1 },
      { type: "table", tx: 18, ty: 4 },
      { type: "table", tx: 23, ty: 4 },
      { type: "table", tx: 18, ty: 9 },
      { type: "table", tx: 24, ty: 9 },
      { type: "plant", tx: 1, ty: 1 },
      { type: "plant", tx: 28, ty: 2 },
      { type: "box", tx: 2, ty: 12 },
      { type: "bin", tx: 2, ty: 8 },
    ],
    npcs: [
      { id: "nairin", kind: "nairin", tx: 9, ty: 3, name: "Nairin", facing: "down" },
      { id: "friend", kind: "friend", tx: 20, ty: 6, name: "Compañero", facing: "right" },
    ],
    interactables: [
      {
        id: "ch3-friend",
        tx: 20,
        ty: 6,
        label: "Hablar con tu compañero",
        marker: "talk",
        active: false,
      },
    ],
    triggers: [{ id: "ch3-locker", tx: 10, ty: 3, radius: 76, once: true }],
    hint: "Ve a tu locker al terminar el turno.",
    labels: [
      { text: "LOCKERS", tx: 10, ty: 0, size: 10, color: "#d9d4ef" },
      { text: "COMEDOR", tx: 22, ty: 0, size: 10, color: "#d9d4ef" },
    ],
  },

  ch4: {
    tiles: ch4Tiles,
    legend: {
      "#": { texture: "tile-night-wall", blocking: true },
      "=": { texture: "tile-night-sidewalk" },
      ";": { texture: "tile-curb" },
      ":": { texture: "tile-road" },
    },
    spawn: { tx: 8, ty: 11, dir: "up" },
    props: [
      { type: "sign-panel", tx: 11, ty: 0 },
      { type: "store-window", tx: 4, ty: 1 },
      { type: "store-window", tx: 23, ty: 1 },
      { type: "door-store", tx: 14, ty: 1 },
      { type: "poster", tx: 8, ty: 1 },
      { type: "poster", tx: 22, ty: 1 },
      { type: "counter", tx: 19, ty: 4 },
      { type: "car", tx: 4, ty: 10 },
      { type: "car", tx: 24, ty: 9 },
    ],
    npcs: [
      { id: "friend", kind: "friend", tx: 6, ty: 10, name: "Compañero", facing: "down" },
      { id: "coworker", kind: "coworker", tx: 25, ty: 5, name: "Compañera", facing: "left" },
      { id: "nairin", kind: "nairin", tx: 24, ty: 5, name: "Nairin", facing: "left" },
    ],
    interactables: [
      {
        id: "ch4-radio",
        tx: 4,
        ty: 10,
        label: "Poner las canciones de Nairin",
        marker: "note",
        active: true,
        radius: 88,
      },
      {
        id: "ch4-friend",
        tx: 6,
        ty: 10,
        label: "Esperar a que se cambien de ropa",
        marker: "talk",
        active: false,
      },
      {
        id: "ch4-tickets",
        tx: 20,
        ty: 4,
        label: "Comprar entradas y combos",
        marker: "talk",
        active: false,
      },
      {
        id: "ch4-movie",
        tx: 15,
        ty: 3,
        label: "Entrar a la función",
        marker: "door",
        active: false,
      },
      {
        id: "ch4-photo",
        tx: 12,
        ty: 3,
        label: "Tomar una foto",
        marker: "camera",
        active: false,
      },
      {
        id: "ch4-return",
        tx: 4,
        ty: 10,
        label: "Volver a casa en coche",
        marker: "door",
        active: false,
        radius: 88,
      },
      {
        id: "ch4-reels",
        tx: 4,
        ty: 10,
        label: "Mándale reels a Nairin",
        marker: "phone",
        active: false,
        radius: 88,
      },
    ],
    intro: "ch4-intro",
    hint: "Pon las canciones de Nairin en el coche.",
    labels: [
      { text: "CINE", tx: 14.5, ty: 0, size: 16, color: "#ffe9c7" },
      { text: "TAQUILLA", tx: 20, ty: 0, size: 8, color: "#ffd166" },
    ],
  },

  ch5: {
    tiles: ch5Tiles,
    legend: {
      "#": { texture: "tile-cafe-wall", blocking: true },
      ".": { texture: "tile-cafe-floor" },
      D: { texture: "tile-door" },
    },
    spawn: { tx: 15, ty: 12, dir: "up" },
    props: [
      { type: "table", tx: 18, ty: 5 },
      { type: "table", tx: 7, ty: 5 },
      { type: "counter", tx: 3, ty: 3 },
      { type: "window", tx: 9, ty: 0 },
      { type: "window", tx: 20, ty: 0 },
      { type: "plant", tx: 1, ty: 1 },
      { type: "plant", tx: 28, ty: 2 },
      { type: "box", tx: 3, ty: 12 },
      { type: "bin", tx: 26, ty: 12 },
    ],
    npcs: [{ id: "nairin", kind: "nairin", tx: 22, ty: 6, name: "Nairin", facing: "left" }],
    interactables: [
      { id: "ch5-vent", tx: 22, ty: 6, label: "Escuchar a Nairin", marker: "heart", active: true },
      {
        id: "ch5-confess",
        tx: 19,
        ty: 6,
        label: "Escribirle un mensaje a Nairin",
        marker: "phone",
        active: false,
      },
      {
        id: "ch5-invite",
        tx: 22,
        ty: 6,
        label: "Invitar a Nairin a salir",
        marker: "heart",
        active: false,
      },
    ],
    intro: "ch5-intro",
    hint: "Acércate a Nairin y escúchala.",
    labels: [{ text: "CAFÉ", tx: 15, ty: 0, size: 13, color: "#5a3a4a" }],
  },
};
