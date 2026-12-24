import Phaser from "phaser";
import { VIEW_H, VIEW_W } from "./constants";
import { WorldScene } from "./WorldScene";

export function createGame(parent: HTMLElement) {
  return new Phaser.Game({
    type: Phaser.AUTO,
    width: VIEW_W,
    height: VIEW_H,
    backgroundColor: "#120f24",
    pixelArt: true,
    banner: false,
    scale: {
      parent,
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      expandParent: false,
    },
    physics: {
      default: "arcade",
      arcade: { debug: false },
    },
    scene: [WorldScene],
  });
}
