type SfxKind = "blip" | "confirm" | "memory" | "open";

const CHORDS: number[][] = [
  [261.63, 329.63, 392.0, 493.88],
  [220.0, 261.63, 329.63, 392.0],
  [174.61, 220.0, 261.63, 329.63],
  [196.0, 246.94, 293.66, 329.63],
];

const BASS: number[] = [130.81, 110.0, 87.31, 98.0];
const PATTERN = [0, 1, 2, 3, 2, 1, 2, 1];

class AudioEngine {
  private ctx: AudioContext | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private timer: number | null = null;
  private nextTime = 0;
  private step = 0;
  private unlocked = false;
  private musicOn = true;
  private sfxOn = true;

  private ensure(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      this.ctx = new Ctor();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.5;
      this.sfxGain.gain.value = 0.6;
      this.musicGain.connect(this.ctx.destination);
      this.sfxGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  unlock() {
    this.unlocked = true;
    const ctx = this.ensure();
    if (!ctx) return;
    if (this.musicOn) this.startMusic();
  }

  configure(musicOn: boolean, sfxOn: boolean) {
    this.musicOn = musicOn;
    this.sfxOn = sfxOn;
    if (!musicOn) {
      this.stopMusic();
    } else if (this.unlocked) {
      this.startMusic();
    }
  }

  private startMusic() {
    const ctx = this.ensure();
    if (!ctx || this.timer !== null) return;
    this.nextTime = ctx.currentTime + 0.12;
    this.timer = window.setInterval(() => this.schedule(), 180);
    this.schedule();
  }

  private stopMusic() {
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
  }

  private note(
    freq: number,
    start: number,
    duration: number,
    volume: number,
    type: OscillatorType,
    destination: GainNode | null,
  ) {
    const ctx = this.ctx;
    if (!ctx || !destination) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(destination);
    osc.start(start);
    osc.stop(start + duration + 0.03);
  }

  private schedule() {
    const ctx = this.ctx;
    if (!ctx || !this.musicGain) return;
    if (!this.musicOn) return;
    while (this.nextTime < ctx.currentTime + 0.5) {
      const index = this.step;
      const chordIndex = Math.floor(index / 8) % CHORDS.length;
      const inChord = index % 8;
      const chord = CHORDS[chordIndex];
      const pattern = PATTERN[inChord];
      const noteFreq = chord[pattern] * 2;
      this.note(noteFreq, this.nextTime, 0.42, 0.07, "triangle", this.musicGain);
      if (inChord === 0) {
        this.note(BASS[chordIndex], this.nextTime, 1.6, 0.1, "sine", this.musicGain);
      }
      this.nextTime += 0.31;
      this.step += 1;
    }
  }

  sfx(kind: SfxKind) {
    if (!this.sfxOn) return;
    const ctx = this.ensure();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime + 0.01;
    if (kind === "blip") {
      this.note(523.25, now, 0.06, 0.1, "square", this.sfxGain);
    } else if (kind === "open") {
      this.note(392.0, now, 0.09, 0.07, "triangle", this.sfxGain);
    } else if (kind === "confirm") {
      this.note(659.25, now, 0.09, 0.09, "triangle", this.sfxGain);
      this.note(880.0, now + 0.08, 0.12, 0.08, "triangle", this.sfxGain);
    } else if (kind === "memory") {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        this.note(freq, now + i * 0.09, 0.2, 0.08, "triangle", this.sfxGain);
      });
    }
  }
}

export const audio = new AudioEngine();
