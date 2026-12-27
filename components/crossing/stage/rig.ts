// The camera. Every scene names its subject, and the part of the screen that the subject should fill.
import * as THREE from "three";
import { clamp, lerp } from "./math";

/** Scene numbers, in the order of SCENES in content.ts. */
export const SCENE = {
  home: 0,
  about: 1,
  build: 2,
  apps: 3,
  stack: 4,
  open: 5,
  tools: 6,
  work: 7,
  start: 8,
} as const;
const LAST = SCENE.start;

/** Half the height of the view at a distance of 1. */
const TAN = Math.tan(THREE.MathUtils.degToRad(15));

interface Shot {
  /** Angle round the ship, and pitch. Up is positive. */
  turn: number;
  pitch: number;
  /** The middle of the subject, its width and its height. */
  at: [number, number, number];
  w: number;
  h: number;
  /** Where the subject goes on the screen, from 0 to 1: left, right, top, bottom. */
  area: [number, number, number, number];
  /** On narrow screens the subject may run this far under the text above and below it. */
  over?: [number, number];
  /**
   * The size of the sun. Wide screens: its radius as an angle. Narrow screens: a share of the gap between
   * the texts, so that the sun stays clear of them on every phone.
   */
  sun: number;
  /** Where the sun rises and sets, from -1, the left edge, to 1. */
  path?: [number, number];
  /** The moon stays above this height, from -1 to 1, where it would come close to the light text. */
  moon?: number;
  /** How much the camera moves along with the ship, from 0 to 1. */
  lock: number;
  /** How far a drag to the left can turn the view, where the ship would come to lie behind the text. */
  reach?: number;
}

// prettier-ignore
const WIDE: Shot[] = [
  { turn: 0.32, pitch: 0.049, at: [0.42, 2.8, 0], w: 7, h: 6.7, area: [0.44, 0.975, 0.03, 0.83], sun: 0.115, lock: 0 },
  { turn: 0.12, pitch: 0.075, at: [-2.22, 1.5, 0.7], w: 1.5, h: 1.2, area: [0.47, 0.95, 0.12, 0.78], sun: 0.07, path: [-0.04, 0], moon: 0.52, lock: 1, reach: 0.2 },
  { turn: 0.46, pitch: 0.06, at: [0.25, 2.5, 0], w: 7.6, h: 5.4, area: [0.44, 1, 0.1, 0.84], sun: 0.085, lock: 0 },
  { turn: 0.62, pitch: 0.03, at: [1.5, 1.85, 2.35], w: 2.2, h: 2.75, area: [0.5, 0.93, 0.13, 0.83], sun: 0.155, lock: 0.8, reach: 0.3 },
  { turn: 0, pitch: -0.075, at: [-0.42, 0.1, 0], w: 5.6, h: 3.7, area: [0.36, 1, 0.1, 0.87], sun: 0.07, lock: 1 },
  { turn: 0.5, pitch: 0.06, at: [0.92, 1.5, 3.1], w: 4.15, h: 3.05, area: [0.5, 0.99, 0.12, 0.87], sun: 0.12, lock: 0, reach: 0.3 },
  { turn: -0.24, pitch: 0.15, at: [0.65, 3.05, 0.4], w: 4.6, h: 3.9, area: [0.45, 0.985, 0.12, 0.86], sun: 0.2, lock: 0.9 },
  { turn: 0.3, pitch: -0.86, at: [1.9, 0.3, -0.3], w: 10.6, h: 10.2, area: [0.5, 0.95, 0.13, 0.82], sun: 0.1, lock: 0 },
  { turn: -0.2, pitch: 0.1, at: [0.95, 3.95, 1.5], w: 2.1, h: 2.7, area: [0.54, 0.94, 0.1, 0.8], sun: 0.13, path: [0.08, 0.16], lock: 0.5 },
];

// prettier-ignore
const NARROW: Shot[] = [
  { turn: 0.32, pitch: 0.049, at: [0.3, 2.5, 0], w: 7.9, h: 6.2, area: [0, 1, 0.3, 0.84], over: [0.015, 0.05], sun: 0.36, lock: 0 },
  { turn: 0.12, pitch: 0.075, at: [-2.22, 1.6, 0.7], w: 1.24, h: 1.26, area: [0.02, 0.98, 0.38, 0.8], over: [-0.02, 0.01], sun: 0.2, lock: 1 },
  { turn: 0.46, pitch: 0.06, at: [0.35, 2.6, 0], w: 7.4, h: 6.4, area: [0, 1, 0.42, 0.84], over: [-0.005, -0.01], sun: 0.3, lock: 0 },
  { turn: 0.62, pitch: 0.03, at: [1.5, 2.06, 2.35], w: 2.2, h: 3.1, area: [0.08, 0.92, 0.3, 0.72], over: [0.012, 0], sun: 0.5, lock: 0.8 },
  { turn: 0, pitch: -0.075, at: [-0.42, 0.1, 0], w: 4.5, h: 4, area: [0, 1, 0.34, 0.72], over: [0.02, 0], sun: 0.24, lock: 1 },
  { turn: 0.5, pitch: 0.06, at: [0.55, 1.42, 3.1], w: 3.7, h: 3, area: [0.02, 0.98, 0.4, 0.8], over: [0.005, 0.02], sun: 0.34, lock: 0 },
  { turn: -0.24, pitch: 0.15, at: [0.72, 3.25, 0.4], w: 4.5, h: 4.75, area: [0.02, 0.98, 0.31, 0.86], over: [0.045, 0], sun: 0.55, lock: 0.9 },
  { turn: -0.35, pitch: -0.98, at: [1.15, 0.3, -0.95], w: 17, h: 7, area: [0.03, 0.97, 0.2, 0.5], over: [0.05, -0.03], sun: 0.3, lock: 0 },
  { turn: -0.2, pitch: 0.1, at: [0.95, 4.22, 1.5], w: 2.5, h: 3.5, area: [0.12, 0.88, 0.5, 0.82], over: [0.006, 0.05], sun: 0.4, lock: 0.5 },
];

/**
 * Under way the camera steps back to show the whole ship and its wake. It turns no further than this,
 * so that the ship always sails to the right.
 */
const CRUISE = {
  wide: { pitch: 0.025, at: [-0.55, 2.1, 0], w: 10.4, h: 7.4, area: [0.37, 1, 0.06, 0.86] },
  narrow: { pitch: -0.055, at: [-0.15, 2.55, 0], w: 8.4, h: 6.9 },
};
const TURNS = [0.2, 0.46];

/** A shot worked out for the present screen. */
type Framing = Record<
  "turn" | "pitch" | "x" | "y" | "z" | "size" | "right" | "up" | "lock" | "reach",
  number
>;

export function makeRig(camera: THREE.PerspectiveCamera) {
  let narrow = false;
  let aspect = 1;
  const forward = new THREE.Vector3();
  const right = new THREE.Vector3();
  const up = new THREE.Vector3();
  const place = new THREE.Vector3();
  const moved = new THREE.Vector3();

  const look = (turn: number, pitch: number) => {
    forward.set(-Math.sin(turn) * Math.cos(pitch), Math.sin(pitch), -Math.cos(turn) * Math.cos(pitch));
    right.set(Math.cos(turn), 0, -Math.sin(turn));
    up.crossVectors(right, forward);
  };

  const shot = (scene: number) => (narrow ? NARROW : WIDE)[Math.min(scene, LAST)];

  const frame = (
    turn: number,
    { pitch, at, w, h }: Pick<Shot, "pitch" | "w" | "h"> & { at: number[] },
    [left, end, top, bottom]: number[],
    lock: number,
    reach: number,
  ): Framing => ({
    turn,
    pitch,
    x: at[0],
    y: at[1],
    z: at[2],
    // on a log scale, so that zooming between two shots looks even
    size: Math.log(Math.max(h / (bottom - top), w / ((end - left) * aspect))),
    right: left + end - 1,
    up: 1 - top - bottom,
    lock,
    reach,
  });

  const framing = (scene: number) => {
    const { area, turn, lock, reach = 2 } = shot(scene);
    // the flags hang low on squarer screens, clear of the text beside them
    const square = !narrow && scene === SCENE.tools ? clamp((1.6 - aspect) / 0.3) : 0;
    const [left, end] = area;
    const open = [left, end, lerp(area[2], 0.2, square), lerp(area[3], 0.93, square)];
    return frame(turn, shot(scene), open, lock, reach);
  };

  /** The shot under way, between scene i and the next. */
  const cruising = (i: number, t: number, turn: number) => {
    const angle = clamp(turn, TURNS[0], TURNS[1]);
    if (!narrow) return frame(angle, CRUISE.wide, CRUISE.wide.area, 0, 0.35);
    const [a, b] = [shot(i).area, shot(i + 1).area];
    return frame(angle, CRUISE.narrow, [0, 1, lerp(a[2], b[2], t), lerp(a[3], b[3], t)], 0, 2);
  };

  const mix = (a: Framing, b: Framing, t: number) => {
    const out = { ...a };
    for (const key of Object.keys(out) as (keyof Framing)[]) out[key] = lerp(a[key], b[key], t);
    return out;
  };

  return {
    shot,

    resize(width: number, height: number, isNarrow: boolean) {
      narrow = isNarrow;
      aspect = width / height;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
    },

    /** On narrow screens the subject fills the gap between the text above and the controls below. */
    fit(scene: number, top: number, bottom: number, ease: number) {
      if (!narrow) return;
      const { area, over = [0, 0] } = NARROW[scene];
      const from = top + over[0];
      area[2] = lerp(area[2], from, ease);
      area[3] = lerp(area[3], Math.max(bottom + over[1], from + 0.16), ease);
    },

    /** On narrow screens the camera leans to the rooms that are lit. */
    lean(x: number, ease: number) {
      const { at } = NARROW[SCENE.stack];
      at[0] = lerp(at[0], clamp(x, -1.1, 0.2), ease);
    },

    /** On narrow screens: where the text above the subject ends, between scene i and the next. */
    edge(i: number, t: number) {
      const end = ({ area, over = [0, 0] }: Shot) => area[2] - over[0];
      return lerp(end(shot(i)), end(shot(i + 1)), t);
    },

    /**
     * Sets the direction of the sun, between scene i and the next, and returns its radius as an angle.
     * journey: from 0, where it rises on the left, over noon, where it stands high, to 1, where it sets.
     * night: 1 for the moon, whose glow stays away from the light text.
     */
    sun(i: number, t: number, journey: number, night: number, out: THREE.Vector3) {
      const high = Math.sin(journey * Math.PI);
      const toward = (scene: number, v: THREE.Vector3) => {
        const { turn, pitch, sun, area, path, moon = -1 } = shot(scene);
        const [, , top, bottom] = area;
        const gap = bottom - top;
        const size = lerp(1.1, 0.88, high);
        const radius = size * (narrow ? Math.atan(Math.min(sun * gap, 0.48 * aspect) * 2 * TAN) : sun);
        // On wide screens it rises beside the text. At home the sun comes up behind the stern, where the
        // text is short. The moon and its glow keep away from the light text
        const edge = scene === SCENE.home ? lerp(-0.36, -0.12, night) : -0.12;
        const beside = (radius * lerp(1, 1.55, night)) / (TAN * aspect) + edge;
        const [from, to] =
          path ?? (narrow ? [-0.62, 0.62] : [Math.max(scene === SCENE.home ? -1 : 0.04, beside), 0.88]);
        const horizon = -Math.tan(pitch) / TAN;
        const highest = narrow ? 1 - 2 * (top + 0.24 * gap) : 0.6;
        const height = lerp(horizon + 0.05, Math.max(highest, horizon + 0.2), high);
        look(turn, pitch);
        v.copy(forward)
          .addScaledVector(right, lerp(from, to, journey) * TAN * aspect)
          .addScaledVector(up, lerp(height, Math.max(height, moon), night) * TAN)
          .normalize();
        return radius;
      };
      const radius = lerp(toward(i, out), toward(i + 1, moved), t);
      out.lerp(moved, t).normalize();
      return radius;
    },

    /**
     * Moves the camera. i and f: the scene, and how far it is towards the next. yaw and pitch: the
     * visitor's drag. way: 0 at rest, 1 under full sail. surge: above 0 while the ship gathers speed, so
     * that it runs ahead of the camera for a moment. A wave hides the cuts to and from the map, so the
     * camera jumps there.
     */
    move(
      i: number,
      f: number,
      t: number,
      yaw: number,
      pitch: number,
      way: number,
      surge: number,
      ship: THREE.Matrix4 | null,
      floor: number,
    ) {
      const cut = i === SCENE.tools || i === SCENE.work;
      let now = cut ? framing(f > 0.5 ? i + 1 : i) : mix(framing(i), framing(i + 1), t);
      if (ship && way > 0.001) {
        now = mix(now, cruising(i, t, now.turn), way);
        now.x -= surge * way * 0.9;
      }
      const amount = ship ? lerp(1, 0.55, now.lock) : 0.35;
      const half = Math.exp(now.size) / 2;
      look(now.turn + Math.max(yaw * amount, -now.reach), clamp(now.pitch - pitch * amount, -1.2, 0.5));
      place
        .set(now.x, now.y, now.z)
        .addScaledVector(forward, -half / TAN)
        .addScaledVector(right, -now.right * half * aspect)
        .addScaledVector(up, -now.up * half);
      if (!ship) place.y += floor;
      else {
        if (now.lock > 0.01) {
          place.lerp(moved.copy(place).applyMatrix4(ship), now.lock);
          up.lerp(moved.copy(up).transformDirection(ship), now.lock).normalize();
          forward.lerp(moved.copy(forward).transformDirection(ship), now.lock).normalize();
        }
        place.y = Math.max(place.y, floor);
      }
      camera.position.copy(place);
      camera.up.copy(up);
      camera.lookAt(moved.copy(place).add(forward));
      camera.updateMatrixWorld();
    },
  };
}
