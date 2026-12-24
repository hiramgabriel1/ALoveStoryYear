import type Phaser from "phaser";

type DrawFn = (ctx: CanvasRenderingContext2D, w: number, h: number) => void;

const OUT = "#2b2238";

function r(ctx: CanvasRenderingContext2D, color: string, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function makeTexture(
  scene: Phaser.Scene,
  key: string,
  width: number,
  height: number,
  draw: DrawFn,
) {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, width, height);
  if (!tex) return;
  const ctx = tex.context;
  ctx.imageSmoothingEnabled = false;
  draw(ctx, width, height);
  tex.refresh();
}

function tile(scene: Phaser.Scene, key: string, draw: DrawFn) {
  makeTexture(scene, key, 16, 16, draw);
}

function prop(scene: Phaser.Scene, key: string, w: number, h: number, draw: DrawFn) {
  makeTexture(scene, `prop-${key}`, w * 16, h * 16, draw);
}

export const PROP_SPECS = {
  bed: { w: 2, h: 2, blocking: true },
  desk: { w: 2, h: 1, blocking: true },
  suitcase: { w: 1, h: 1, blocking: true },
  window: { w: 2, h: 1, blocking: false },
  plant: { w: 1, h: 1, blocking: true },
  "photo-wall": { w: 2, h: 1, blocking: false },
  shelf: { w: 1, h: 2, blocking: true },
  counter: { w: 4, h: 1, blocking: true },
  papers: { w: 1, h: 1, blocking: false },
  locker: { w: 1, h: 2, blocking: true },
  table: { w: 2, h: 2, blocking: true },
  bin: { w: 1, h: 1, blocking: true },
  box: { w: 1, h: 1, blocking: true },
  car: { w: 2, h: 1, blocking: true },
  "sign-panel": { w: 8, h: 1, blocking: false },
  "door-store": { w: 2, h: 2, blocking: false },
  "store-window": { w: 3, h: 2, blocking: false },
  poster: { w: 1, h: 2, blocking: false },
} as const;

export type PropType = keyof typeof PROP_SPECS;

export type CharacterLook = {
  hair: string;
  hairHi: string;
  skin: string;
  shirt: string;
  shirtHi: string;
  pants: string;
  shoes: string;
  glasses?: boolean;
  longHair?: boolean;
  skirt?: boolean;
  lips?: string;
};

export type CharacterDir = "down" | "up" | "left" | "right";

export const CHARACTER_LOOKS: Record<string, CharacterLook> = {
  hiram: {
    hair: "#2f2a3d",
    hairHi: "#4a4360",
    skin: "#f3c79f",
    shirt: "#3f7c8c",
    shirtHi: "#6bb6c2",
    pants: "#313a5c",
    shoes: "#1e2030",
    glasses: true,
    lips: "#9b6450",
  },
  nairin: {
    hair: "#3a2235",
    hairHi: "#633b5a",
    skin: "#f6c9a8",
    shirt: "#e77f9e",
    shirtHi: "#ffa9c0",
    pants: "#5a466f",
    shoes: "#2a2035",
    longHair: true,
    skirt: true,
    lips: "#c95f78",
  },
  friend: {
    hair: "#5b3f2e",
    hairHi: "#7d5a42",
    skin: "#e6b58c",
    shirt: "#6f9b6a",
    shirtHi: "#92c48b",
    pants: "#3e4a5e",
    shoes: "#242838",
    lips: "#9b6450",
  },
  manager: {
    hair: "#3b3b46",
    hairHi: "#5c5c6b",
    skin: "#e9bb95",
    shirt: "#4a6fa5",
    shirtHi: "#7597c9",
    pants: "#343a50",
    shoes: "#1f2334",
    lips: "#8a5a4a",
  },
  coworker: {
    hair: "#2b2b3a",
    hairHi: "#4a4a60",
    skin: "#c98f68",
    shirt: "#b3705a",
    shirtHi: "#d9967b",
    pants: "#39344d",
    shoes: "#232033",
    lips: "#7a4a3e",
  },
};

function drawFrontBack(ctx: CanvasRenderingContext2D, look: CharacterLook, frame: number, up: boolean) {
  const bob = frame === 1 ? 1 : 0;
  const hairTop = look.longHair ? 9 : 8;
  r(ctx, look.hair, 4, 1 + bob, 8, 1);
  r(ctx, look.hair, 3, 2 + bob, 10, 2);
  r(ctx, look.hairHi, 6, 2 + bob, 3, 1);
  if (up) {
    r(ctx, look.hair, 3, 4 + bob, 10, 6);
    r(ctx, look.hairHi, 7, 4 + bob, 1, 5);
    if (look.longHair) {
      r(ctx, look.hair, 3, 8 + bob, 10, 5);
      r(ctx, look.hairHi, 6, 9 + bob, 1, 4);
    }
  } else {
    r(ctx, look.hair, 3, 3 + bob, 2, 5);
    r(ctx, look.hair, 11, 3 + bob, 2, look.longHair ? 9 : 4);
    r(ctx, look.skin, 5, 4 + bob, 6, 5);
    r(ctx, look.skin, 7, 9 + bob, 2, 1);
    r(ctx, OUT, 6, 6 + bob, 1, 2);
    r(ctx, OUT, 9, 6 + bob, 1, 2);
    if (look.glasses) {
      r(ctx, OUT, 5, 5 + bob, 3, 1);
      r(ctx, OUT, 8, 5 + bob, 3, 1);
      r(ctx, OUT, 8, 6 + bob, 1, 1);
    }
    r(ctx, look.lips ?? "#9b6450", 7, 8 + bob, 2, 1);
    if (look.longHair) {
      r(ctx, look.hair, 3, 6 + bob, 2, 6);
      r(ctx, look.hair, 11, 6 + bob, 2, 6);
    }
  }
  r(ctx, look.shirtHi, 5, 10 + bob, 6, 1);
  r(ctx, look.shirt, 4, 11 + bob, 8, 4);
  r(ctx, look.shirtHi, 7, 11 + bob, 2, 4);
  r(ctx, look.shirt, 2, 11 + bob, 2, 3);
  r(ctx, look.shirt, 12, 11 + bob, 2, 3);
  r(ctx, look.skin, 2, 14 + bob - (frame ? 0 : 1), 2, 2);
  r(ctx, look.skin, 12, 14 + bob - (frame ? 1 : 0), 2, 2);
  if (look.skirt) {
    r(ctx, look.pants, 3, 15 + bob, 10, 2);
    r(ctx, look.skin, 5, 17 + bob, 2, 3);
    r(ctx, look.skin, 9, 17 + bob, 2, 3);
  } else {
    r(ctx, look.pants, 5, 15 + bob, 2, 5 - frame);
    r(ctx, look.pants, 9, 15 + bob, 2, 4 + frame);
  }
  const leftShoeY = look.skirt ? 20 + bob : 19 + bob + (frame ? 1 : 0);
  const rightShoeY = look.skirt ? 20 + bob : 19 + bob + (frame ? 0 : 1);
  r(ctx, look.shoes, 4, leftShoeY, 3, 2);
  r(ctx, look.shoes, 9, rightShoeY, 3, 2);
  if (look.skirt) {
    r(ctx, look.pants, 4, 15 + bob, 8, 1);
  }
  void hairTop;
}

function drawRight(ctx: CanvasRenderingContext2D, look: CharacterLook, frame: number) {
  const bob = frame === 1 ? 1 : 0;
  r(ctx, look.hair, 4, 1 + bob, 6, 1);
  r(ctx, look.hair, 4, 2 + bob, 5, 3);
  r(ctx, look.hairHi, 5, 2 + bob, 3, 1);
  r(ctx, look.skin, 7, 4 + bob, 5, 5);
  r(ctx, look.hair, 4, 4 + bob, 3, 6);
  if (look.longHair) {
    r(ctx, look.hair, 3, 5 + bob, 2, 8);
  }
  r(ctx, OUT, 10, 6 + bob, 1, 2);
  if (look.glasses) {
    r(ctx, OUT, 9, 5 + bob, 3, 1);
  }
  r(ctx, look.lips ?? "#9b6450", 10, 8 + bob, 2, 1);
  r(ctx, look.skin, 12, 6 + bob, 1, 2);
  r(ctx, look.shirtHi, 5, 10 + bob, 5, 1);
  r(ctx, look.shirt, 5, 11 + bob, 5, 4);
  r(ctx, look.shirtHi, 6, 11 + bob, 1, 4);
  r(ctx, look.shirt, 8, 11 + bob, 3, 2);
  r(ctx, look.skin, 10, 13 + bob, 2, 2);
  if (look.skirt) {
    r(ctx, look.pants, 4, 15 + bob, 8, 2);
    r(ctx, look.skin, 6, 17 + bob, 2, 3);
    r(ctx, look.skin, 8, 17 + bob, 2, 3);
  } else {
    r(ctx, look.pants, 5, 15 + bob, 3, 5 - frame);
    r(ctx, look.pants, 8, 15 + bob, 2, 4 + frame);
  }
  const shoeA = look.skirt ? 20 + bob : 19 + bob + (frame ? 1 : 0);
  const shoeB = look.skirt ? 20 + bob : 19 + bob + (frame ? 0 : 1);
  r(ctx, look.shoes, 5, shoeA, 3, 2);
  r(ctx, look.shoes, 8, shoeB, 3, 2);
}

function drawCharacter(ctx: CanvasRenderingContext2D, look: CharacterLook, dir: CharacterDir, frame: number) {
  if (dir === "down") {
    drawFrontBack(ctx, look, frame, false);
  } else if (dir === "up") {
    drawFrontBack(ctx, look, frame, true);
  } else if (dir === "right") {
    drawRight(ctx, look, frame);
  } else {
    ctx.save();
    ctx.translate(16, 0);
    ctx.scale(-1, 1);
    drawRight(ctx, look, frame);
    ctx.restore();
  }
}

function drawTiles(scene: Phaser.Scene) {
  tile(scene, "tile-home-floor", (ctx) => {
    r(ctx, "#c98f5f", 0, 0, 16, 16);
    r(ctx, "#d9a274", 0, 0, 16, 1);
    r(ctx, "#b2784c", 0, 4, 16, 1);
    r(ctx, "#b2784c", 0, 8, 16, 1);
    r(ctx, "#b2784c", 0, 12, 16, 1);
    r(ctx, "#b2784c", 4, 0, 1, 4);
    r(ctx, "#b2784c", 11, 4, 1, 4);
    r(ctx, "#b2784c", 7, 8, 1, 4);
    r(ctx, "#b2784c", 13, 12, 1, 4);
    r(ctx, "#e3b489", 2, 1, 3, 1);
    r(ctx, "#a66f47", 10, 13, 2, 1);
  });

  tile(scene, "tile-home-wall", (ctx) => {
    r(ctx, "#e8cdb6", 0, 0, 16, 16);
    r(ctx, "#dfc0a6", 0, 0, 2, 16);
    r(ctx, "#dfc0a6", 6, 0, 2, 16);
    r(ctx, "#dfc0a6", 12, 0, 2, 16);
    r(ctx, "#f2ddc9", 4, 4, 2, 2);
    r(ctx, "#f2ddc9", 10, 10, 2, 2);
    r(ctx, "#c9a588", 0, 14, 16, 2);
  });

  tile(scene, "tile-sidewalk", (ctx) => {
    r(ctx, "#d7d0c4", 0, 0, 16, 16);
    r(ctx, "#b9b0a2", 0, 0, 16, 1);
    r(ctx, "#b9b0a2", 0, 8, 16, 1);
    r(ctx, "#b9b0a2", 8, 0, 1, 8);
    r(ctx, "#b9b0a2", 2, 8, 1, 8);
    r(ctx, "#e9e3d9", 11, 3, 3, 1);
    r(ctx, "#c8c0b3", 5, 12, 2, 1);
  });

  tile(scene, "tile-road", (ctx) => {
    r(ctx, "#3c3a52", 0, 0, 16, 16);
    r(ctx, "#46445f", 3, 3, 2, 1);
    r(ctx, "#333147", 11, 5, 2, 2);
    r(ctx, "#46445f", 6, 11, 1, 2);
    r(ctx, "#2f2d42", 13, 13, 2, 1);
    r(ctx, "#484664", 1, 9, 1, 1);
  });

  tile(scene, "tile-curb", (ctx) => {
    r(ctx, "#3c3a52", 0, 0, 16, 16);
    r(ctx, "#f2d36b", 0, 0, 16, 2);
    r(ctx, "#b99c48", 0, 2, 16, 1);
    r(ctx, "#46445f", 4, 7, 2, 1);
    r(ctx, "#333147", 12, 10, 2, 2);
  });

  tile(scene, "tile-store-floor", (ctx) => {
    r(ctx, "#eae1d3", 0, 0, 16, 16);
    r(ctx, "#d9cdbc", 0, 0, 16, 1);
    r(ctx, "#d9cdbc", 0, 8, 16, 1);
    r(ctx, "#d9cdbc", 0, 0, 1, 16);
    r(ctx, "#d9cdbc", 8, 0, 1, 16);
    r(ctx, "#f5eee3", 2, 2, 5, 5);
    r(ctx, "#e1d4c2", 10, 10, 5, 5);
  });

  tile(scene, "tile-store-wall", (ctx) => {
    r(ctx, "#d8e1df", 0, 0, 16, 16);
    r(ctx, "#c2cfcd", 0, 0, 16, 2);
    r(ctx, "#c2cfcd", 0, 14, 16, 2);
    r(ctx, "#b7c7c4", 0, 4, 2, 10);
    r(ctx, "#b7c7c4", 8, 4, 2, 10);
    r(ctx, "#eaf2f0", 4, 6, 2, 2);
    r(ctx, "#a9bcb9", 12, 10, 2, 2);
  });

  tile(scene, "tile-backroom-floor", (ctx) => {
    r(ctx, "#c3c7d6", 0, 0, 16, 16);
    r(ctx, "#a9aec2", 0, 0, 16, 1);
    r(ctx, "#a9aec2", 0, 8, 16, 1);
    r(ctx, "#a9aec2", 0, 0, 1, 16);
    r(ctx, "#a9aec2", 8, 0, 1, 16);
    r(ctx, "#d4d7e4", 3, 3, 3, 1);
    r(ctx, "#b8bbcf", 11, 11, 3, 1);
  });

  tile(scene, "tile-backroom-wall", (ctx) => {
    r(ctx, "#b7b3c9", 0, 0, 16, 16);
    r(ctx, "#9f9ab5", 0, 0, 16, 2);
    r(ctx, "#9f9ab5", 0, 14, 16, 2);
    r(ctx, "#a9a5be", 0, 4, 2, 10);
    r(ctx, "#a9a5be", 10, 4, 2, 10);
    r(ctx, "#c9c5da", 4, 6, 3, 1);
  });

  tile(scene, "tile-comedor-floor", (ctx) => {
    r(ctx, "#f0d9c9", 0, 0, 16, 16);
    r(ctx, "#e8cbb8", 0, 0, 8, 8);
    r(ctx, "#e8cbb8", 8, 8, 8, 8);
    r(ctx, "#dcbca6", 0, 0, 16, 1);
    r(ctx, "#dcbca6", 0, 8, 16, 1);
  });

  tile(scene, "tile-door", (ctx) => {
    r(ctx, "#3b344d", 0, 0, 16, 16);
    r(ctx, "#4a425f", 0, 0, 16, 2);
    r(ctx, "#c58e62", 2, 3, 12, 10);
    r(ctx, "#a8754c", 2, 7, 12, 1);
    r(ctx, "#a8754c", 2, 11, 12, 1);
    r(ctx, "#e3b178", 3, 4, 3, 3);
    r(ctx, "#e3b178", 10, 8, 3, 3);
  });

  tile(scene, "tile-night-wall", (ctx) => {
    r(ctx, "#2a2547", 0, 0, 16, 16);
    r(ctx, "#221e3c", 0, 0, 16, 1);
    r(ctx, "#221e3c", 0, 8, 16, 1);
    r(ctx, "#37315e", 3, 4, 6, 1);
    r(ctx, "#37315e", 11, 12, 4, 1);
    r(ctx, "#5a4a86", 12, 4, 1, 1);
    r(ctx, "#8a6cae", 4, 12, 1, 1);
  });

  tile(scene, "tile-night-sidewalk", (ctx) => {
    r(ctx, "#5a5878", 0, 0, 16, 16);
    r(ctx, "#464462", 0, 0, 16, 1);
    r(ctx, "#464462", 0, 8, 16, 1);
    r(ctx, "#464462", 8, 0, 1, 8);
    r(ctx, "#464462", 2, 8, 1, 8);
    r(ctx, "#6f6d92", 11, 3, 3, 1);
    r(ctx, "#4e4c6b", 5, 12, 3, 1);
  });

  tile(scene, "tile-cafe-floor", (ctx) => {
    r(ctx, "#d9a77c", 0, 0, 16, 16);
    r(ctx, "#c18c62", 0, 0, 8, 8);
    r(ctx, "#c18c62", 8, 8, 8, 8);
    r(ctx, "#b57f57", 0, 0, 16, 1);
    r(ctx, "#b57f57", 0, 8, 16, 1);
    r(ctx, "#e7bd94", 2, 2, 4, 4);
    r(ctx, "#d09a70", 10, 10, 4, 4);
  });

  tile(scene, "tile-cafe-wall", (ctx) => {
    r(ctx, "#e7c6a8", 0, 0, 16, 16);
    r(ctx, "#d9b391", 2, 0, 2, 16);
    r(ctx, "#d9b391", 10, 0, 2, 16);
    r(ctx, "#f1d8bf", 5, 4, 2, 2);
    r(ctx, "#cfa57f", 0, 14, 16, 2);
  });
}

function drawProps(scene: Phaser.Scene) {
  prop(scene, "bed", 2, 2, (ctx) => {
    r(ctx, OUT, 2, 4, 28, 25);
    r(ctx, "#8e6547", 3, 5, 26, 22);
    r(ctx, "#f6efe2", 4, 6, 24, 18);
    r(ctx, "#ffffff", 6, 8, 10, 6);
    r(ctx, "#e8d6c4", 6, 12, 10, 2);
    r(ctx, "#e17d9d", 17, 7, 11, 17);
    r(ctx, "#f2a2ba", 19, 7, 2, 17);
    r(ctx, "#c86383", 25, 7, 3, 17);
    r(ctx, "#6e4c36", 3, 27, 4, 4);
    r(ctx, "#6e4c36", 25, 27, 4, 4);
  });

  prop(scene, "desk", 2, 1, (ctx) => {
    r(ctx, OUT, 2, 2, 28, 12);
    r(ctx, "#c28b5c", 3, 3, 26, 5);
    r(ctx, "#a06a43", 3, 8, 26, 5);
    r(ctx, "#7d5234", 5, 10, 8, 1);
    r(ctx, "#7d5234", 17, 10, 8, 1);
    r(ctx, "#7d5234", 15, 9, 1, 3);
    r(ctx, OUT, 19, 0, 10, 6);
    r(ctx, "#2e3b47", 20, 1, 8, 4);
    r(ctx, "#64d6c8", 21, 2, 6, 2);
    r(ctx, OUT, 7, 3, 8, 2);
    r(ctx, "#e7dfd2", 8, 4, 6, 1);
  });

  prop(scene, "suitcase", 1, 1, (ctx) => {
    r(ctx, OUT, 3, 5, 10, 9);
    r(ctx, "#4fb3a8", 4, 6, 8, 7);
    r(ctx, "#2f7f8a", 4, 10, 8, 1);
    r(ctx, "#ffd166", 4, 7, 8, 1);
    r(ctx, OUT, 6, 2, 4, 4);
    r(ctx, "#4fb3a8", 7, 3, 2, 2);
  });

  prop(scene, "window", 2, 1, (ctx) => {
    r(ctx, "#8e6547", 2, 1, 28, 14);
    r(ctx, "#f7ead9", 4, 3, 24, 10);
    r(ctx, "#9ecbe0", 5, 3, 22, 8);
    r(ctx, "#ffffff", 9, 5, 2, 2);
    r(ctx, "#f6e7a1", 21, 4, 3, 3);
    r(ctx, "#7bb38c", 5, 10, 22, 2);
    r(ctx, "#ffb3c7", 2, 1, 3, 14);
    r(ctx, "#ffb3c7", 27, 1, 3, 14);
  });

  prop(scene, "plant", 1, 1, (ctx) => {
    r(ctx, OUT, 5, 10, 6, 5);
    r(ctx, "#d97f5c", 6, 11, 4, 3);
    r(ctx, "#4f8f5c", 6, 4, 4, 6);
    r(ctx, "#6fbf7a", 4, 6, 2, 3);
    r(ctx, "#6fbf7a", 10, 6, 2, 3);
    r(ctx, "#8ed492", 7, 2, 2, 3);
  });

  prop(scene, "photo-wall", 2, 1, (ctx) => {
    r(ctx, OUT, 1, 1, 30, 14);
    r(ctx, "#8d6748", 2, 2, 28, 12);
    r(ctx, "#fff8ec", 4, 4, 7, 6);
    r(ctx, "#bdd3e0", 5, 5, 5, 4);
    r(ctx, "#e88aa1", 6, 6, 3, 2);
    r(ctx, "#fff8ec", 13, 5, 6, 5);
    r(ctx, "#d9c6a8", 14, 6, 4, 3);
    r(ctx, "#fff8ec", 21, 3, 7, 7);
    r(ctx, "#bdd3e0", 22, 4, 5, 5);
    r(ctx, "#e88aa1", 23, 5, 3, 3);
    r(ctx, "#ffd166", 6, 3, 2, 1);
    r(ctx, "#ffd166", 23, 2, 2, 1);
  });

  prop(scene, "shelf", 1, 2, (ctx) => {
    r(ctx, OUT, 2, 2, 12, 28);
    r(ctx, "#70543f", 3, 3, 10, 26);
    for (const y of [8, 15, 22, 29]) {
      r(ctx, "#c49a6c", 3, y, 10, 1);
    }
    r(ctx, "#ff8fa3", 4, 5, 3, 3);
    r(ctx, "#ffd166", 8, 4, 2, 4);
    r(ctx, "#7dd3fc", 11, 5, 2, 3);
    r(ctx, "#86efac", 4, 11, 3, 4);
    r(ctx, "#c4b5fd", 8, 12, 3, 3);
    r(ctx, "#fca5a5", 12, 11, 1, 4);
    r(ctx, "#7dd3fc", 4, 18, 2, 4);
    r(ctx, "#ffd166", 7, 17, 3, 4);
    r(ctx, "#ff9fbd", 11, 19, 2, 3);
    r(ctx, "#e8d6c4", 4, 24, 4, 4);
    r(ctx, "#b98a63", 9, 25, 3, 4);
  });

  prop(scene, "counter", 4, 1, (ctx) => {
    r(ctx, OUT, 1, 4, 62, 11);
    r(ctx, "#e8f1ee", 2, 5, 60, 4);
    r(ctx, "#9bbdb7", 2, 9, 60, 1);
    r(ctx, "#5d8e8a", 2, 10, 60, 4);
    for (let x = 6; x < 60; x += 8) {
      r(ctx, "#3f6b6b", x, 10, 1, 4);
    }
    r(ctx, OUT, 6, 1, 10, 4);
    r(ctx, "#d8dee9", 7, 2, 8, 2);
    r(ctx, "#ef476f", 8, 2, 2, 2);
    r(ctx, "#ffd166", 20, 2, 3, 3);
    r(ctx, "#7dd3fc", 26, 3, 2, 2);
    r(ctx, "#ff9fbd", 45, 2, 4, 3);
  });

  prop(scene, "papers", 1, 1, (ctx) => {
    r(ctx, "#d8cfbd", 2, 4, 9, 10);
    r(ctx, "#fdf7ea", 2, 3, 9, 10);
    r(ctx, "#c9c1b2", 3, 6, 6, 1);
    r(ctx, "#c9c1b2", 3, 8, 6, 1);
    r(ctx, "#c9c1b2", 3, 10, 4, 1);
    r(ctx, "#fff6e0", 7, 2, 7, 9);
    r(ctx, "#c9c1b2", 8, 5, 4, 1);
    r(ctx, "#c9c1b2", 8, 7, 4, 1);
  });

  prop(scene, "locker", 1, 2, (ctx) => {
    r(ctx, OUT, 2, 2, 12, 28);
    r(ctx, "#6b7a99", 3, 3, 10, 26);
    r(ctx, "#8d9dba", 4, 4, 8, 2);
    r(ctx, "#45516b", 5, 8, 6, 1);
    r(ctx, "#45516b", 5, 10, 6, 1);
    r(ctx, "#4f5c78", 8, 3, 1, 26);
    r(ctx, "#e8edf5", 10, 15, 2, 4);
    r(ctx, "#ffd166", 4, 5, 2, 1);
    r(ctx, "#ff9fbd", 10, 5, 1, 1);
  });

  prop(scene, "table", 2, 2, (ctx) => {
    r(ctx, OUT, 10, 0, 12, 4);
    r(ctx, "#7d5c72", 11, 1, 10, 2);
    r(ctx, OUT, 10, 28, 12, 4);
    r(ctx, "#7d5c72", 11, 29, 10, 2);
    r(ctx, OUT, 4, 5, 24, 22);
    r(ctx, "#b98158", 5, 6, 22, 20);
    r(ctx, "#d29d70", 7, 8, 18, 16);
    r(ctx, "#f4efe4", 9, 10, 6, 4);
    r(ctx, "#e5dccb", 10, 11, 4, 2);
    r(ctx, "#f4efe4", 17, 16, 6, 4);
    r(ctx, "#e5dccb", 18, 17, 4, 2);
    r(ctx, "#7dd3fc", 17, 10, 2, 3);
    r(ctx, "#ffd166", 10, 17, 2, 3);
    r(ctx, "#ff9fbd", 15, 13, 2, 2);
  });

  prop(scene, "bin", 1, 1, (ctx) => {
    r(ctx, OUT, 4, 4, 8, 11);
    r(ctx, "#8d94a8", 5, 5, 6, 9);
    r(ctx, "#c2c8d6", 3, 3, 10, 2);
    r(ctx, "#6f778c", 5, 8, 6, 1);
    r(ctx, "#fff7e8", 7, 1, 3, 3);
  });

  prop(scene, "box", 1, 1, (ctx) => {
    r(ctx, OUT, 2, 5, 12, 9);
    r(ctx, "#c89664", 3, 6, 10, 7);
    r(ctx, "#f3e2c3", 7, 5, 2, 8);
    r(ctx, "#a8784a", 3, 8, 10, 1);
    r(ctx, "#f2d36b", 4, 10, 3, 2);
  });

  prop(scene, "car", 2, 1, (ctx) => {
    r(ctx, OUT, 2, 4, 28, 10);
    r(ctx, "#d15c6e", 3, 5, 26, 7);
    r(ctx, "#b04458", 3, 10, 26, 2);
    r(ctx, OUT, 8, 2, 14, 5);
    r(ctx, "#9ed8e8", 9, 3, 12, 3);
    r(ctx, "#e8f7fb", 10, 3, 3, 2);
    r(ctx, OUT, 6, 11, 5, 4);
    r(ctx, "#2a2233", 7, 12, 3, 2);
    r(ctx, OUT, 21, 11, 5, 4);
    r(ctx, "#2a2233", 22, 12, 3, 2);
    r(ctx, "#ffe38a", 28, 6, 2, 2);
    r(ctx, "#c7cbd8", 2, 11, 2, 2);
  });

  prop(scene, "sign-panel", 8, 1, (ctx, w, h) => {
    r(ctx, OUT, 0, 0, w, h);
    r(ctx, "#4a1d36", 1, 1, w - 2, h - 2);
    r(ctx, "#5c2846", 2, 2, w - 4, h - 4);
    for (let x = 4; x < w - 4; x += 8) {
      r(ctx, "#ffd166", x, 2, 2, 1);
      r(ctx, "#ff9fbd", x + 4, 2, 2, 1);
      r(ctx, "#ff9fbd", x, h - 3, 2, 1);
      r(ctx, "#ffd166", x + 4, h - 3, 2, 1);
    }
  });

  prop(scene, "door-store", 2, 2, (ctx) => {
    r(ctx, OUT, 2, 2, 28, 30);
    r(ctx, "#3a3a55", 3, 3, 26, 28);
    r(ctx, "#9fd9e6", 5, 5, 10, 23);
    r(ctx, "#7fc3d5", 5, 5, 10, 2);
    r(ctx, "#d9f2f7", 6, 7, 2, 10);
    r(ctx, "#9fd9e6", 17, 5, 10, 23);
    r(ctx, "#7fc3d5", 17, 5, 10, 2);
    r(ctx, "#d9f2f7", 18, 7, 2, 10);
    r(ctx, "#f7e08c", 13, 15, 2, 5);
    r(ctx, "#f7e08c", 17, 15, 2, 5);
    r(ctx, "#5f6178", 3, 27, 26, 4);
  });

  prop(scene, "store-window", 3, 2, (ctx) => {
    r(ctx, OUT, 1, 1, 46, 30);
    r(ctx, "#33344f", 2, 2, 44, 28);
    r(ctx, "#a7dce9", 4, 4, 18, 22);
    r(ctx, "#a7dce9", 26, 4, 18, 22);
    r(ctx, "#d9f2f7", 6, 6, 2, 10);
    r(ctx, "#d9f2f7", 28, 6, 2, 10);
    r(ctx, "#ff9fbd", 8, 9, 5, 7);
    r(ctx, "#ffd166", 15, 13, 4, 5);
    r(ctx, "#7dd3fc", 30, 8, 5, 8);
    r(ctx, "#86efac", 38, 14, 4, 6);
    r(ctx, "#5f6178", 2, 27, 44, 3);
  });

  prop(scene, "poster", 1, 2, (ctx) => {
    r(ctx, OUT, 2, 2, 12, 28);
    r(ctx, "#f5e9da", 3, 3, 10, 26);
    r(ctx, "#3a6ea5", 4, 4, 8, 12);
    r(ctx, "#e64c5c", 4, 7, 8, 6);
    r(ctx, "#ffffff", 5, 9, 2, 1);
    r(ctx, "#ffffff", 9, 9, 2, 1);
    r(ctx, "#2a2233", 4, 18, 8, 1);
    r(ctx, "#2a2233", 4, 21, 6, 1);
    r(ctx, "#ffd166", 4, 25, 8, 2);
  });
}

function drawCharacters(scene: Phaser.Scene) {
  for (const [prefix, look] of Object.entries(CHARACTER_LOOKS)) {
    for (const dir of ["down", "up", "left", "right"] as CharacterDir[]) {
      for (const frame of [0, 1]) {
        makeTexture(scene, `${prefix}-${dir}-${frame}`, 16, 24, (ctx) => {
          drawCharacter(ctx, look, dir, frame);
        });
      }
    }
  }
}

function drawMarkers(scene: Phaser.Scene) {
  makeTexture(scene, "marker-heart", 11, 11, (ctx) => {
    r(ctx, OUT, 3, 1, 2, 2);
    r(ctx, OUT, 6, 1, 2, 2);
    r(ctx, OUT, 1, 3, 9, 3);
    r(ctx, OUT, 2, 6, 7, 2);
    r(ctx, OUT, 4, 8, 3, 2);
    r(ctx, "#ff6b8b", 4, 2, 1, 1);
    r(ctx, "#ff6b8b", 6, 2, 1, 1);
    r(ctx, "#ff6b8b", 2, 4, 7, 2);
    r(ctx, "#ff6b8b", 3, 6, 5, 2);
    r(ctx, "#ff6b8b", 4, 8, 3, 1);
    r(ctx, "#ffd5df", 2, 4, 2, 1);
  });

  makeTexture(scene, "marker-star", 11, 11, (ctx) => {
    r(ctx, "#ffd166", 5, 1, 1, 9);
    r(ctx, "#ffd166", 1, 5, 9, 1);
    r(ctx, "#ffe9a8", 4, 4, 3, 3);
    r(ctx, "#ffb3c7", 5, 5, 1, 1);
    r(ctx, "#ffd166", 3, 3, 1, 1);
    r(ctx, "#ffd166", 7, 7, 1, 1);
  });

  makeTexture(scene, "marker-talk", 11, 11, (ctx) => {
    r(ctx, OUT, 1, 1, 9, 7);
    r(ctx, "#fff8ec", 2, 2, 7, 5);
    r(ctx, OUT, 3, 8, 3, 1);
    r(ctx, OUT, 4, 9, 1, 1);
    r(ctx, OUT, 3, 4, 1, 1);
    r(ctx, OUT, 5, 4, 1, 1);
    r(ctx, OUT, 7, 4, 1, 1);
  });

  makeTexture(scene, "marker-door", 11, 11, (ctx) => {
    r(ctx, OUT, 2, 2, 7, 8);
    r(ctx, "#ffd166", 3, 3, 5, 6);
    r(ctx, OUT, 4, 4, 1, 3);
    r(ctx, OUT, 5, 6, 3, 1);
    r(ctx, OUT, 6, 5, 2, 1);
    r(ctx, OUT, 7, 7, 2, 1);
  });

  makeTexture(scene, "marker-note", 11, 11, (ctx) => {
    r(ctx, OUT, 2, 1, 7, 9);
    r(ctx, "#fff8ec", 3, 2, 5, 7);
    r(ctx, "#b9b0a2", 4, 4, 3, 1);
    r(ctx, "#b9b0a2", 4, 6, 3, 1);
  });

  makeTexture(scene, "marker-eye", 11, 11, (ctx) => {
    r(ctx, OUT, 1, 4, 9, 3);
    r(ctx, OUT, 2, 3, 7, 5);
    r(ctx, "#fff8ec", 2, 4, 7, 3);
    r(ctx, "#5b4b8a", 4, 3, 3, 5);
    r(ctx, "#ffd166", 5, 4, 1, 2);
    r(ctx, OUT, 5, 5, 1, 1);
  });

  makeTexture(scene, "marker-phone", 11, 11, (ctx) => {
    r(ctx, OUT, 3, 1, 5, 9);
    r(ctx, "#5b4b8a", 4, 2, 3, 7);
    r(ctx, "#ff9fbd", 5, 4, 1, 2);
    r(ctx, "#ff9fbd", 4, 5, 3, 1);
  });

  makeTexture(scene, "marker-camera", 11, 11, (ctx) => {
    r(ctx, OUT, 1, 3, 9, 6);
    r(ctx, "#fff8ec", 2, 4, 7, 4);
    r(ctx, OUT, 4, 2, 3, 1);
    r(ctx, "#5b4b8a", 4, 5, 3, 2);
    r(ctx, "#ffd166", 8, 4, 1, 1);
  });
}

export function ensureTextures(scene: Phaser.Scene) {
  if (scene.textures.exists("tile-home-floor")) return;
  drawTiles(scene);
  drawProps(scene);
  drawCharacters(scene);
  drawMarkers(scene);
}
