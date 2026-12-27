// Cargo: every crate opens, and a phone with the real app rises out of it.
import * as THREE from "three";
import { makePhone } from "./helpers";
import { back, clamp, lerp, smooth } from "./math";

export function makeCargo(ship: THREE.Group, crates: THREE.Group[], maps: THREE.Texture[][]) {
  const { group: ph, screen: scr } = makePhone(maps[0][0]);
  ph.visible = false;
  ship.add(ph);
  const st = crates.map(() => 0),
    stage = new THREE.Vector3(1.5, 1.12, 2.35),
    S = 0.9;
  let sel = -1,
    view = 0,
    rise = 0,
    shown = 0,
    turn = 0;
  return {
    phone: ph,
    get selected() {
      return sel;
    },
    get view() {
      return view;
    },
    /** Brings crate i forward. v picks one of its screens. */
    pick(i: number, v = 0) {
      if (i === sel && v === view) return;
      if (i === sel) turn = 1;
      sel = i;
      view = v;
    },
    /** live: the crates may move. yaw: turns them to the camera. clear: from 0 to 1, takes them off the deck. */
    step(t: number, dt: number, live: boolean, yaw: number, clear: number) {
      crates.forEach((c, i) => {
        const on = live && i === sel ? 1 : 0;
        const hold = i === shown && rise > 0.25 && !on;
        st[i] = hold ? st[i] : clamp(st[i] + Math.sign(on - st[i]) * dt * 1.7);
        const k = smooth(st[i]),
          h = c.userData.home,
          s = lerp(c.userData.s, S, k);
        c.position.set(
          lerp(h.p.x, stage.x, k),
          lerp(h.p.y, stage.y, k) +
            Math.sin(k * Math.PI) * 0.7 +
            (c.userData.drop || 0) +
            k * Math.sin(t * 1.3) * 0.02,
          lerp(h.p.z, stage.z, k),
        );
        c.rotation.y = lerp(h.ry, yaw, k);
        c.scale.setScalar(s * Math.max(1 - smooth(clamp(clear * 1.7 - i * 0.05)), 0.0001));
        const open = i === shown ? clamp(rise * 3) : 0;
        c.userData.lid.rotation.x = -smooth(open) * 2.1;
      });
      const ready = st[sel] > 0.97,
        go = live && ready && shown === sel ? 1 : 0;
      rise = clamp(rise + Math.sign(go - rise) * dt * (go ? 1.35 : 2.6));
      if (rise <= 0.001) shown = sel;
      const m = maps[shown][Math.min(view, maps[shown].length - 1)];
      if (rise < 0.02) scr.material.map = m;
      else if (scr.material.map !== m && shown === sel) {
        turn = Math.max(turn, 0.01);
        if (turn >= 0.5) scr.material.map = m;
      }
      if (turn > 0) {
        turn += dt * 1.7;
        if (turn >= 1.01) {
          turn = 0;
          scr.material.map = m;
        }
      }
      const e = go || rise > 0.5 ? back(rise) : smooth(rise),
        p = crates[shown].position;
      ph.visible = rise > 0.01;
      ph.scale.setScalar(lerp(0.2, 0.5, smooth(rise)));
      ph.position.set(
        p.x,
        p.y + lerp(-0.05, 1.42, e) + Math.sin(t * 1.3 + 0.5) * 0.02 * rise,
        p.z + lerp(0, 0.12, rise),
      );
      ph.rotation.set(
        -0.03,
        yaw +
          Math.sin(t * 0.8) * 0.07 +
          (1 - rise) * 2.4 +
          (turn > 0 ? smooth(clamp(turn)) * Math.PI * 2 : 0),
        0,
      );
    },
  };
}
