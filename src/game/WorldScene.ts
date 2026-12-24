import Phaser from "phaser";
import { CHAPTERS, DIALOGUES, type ChapterId, type MemoryId } from "@/data/story";
import { audio } from "@/lib/audio";
import { useGameStore } from "@/store/gameStore";
import { useUIStore } from "@/store/uiStore";
import { bridge } from "./bridge";
import { TILE, TILE_SCALE, VIEW_W, WORLD_H, WORLD_W, WORLD_Y } from "./constants";
import { CHAPTER_MAPS, type ChapterMap, type InteractableDef, type MarkerKind, type TriggerDef } from "./maps";
import { PROP_SPECS, ensureTextures, type CharacterDir, type PropType } from "./textures";
import { getTouchVector, resetTouch } from "./touchInput";

type RuntimeInteractable = {
  id: string;
  tx: number;
  ty: number;
  label: string;
  marker?: MarkerKind;
  active: boolean;
  radius?: number;
  markerSprite: Phaser.GameObjects.Image | null;
};

type ControlKeys = {
  W: Phaser.Input.Keyboard.Key;
  A: Phaser.Input.Keyboard.Key;
  S: Phaser.Input.Keyboard.Key;
  D: Phaser.Input.Keyboard.Key;
  E: Phaser.Input.Keyboard.Key;
  ENTER: Phaser.Input.Keyboard.Key;
  ESC: Phaser.Input.Keyboard.Key;
};

const MOVE_SPEED = 160;
const DEFAULT_RADIUS = 64;

function tileCenterX(tx: number) {
  return tx * TILE + TILE / 2;
}

function tileCenterY(ty: number) {
  return WORLD_Y + ty * TILE + TILE / 2;
}

function tileFootY(ty: number) {
  return WORLD_Y + ty * TILE + TILE - 4;
}

export class WorldScene extends Phaser.Scene {
  private chapterId: ChapterId = "prologue";
  private player!: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
  private blockers: Phaser.GameObjects.Zone[] = [];
  private npcs = new Map<string, Phaser.GameObjects.Sprite>();
  private npcKinds = new Map<string, string>();
  private propImages = new Map<PropType, Phaser.GameObjects.Image>();
  private interactables: RuntimeInteractable[] = [];
  private triggers: TriggerDef[] = [];
  private firedTriggers = new Set<string>();
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: ControlKeys;
  private facing: CharacterDir = "down";
  private walkClock = 0;
  private playerMoving = false;
  private sequenceActive = false;
  private chapterCompleteScheduled = false;
  private pendingIntro: string | null = null;
  private pendingDialogue: { id: string; onDone?: () => void } | null = null;
  private flags = new Set<string>();
  private papersPicked = false;
  private gazeCount = 0;
  private promptShownId: string | null = null;
  private interactQueued = false;
  private unsubscribers: (() => void)[] = [];
  private inactivityTimer: Phaser.Time.TimerEvent | null = null;
  private lastActionTime = 0;

  constructor() {
    super("WorldScene");
  }

  init(data?: { chapterId?: ChapterId }) {
    this.chapterId = data?.chapterId ?? useGameStore.getState().currentChapter;
    this.blockers = [];
    this.npcs = new Map();
    this.npcKinds = new Map();
    this.propImages = new Map();
    this.interactables = [];
    this.triggers = [];
    this.firedTriggers = new Set();
    this.facing = "down";
    this.walkClock = 0;
    this.playerMoving = false;
    this.sequenceActive = false;
    this.chapterCompleteScheduled = false;
    this.pendingIntro = null;
    this.pendingDialogue = null;
    this.flags = new Set();
    this.papersPicked = false;
    this.gazeCount = 0;
    this.promptShownId = null;
    this.interactQueued = false;
    this.unsubscribers = [];
    this.inactivityTimer = null;
    this.lastActionTime = 0;
  }

  create() {
    const map = CHAPTER_MAPS[this.chapterId];
    ensureTextures(this);
    this.physics.world.setBounds(0, WORLD_Y, WORLD_W, WORLD_H);
    this.buildTileLayer(map);
    this.buildProps(map);
    this.buildNpcs(map);
    this.buildInteractables(map);
    this.buildLabels(map);
    this.triggers = (map.triggers ?? []).map((trigger) => ({ ...trigger }));
    this.buildPlayer(map);
    this.setupInput();
    this.setupBridge();

    if (this.chapterId === "ch1") {
      this.startCh1Traffic();
    }

    const ui = useUIStore.getState();
    ui.resetPlayUI();
    ui.setHint(map.hint);
    ui.setGameError(null);
    ui.setGameReady(true);

    if (map.intro) {
      this.pendingIntro = map.intro;
      ui.showIntro(this.chapterId);
    }

    this.cameras.main.fadeIn(240, 11, 9, 24);
  }

  private buildTileLayer(map: ChapterMap) {
    for (let ty = 0; ty < map.tiles.length; ty += 1) {
      const row = map.tiles[ty];
      for (let tx = 0; tx < row.length; tx += 1) {
        const tile = map.legend[row[tx]];
        if (!tile) continue;
        this.add
          .image(tx * TILE, WORLD_Y + ty * TILE, tile.texture)
          .setOrigin(0, 0)
          .setScale(TILE_SCALE)
          .setDepth(-100);
        if (tile.blocking) {
          this.addBlocker(tileCenterX(tx), tileCenterY(ty), TILE, TILE);
        }
      }
    }
  }

  private addBlocker(x: number, y: number, width: number, height: number) {
    const zone = this.add.zone(x, y, width, height);
    this.physics.add.existing(zone, true);
    this.blockers.push(zone);
  }

  private buildProps(map: ChapterMap) {
    for (const def of map.props) {
      const spec = PROP_SPECS[def.type];
      const x = def.tx * TILE;
      const y = WORLD_Y + def.ty * TILE;
      const width = spec.w * TILE;
      const height = spec.h * TILE;
      const image = this.add
        .image(x, y, `prop-${def.type}`)
        .setOrigin(0, 0)
        .setScale(TILE_SCALE)
        .setDepth(y + height - 4);
      this.propImages.set(def.type, image);
      if (spec.blocking) {
        this.addBlocker(x + width / 2, y + height / 2, width, height);
      }
    }
  }

  private buildNpcs(map: ChapterMap) {
    for (const def of map.npcs) {
      const dir = def.facing ?? "down";
      const x = tileCenterX(def.tx);
      const y = tileFootY(def.ty);
      const sprite = this.add
        .sprite(x, y, `${def.kind}-${dir}-0`)
        .setOrigin(0.5, 1)
        .setScale(TILE_SCALE)
        .setDepth(y);
      if (def.hidden) sprite.setVisible(false);
      this.npcs.set(def.id, sprite);
      this.npcKinds.set(def.id, def.kind);
    }
  }

  private buildInteractables(map: ChapterMap) {
    for (const def of map.interactables) {
      this.addInteractable(def);
    }
  }

  private addInteractable(def: InteractableDef) {
    const active = def.active ?? true;
    let markerSprite: Phaser.GameObjects.Image | null = null;
    if (def.marker && def.marker !== "none") {
      const x = tileCenterX(def.tx);
      const y = tileCenterY(def.ty);
      markerSprite = this.add
        .image(x, y, `marker-${def.marker}`)
        .setScale(TILE_SCALE)
        .setDepth(3000)
        .setVisible(active);
      this.tweens.add({
        targets: markerSprite,
        y: y - 4,
        duration: 720,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
        delay: (this.interactables.length % 5) * 90,
      });
    }
    this.interactables.push({
      id: def.id,
      tx: def.tx,
      ty: def.ty,
      label: def.label,
      marker: def.marker,
      active,
      radius: def.radius,
      markerSprite,
    });
  }

  private buildLabels(map: ChapterMap) {
    for (const label of map.labels ?? []) {
      const x = label.tx * TILE + TILE / 2;
      const y = WORLD_Y + label.ty * TILE + TILE / 2;
      this.add
        .text(x, y, label.text, {
          fontFamily: '"Press Start 2P", monospace',
          fontSize: `${label.size ?? 12}px`,
          color: label.color ?? "#fff4e6",
          stroke: "#120f24",
          strokeThickness: 3,
        })
        .setOrigin(0.5)
        .setDepth(2600);
    }
  }

  private buildPlayer(map: ChapterMap) {
    const dir = map.spawn.dir ?? "down";
    this.facing = dir;
    const x = tileCenterX(map.spawn.tx);
    const y = tileFootY(map.spawn.ty);
    const player = this.physics.add.sprite(x, y, `hiram-${dir}-0`);
    this.player = player;
    player.setOrigin(0.5, 1).setScale(TILE_SCALE).setDepth(y);
    player.body.setSize(12, 8, false);
    player.body.setOffset(2, 16);
    player.setCollideWorldBounds(true);
    this.physics.add.collider(player, this.blockers);
  }

  private setupInput() {
    const keyboard = this.input.keyboard;
    if (!keyboard) return;
    this.cursors = keyboard.createCursorKeys();
    this.keys = keyboard.addKeys({
      W: Phaser.Input.Keyboard.KeyCodes.W,
      A: Phaser.Input.Keyboard.KeyCodes.A,
      S: Phaser.Input.Keyboard.KeyCodes.S,
      D: Phaser.Input.Keyboard.KeyCodes.D,
      E: Phaser.Input.Keyboard.KeyCodes.E,
      ENTER: Phaser.Input.Keyboard.KeyCodes.ENTER,
      ESC: Phaser.Input.Keyboard.KeyCodes.ESC,
    }) as unknown as ControlKeys;
  }

  private setupBridge() {
    this.unsubscribers.push(
      bridge.on("chapter:change", (id) => {
        if (id === this.chapterId) return;
        if (this.scene) {
          this.scene.restart({ chapterId: id });
        }
      }),
      bridge.on("restart:chapter", () => {
        if (this.scene) {
          this.scene.restart({ chapterId: this.chapterId });
        }
      }),
      bridge.on("interact:press", () => {
        this.interactQueued = true;
      }),
      bridge.on("dialogue:finished", (id) => {
        this.handleDialogueFinished(id);
      }),
    );

    this.unsubscribers.push(
      useUIStore.subscribe((state, prev) => {
        if (!this.pendingIntro) return;
        if (prev.introChapter !== null && state.introChapter === null) {
          const introId = this.pendingIntro;
          this.pendingIntro = null;
          if (!state.dialogueId && !state.overlay) {
            this.runDialogue(introId);
          }
        }
      }),
    );

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.handleShutdown, this);
  }

  private handleShutdown() {
    for (const unsubscribe of this.unsubscribers) unsubscribe();
    this.unsubscribers = [];
    this.pendingDialogue = null;
    this.pendingIntro = null;
    resetTouch();
  }

  private runDialogue(id: string, onDone?: () => void) {
    if (!DIALOGUES[id]) return;
    this.pendingDialogue = { id, onDone };
    this.clearPrompt();
    if (this.player) {
      this.showIdlePose();
    }
    audio.sfx("open");
    useUIStore.getState().openDialogue(id);
  }

  private handleDialogueFinished(id: string) {
    if (!this.pendingDialogue || this.pendingDialogue.id !== id) return;
    const { onDone } = this.pendingDialogue;
    this.pendingDialogue = null;
    onDone?.();
  }

  private showIdlePose() {
    if (!this.player) return;
    this.player.setVelocity(0, 0);
    this.setPlayerTexture(0);
    this.playerMoving = false;
  }

  private setPlayerTexture(frame: number) {
    const key = `hiram-${this.facing}-${frame}`;
    if (this.player.texture.key !== key) {
      this.player.setTexture(key);
    }
  }

  private setInteractableActive(id: string, active: boolean) {
    const item = this.interactables.find((interactable) => interactable.id === id);
    if (!item) return;
    item.active = active;
    item.markerSprite?.setVisible(active);
  }

  private updateHint(text: string) {
    useUIStore.getState().setHint(text);
  }

  private unlockMemory(id: MemoryId) {
    const added = useGameStore.getState().unlockMemory(id);
    if (!added) return;
    useUIStore.getState().showToast(id);
    audio.sfx("memory");
    const heart = this.add
      .image(this.player.x, this.player.y - 52, "marker-heart")
      .setScale(TILE_SCALE + 0.6)
      .setDepth(4200);
    this.tweens.add({
      targets: heart,
      y: heart.y - 30,
      alpha: 0,
      duration: 900,
      ease: "Cubic.easeOut",
      onComplete: () => heart.destroy(),
    });
  }

  private syncPrompt(id: string | null, label?: string) {
    if (this.promptShownId === id) return;
    this.promptShownId = id;
    useUIStore.getState().setPrompt(id && label ? { id, label } : null);
  }

  private clearPrompt() {
    this.promptShownId = null;
    const ui = useUIStore.getState();
    if (ui.prompt) ui.setPrompt(null);
  }

  private findNearestInteractable() {
    let best: RuntimeInteractable | null = null;
    let bestDistance = Number.POSITIVE_INFINITY;
    for (const item of this.interactables) {
      if (!item.active) continue;
      const dx = this.player.x - tileCenterX(item.tx);
      const dy = this.player.y - tileCenterY(item.ty);
      const distance = dx * dx + dy * dy;
      const radius = item.radius ?? DEFAULT_RADIUS;
      if (distance <= radius * radius && distance < bestDistance) {
        best = item;
        bestDistance = distance;
      }
    }
    return best;
  }

  private isBlocked() {
    const ui = useUIStore.getState();
    return (
      Boolean(ui.dialogueId || ui.overlay || ui.introChapter) ||
      this.sequenceActive ||
      this.chapterCompleteScheduled
    );
  }

  update(_time: number, delta: number) {
    if (!this.player || !this.player.body) return;
    if (!this.cursors || !this.keys) return;

    if (this.isBlocked()) {
      this.showIdlePose();
      this.syncPrompt(null);
      this.interactQueued = false;
      this.player.setDepth(this.player.y);
      this.resetInactivityTimer();
      return;
    }

    const playerMovingNow = this.isPlayerMoving();
    if (playerMovingNow && !this.playerMoving) {
      this.resetInactivityTimer();
    }

    if (Phaser.Input.Keyboard.JustDown(this.keys.ESC)) {
      this.showIdlePose();
      this.clearPrompt();
      useUIStore.getState().setOverlay("pause");
      this.resetInactivityTimer();
      return;
    }

    const left = this.cursors.left.isDown || this.keys.A.isDown;
    const right = this.cursors.right.isDown || this.keys.D.isDown;
    const up = this.cursors.up.isDown || this.keys.W.isDown;
    const down = this.cursors.down.isDown || this.keys.S.isDown;
    const touch = getTouchVector();
    let vx = (right ? 1 : 0) - (left ? 1 : 0) + touch.x;
    let vy = (down ? 1 : 0) - (up ? 1 : 0) + touch.y;
    vx = Phaser.Math.Clamp(vx, -1, 1);
    vy = Phaser.Math.Clamp(vy, -1, 1);

    if (vx !== 0 || vy !== 0) {
      const length = Math.hypot(vx, vy);
      vx /= length;
      vy /= length;
      if (Math.abs(vx) > Math.abs(vy)) {
        this.facing = vx < 0 ? "left" : "right";
      } else {
        this.facing = vy < 0 ? "up" : "down";
      }
      this.player.setVelocity(vx * MOVE_SPEED, vy * MOVE_SPEED);
      this.walkClock += delta;
      this.setPlayerTexture(Math.floor(this.walkClock / 150) % 2);
      this.playerMoving = true;
    } else {
      this.player.setVelocity(0, 0);
      this.walkClock = 0;
      this.playerMoving = false;
      this.setPlayerTexture(0);
    }
    this.player.setDepth(this.player.y);

    for (const trigger of this.triggers) {
      if (trigger.once !== false && this.firedTriggers.has(trigger.id)) continue;
      const dx = this.player.x - tileCenterX(trigger.tx);
      const dy = this.player.y - tileCenterY(trigger.ty);
      if (dx * dx + dy * dy <= trigger.radius * trigger.radius) {
        if (trigger.once !== false) this.firedTriggers.add(trigger.id);
        this.fireTrigger(trigger);
        this.resetInactivityTimer();
        return;
      }
    }

    const target = this.findNearestInteractable();
    if (target) {
      this.syncPrompt(target.id, target.label);
    } else {
      this.syncPrompt(null);
    }

    const pressed =
      this.interactQueued ||
      Phaser.Input.Keyboard.JustDown(this.keys.E) ||
      Phaser.Input.Keyboard.JustDown(this.keys.ENTER) ||
      Phaser.Input.Keyboard.JustDown(this.cursors.space);
    this.interactQueued = false;

    if (pressed && target) {
      this.handleInteraction(target.id);
      this.resetInactivityTimer();
    }

    this.checkInactivity();
  }

  private fireTrigger(trigger: TriggerDef) {
    if (trigger.id === "ch1-gut") {
      this.runDialogue("ch1-gut", () => {
        this.setInteractableActive("ch1-ask", true);
        this.updateHint("Pregúntale al encargado si están contratando.");
      });
      return;
    }
    if (trigger.id === "ch3-locker") {
      this.runDialogue("ch3-locker", () => {
        this.unlockMemory("m-locker");
        this.setInteractableActive("ch3-friend", true);
        this.updateHint("Habla con tu compañero en el comedor.");
        this.moveNairinToComedor();
      });
    }
  }

  private isPlayerMoving(): boolean {
    return (
      this.cursors.left.isDown ||
      this.cursors.right.isDown ||
      this.cursors.up.isDown ||
      this.cursors.down.isDown ||
      this.keys.A.isDown ||
      this.keys.D.isDown ||
      this.keys.W.isDown ||
      this.keys.S.isDown ||
      getTouchVector().x !== 0 ||
      getTouchVector().y !== 0
    );
  }

  private resetInactivityTimer() {
    if (this.inactivityTimer !== null) {
      this.inactivityTimer.remove();
      this.inactivityTimer = null;
    }
    useUIStore.getState().clearTip();
    this.lastActionTime = this.time.now;
  }

  private startInactivityTimer() {
    if (this.inactivityTimer !== null) return;
    useUIStore.getState().clearTip();
    this.lastActionTime = this.time.now;
    this.inactivityTimer = this.time.delayedCall(18000, () => {
      this.showInactivityTip();
    });
  }

  private showInactivityTip() {
    const tip = this.getContextualTip();
    if (tip) {
      useUIStore.getState().showTip(tip);
    }
  }

  private getContextualTip(): string | null {
    const activeInteractable = this.interactables.find((i) => i.active);
    
    if (this.chapterId === "prologue") {
      if (activeInteractable?.id === "prologue-exit") return "Tip: Acércate a la puerta y pulsa E para salir.";
      if (activeInteractable?.id === "prologue-desk") return "Tip: Explora tu escritorio para recordar tu pasado.";
      if (activeInteractable?.id === "prologue-suitcase") return "Tip: Revisa la maleta para pensar en tu regreso.";
      return "Tip: Explora la habitación y encuentra algo interesante para interactuar.";
    }
    
    if (this.chapterId === "ch1") {
      if (activeInteractable?.id === "ch1-ask") return "Tip: Acércate al encargado y pregúntale por el trabajo.";
      if (activeInteractable?.id === "ch1-meet") return "Tip: Espera a que Nairin llegue...";
      return "Tip: Camina hacia el Office Depot y busca al encargado.";
    }
    
    if (this.chapterId === "ch2") {
      if (activeInteractable?.id === "ch2-photo") return "Tip: Mira la foto de Nairin en la pared.";
      if (activeInteractable?.id === "ch2-papers") return "Tip: Recoge los papeles del piso.";
      if (activeInteractable?.id === "ch2-nairin") return "Tip: Habla con Nairin en servicentro.";
      if (activeInteractable?.id === "ch2-gaze") return "Tip: No la mires tanto... o sí, hazlo una vez más.";
      if (activeInteractable?.id === "ch2-exit") return "Tip: Ve a la salida cuando estés listo.";
      return "Tip: Explora el piso y servicentro. Algo te está esperando.";
    }
    
    if (this.chapterId === "ch3") {
      if (activeInteractable?.id === "ch3-locker") return "Tip: Acércate a los lockers y habla con Nairin.";
      if (activeInteractable?.id === "ch3-friend") return "Tip: Tu compañero tiene un consejo para ti.";
      return "Tip: Camina hacia los lockers o busca a tu amigo en el comedor.";
    }
    
    if (this.chapterId === "ch4") {
      if (activeInteractable?.id === "ch4-radio") return "Tip: Pon las canciones favoritas de Nairin.";
      if (activeInteractable?.id === "ch4-friend") return "Tip: Habla con tu amigo antes de entrar al cine.";
      if (activeInteractable?.id === "ch4-tickets") return "Tip: Compra las entradas y los combos.";
      if (activeInteractable?.id === "ch4-movie") return "Tip: Disfruta la película junto a Nairin.";
      if (activeInteractable?.id === "ch4-photo") return "Tip: Tómate fotos con Nairin afuera del cine.";
      if (activeInteractable?.id === "ch4-return") return "Tip: Lleva a Nairin a su casa.";
      if (activeInteractable?.id === "ch4-reels") return "Tip: Mándale reels para seguir platicando.";
      return "Tip: Sigue la ruta de la cita perfecta. ¡Todo saldrá bien!";
    }
    
    if (this.chapterId === "ch5") {
      if (activeInteractable?.id === "ch5-vent") return "Tip: Escucha a Nairin con atención.";
      if (activeInteractable?.id === "ch5-confess") return "Tip: Es el momento de decirle lo que sientes.";
      if (activeInteractable?.id === "ch5-invite") return "Tip: Invítala a salir en los horarios de comida.";
      return "Tip: Nairin tiene algo importante que decirte. Acércate a ella.";
    }
    
    return "Tip: Explora y busca algo con un ícono brillante para interactuar.";
  }

  private checkInactivity() {
    if (this.inactivityTimer !== null) return;
    if (this.sequenceActive || this.chapterCompleteScheduled) return;
    
    const timeSinceAction = this.time.now - this.lastActionTime;
    if (timeSinceAction > 18000 && !useUIStore.getState().tip) {
      this.showInactivityTip();
    }
  }

  private handleInteraction(id: string) {
    if (id === "prologue-desk") {
      this.runDialogue("prologue-desk", () => this.unlockMemory("m-dream"));
      return;
    }
    if (id === "prologue-bed") {
      this.runDialogue("prologue-bed");
      return;
    }
    if (id === "prologue-suitcase") {
      this.runDialogue("prologue-suitcase", () => this.unlockMemory("m-return"));
      return;
    }
    if (id === "prologue-window") {
      this.runDialogue("prologue-window");
      return;
    }
    if (id === "prologue-exit") {
      this.runDialogue("prologue-exit", () => this.finishChapter("prologue"));
      return;
    }

    if (id === "ch1-ask") {
      this.setInteractableActive("ch1-ask", false);
      this.runDialogue("ch1-ask", () => this.playCh1Arrival());
      return;
    }

    if (id === "ch2-photo") {
      this.runDialogue("ch2-photo", () => this.unlockMemory("m-photo"));
      return;
    }
    if (id === "ch2-papers") {
      this.runDialogue("ch2-papers-pick", () => {
        this.papersPicked = true;
        this.propImages.get("papers")?.setVisible(false);
        this.setInteractableActive("ch2-papers", false);
        this.updateHint("Lleva los papeles con Nairin, en servicentro.");
      });
      return;
    }
    if (id === "ch2-nairin") {
      if (!this.papersPicked) {
        this.runDialogue("ch2-busy");
        return;
      }
      if (!this.flags.has("ch2-trash")) {
        this.runDialogue("ch2-trash", () => {
          this.flags.add("ch2-trash");
          this.setInteractableActive("ch2-nairin", false);
          this.unlockMemory("m-trash");
          this.updateHint("Ya es hora de irte. Acércate a la salida.");
        });
        return;
      }
      this.runDialogue("ch2-busy");
      return;
    }
    if (id === "ch2-gaze") {
      this.gazeCount = Math.min(this.gazeCount + 1, 3);
      this.runDialogue(`ch2-glance-${this.gazeCount}`, () => {
        if (this.gazeCount >= 3) this.unlockMemory("m-glance");
      });
      return;
    }
    if (id === "ch2-exit") {
      if (!this.flags.has("ch2-trash")) {
        this.runDialogue(this.papersPicked ? "ch2-notyet" : "ch2-notyet-nopapers");
        return;
      }
      this.runDialogue("ch2-smile", () => {
        this.unlockMemory("m-smile");
        this.finishChapter("ch2");
      });
      return;
    }

    if (id === "ch3-friend") {
      if (!this.flags.has("ch3-instagram")) {
        this.runDialogue("ch3-instagram", () => {
          this.flags.add("ch3-instagram");
          this.unlockMemory("m-instagram");
          this.updateHint("Menciona el cine en la plática con tu compañero.");
        });
        return;
      }
      this.runDialogue("ch3-cine", () => {
        this.unlockMemory("m-movie");
        this.finishChapter("ch3");
      });
      return;
    }

    if (id === "ch4-radio") {
      this.setInteractableActive("ch4-radio", false);
      this.runDialogue("ch4-playlist", () => {
        this.unlockMemory("m-playlist");
        this.setInteractableActive("ch4-friend", true);
        this.updateHint("Acércate a tu compañero junto al coche.");
      });
      return;
    }
    if (id === "ch4-friend") {
      this.setInteractableActive("ch4-friend", false);
      this.runDialogue("ch4-friend", () => {
        this.setInteractableActive("ch4-tickets", true);
        this.updateHint("Acércate a la taquilla del cine.");
      });
      return;
    }
    if (id === "ch4-tickets") {
      this.setInteractableActive("ch4-tickets", false);
      this.runDialogue("ch4-tickets", () => {
        this.setInteractableActive("ch4-movie", true);
        this.updateHint("Entra a la función de Spider-Man.");
      });
      return;
    }
    if (id === "ch4-movie") {
      this.setInteractableActive("ch4-movie", false);
      this.runDialogue("ch4-movie", () => {
        this.unlockMemory("m-cinema");
        this.setInteractableActive("ch4-photo", true);
        this.updateHint("Sal y toma una foto de recuerdo.");
      });
      return;
    }
    if (id === "ch4-photo") {
      this.setInteractableActive("ch4-photo", false);
      this.runDialogue("ch4-photo", () => {
        this.unlockMemory("m-photo-cine");
        this.setInteractableActive("ch4-return", true);
        this.updateHint("Vuelvan al coche para ir a casa.");
      });
      return;
    }
    if (id === "ch4-return") {
      this.setInteractableActive("ch4-return", false);
      this.runDialogue("ch4-ridehome", () => {
        this.unlockMemory("m-reversa");
        this.setInteractableActive("ch4-reels", true);
        this.updateHint("Mándale reels a Nairin desde el celular.");
      });
      return;
    }
    if (id === "ch4-reels") {
      this.setInteractableActive("ch4-reels", false);
      this.runDialogue("ch4-reels", () => {
        this.unlockMemory("m-reels");
        this.finishChapter("ch4");
      });
      return;
    }

    if (id === "ch5-vent") {
      this.setInteractableActive("ch5-vent", false);
      this.playCh5Vent();
      return;
    }
    if (id === "ch5-confess") {
      this.setInteractableActive("ch5-confess", false);
      this.playCh5Confession();
      return;
    }
    if (id === "ch5-invite") {
      this.setInteractableActive("ch5-invite", false);
      this.playCh5Invite();
      return;
    }
  }

  private startCh1Traffic() {
    const carLeft = this.propImages.get("car");
    const carRight = Array.from(this.propImages.values()).find(
      (img) => img.texture.key === "prop-car",
    );

    if (carLeft) {
      const startX = tileCenterX(2);
      const endX = VIEW_W + 56;
      const y = WORLD_Y + 10 * TILE + TILE / 2;
      carLeft.setPosition(startX, y);
      this.tweens.add({
        targets: carLeft,
        x: endX,
        duration: 8000,
        delay: 2000,
        ease: "Linear",
        repeat: -1,
        yoyo: false,
        onUpdate: () => {
          carLeft.setDepth(y + TILE - 4);
        },
      });
    }

    if (carRight) {
      const startX = tileCenterX(28);
      const endX = -56;
      const y = WORLD_Y + 11 * TILE + TILE / 2;
      carRight.setPosition(startX, y);
      this.tweens.add({
        targets: carRight,
        x: endX,
        duration: 9000,
        delay: 500,
        ease: "Linear",
        repeat: -1,
        yoyo: false,
        onUpdate: () => {
          carRight.setDepth(y + TILE - 4);
        },
      });
    }
  }

  private playCh1Arrival() {
    const nairin = this.npcs.get("nairin");
    const coworker = this.npcs.get("coworker");
    if (!nairin || !coworker) {
      this.runDialogue("ch1-meet", () => {
        this.unlockMemory("m-gut");
        this.finishChapter("ch1");
      });
      return;
    }
    this.sequenceActive = true;
    this.updateHint("Alguien llega al Office Depot...");
    const y = tileFootY(4);
    const startX = VIEW_W + 56;
    nairin.setVisible(true).setPosition(startX, y).setDepth(y);
    coworker.setVisible(true).setPosition(startX + 36, y).setDepth(y);
    let arrived = 0;
    const onArrived = () => {
      arrived += 1;
      if (arrived < 2) return;
      this.sequenceActive = false;
      this.startInactivityTimer();
      this.runDialogue("ch1-meet", () => {
        this.unlockMemory("m-gut");
        this.finishChapter("ch1");
      });
    };
    this.walkNpcAlong("nairin", nairin, [{ x: tileCenterX(16), y }], 230, "left", onArrived);
    this.walkNpcAlong("coworker", coworker, [{ x: tileCenterX(17), y }], 230, "left", onArrived);
  }

  private moveNairinToComedor() {
    const nairin = this.npcs.get("nairin");
    if (!nairin) return;
    this.sequenceActive = true;
    this.updateHint("Nairin se dirige al comedor...");
    const y = tileFootY(6);
    this.walkNpcAlong(
      "nairin",
      nairin,
      [
        { x: tileCenterX(9), y },
        { x: tileCenterX(22), y },
      ],
      165,
      "left",
      () => {
        this.sequenceActive = false;
        this.startInactivityTimer();
        this.updateHint("Habla con tu compañero en el comedor.");
      },
    );
  }

  private playCh5Vent() {
    const nairin = this.npcs.get("nairin");
    if (!nairin) return;

    this.sequenceActive = true;
    this.player.setVelocity(0, 0);

    const playerX = tileCenterX(17);
    const playerY = tileFootY(6);

    this.player.setPosition(playerX, playerY);
    this.player.setFrame(`hiram-right-0`);
    this.facing = "right";

    nairin.setPosition(tileCenterX(22), tileFootY(6));
    nairin.setFrame("nairin-left-0");

    this.runDialogue("ch5-vent", () => {
      this.unlockMemory("m-advice");
      this.sequenceActive = false;
      this.startInactivityTimer();
      this.setInteractableActive("ch5-confess", true);
      this.updateHint("Escríbele un mensaje a Nairin.");
    });
  }

  private playCh5Confession() {
    const nairin = this.npcs.get("nairin");
    const friend = this.npcs.get("friend");
    if (!nairin || !friend) return;

    this.sequenceActive = true;
    this.player.setVelocity(0, 0);

    const playerX = tileCenterX(18);
    const playerY = tileFootY(6);
    const nairinStartX = tileCenterX(22);
    const nairinStartY = tileFootY(6);

    this.player.setPosition(playerX, playerY);
    this.player.setFrame(`hiram-left-0`);
    this.facing = "left";

    nairin.setPosition(nairinStartX, nairinStartY);
    nairin.setFrame("nairin-right-0");
    friend.setVisible(false);

    this.runDialogue("ch5-confess", () => {
      this.unlockMemory("m-confession");
      this.sequenceActive = false;
      this.startInactivityTimer();
      this.setInteractableActive("ch5-confess", false);
      this.setInteractableActive("ch5-invite", true);
      this.updateHint("El momento perfecto está por llegar...");
    });
  }

  private playCh5Invite() {
    const nairin = this.npcs.get("nairin");
    if (!nairin) return;

    this.sequenceActive = true;
    this.player.setVelocity(0, 0);

    this.player.setPosition(tileCenterX(20), tileFootY(6));
    this.player.setFrame(`hiram-right-0`);
    this.facing = "right";

    nairin.setPosition(tileCenterX(22), tileFootY(6));
    nairin.setFrame("nairin-left-0");

    this.time.delayedCall(500, () => {
      this.runDialogue("ch5-invite", () => {
        this.unlockMemory("m-dates");
        this.finishChapter("ch5");
      });
    });
  }

  private walkNpcAlong(
    id: string,
    sprite: Phaser.GameObjects.Sprite,
    points: { x: number; y: number }[],
    speed: number,
    finalFacing: CharacterDir,
    onDone?: () => void,
  ) {
    const prefix = this.npcKinds.get(id) ?? id;
    const step = (index: number) => {
      const point = points[index];
      if (!point) {
        sprite.setTexture(`${prefix}-${finalFacing}-0`);
        sprite.setDepth(sprite.y);
        onDone?.();
        return;
      }
      const dx = point.x - sprite.x;
      const dy = point.y - sprite.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 1) {
        step(index + 1);
        return;
      }
      const dir: CharacterDir =
        Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? "left" : "right") : dy < 0 ? "up" : "down";
      const startTime = this.time.now;
      sprite.setTexture(`${prefix}-${dir}-0`);
      this.tweens.add({
        targets: sprite,
        x: point.x,
        y: point.y,
        duration: Math.max(80, (distance / speed) * 1000),
        ease: "Linear",
        onUpdate: () => {
          const frame = Math.floor((this.time.now - startTime) / 140) % 2;
          sprite.setTexture(`${prefix}-${dir}-${frame}`);
          sprite.setDepth(sprite.y);
        },
        onComplete: () => step(index + 1),
      });
    };
    step(0);
  }

  private finishChapter(id: ChapterId) {
    if (this.chapterCompleteScheduled) return;
    this.chapterCompleteScheduled = true;
    this.sequenceActive = true;
    this.showIdlePose();
    this.clearPrompt();
    useGameStore.getState().completeChapter(id);
    audio.sfx("confirm");
    const label = CHAPTERS[id].label;
    this.updateHint(`${label} completado.`);
    this.time.delayedCall(550, () => {
      useUIStore.getState().showChapterComplete(id);
    });
  }
}
