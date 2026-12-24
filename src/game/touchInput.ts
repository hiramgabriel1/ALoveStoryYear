export type TouchDir = "up" | "down" | "left" | "right";

const state: Record<TouchDir, boolean> = {
  up: false,
  down: false,
  left: false,
  right: false,
};

export function setTouchDir(dir: TouchDir, pressed: boolean) {
  state[dir] = pressed;
}

export function resetTouch() {
  state.up = false;
  state.down = false;
  state.left = false;
  state.right = false;
}

export function getTouchVector() {
  return {
    x: (state.right ? 1 : 0) - (state.left ? 1 : 0),
    y: (state.down ? 1 : 0) - (state.up ? 1 : 0),
  };
}
