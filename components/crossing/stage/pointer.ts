import * as THREE from "three";
import { clamp, damp } from "./math";

/**
 * Follows the mouse for a light parallax, and turns the view while the visitor drags.
 * Only presses that start on the empty background count, so text and buttons keep working.
 */
export function trackPointer(
  surface: HTMLElement,
  isBackground: (e: PointerEvent) => boolean,
  onTap: () => void,
) {
  const state = {
    /** Mouse position, smoothed, from -1 to 1. */
    x: 0,
    y: 0,
    yaw: 0,
    pitch: 0,
    down: false,
    /** Pixels travelled since the press, to tell a click from a drag. */
    moved: 0,
    /** True while a mouse is over the background. */
    hovering: false,
    ndc: new THREE.Vector2(9, 9),
  };
  let mouseX = 0,
    mouseY = 0,
    lastX = 0,
    lastY = 0,
    spin = 0,
    tilt = 0;
  const point = (e: PointerEvent) =>
    state.ndc.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);

  const move = (e: PointerEvent) => {
    const mouse = e.pointerType === "mouse";
    if (mouse) {
      mouseX = (e.clientX / innerWidth) * 2 - 1;
      mouseY = (e.clientY / innerHeight) * 2 - 1;
    }
    state.hovering = mouse && isBackground(e);
    point(e);
    if (!state.down) return;
    const dx = e.clientX - lastX,
      dy = e.clientY - lastY;
    spin = dx * 0.0045;
    tilt = mouse ? dy * 0.003 : 0;
    state.yaw += spin;
    state.pitch += tilt;
    state.moved += Math.abs(dx) + Math.abs(dy);
    lastX = e.clientX;
    lastY = e.clientY;
  };
  const press = (e: PointerEvent) => {
    if (!isBackground(e)) return;
    state.down = true;
    state.moved = 0;
    lastX = e.clientX;
    lastY = e.clientY;
    point(e);
  };
  const release = () => {
    state.down = false;
  };
  const lift = () => {
    const tapped = state.down && state.moved <= 7;
    release();
    if (tapped) onTap();
  };

  const listeners = new AbortController();
  const options = { passive: true, signal: listeners.signal };
  addEventListener("pointermove", move, options);
  addEventListener("pointerup", lift, options);
  addEventListener("pointercancel", release, options);
  addEventListener("blur", release, options);
  surface.addEventListener("pointerdown", press, options);

  return {
    state,
    step(dt: number) {
      state.x = damp(state.x, mouseX, 5, dt);
      state.y = damp(state.y, mouseY, 5, dt);
      if (!state.down) {
        // let go: the view drifts on for a moment, then returns
        const fade = dt * 60;
        state.yaw += spin * fade;
        state.pitch += tilt * fade;
        spin *= Math.pow(0.93, fade);
        tilt *= Math.pow(0.9, fade);
        state.yaw = damp(state.yaw, 0, 1.6, dt);
        state.pitch = damp(state.pitch, 0, 1.6, dt);
      }
      state.yaw = clamp(state.yaw, -1.1, 1.1);
      state.pitch = clamp(state.pitch, -0.35, 0.35);
    },
    dispose: () => listeners.abort(),
  };
}
