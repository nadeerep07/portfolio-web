// The visitor's own crate, hanging from a crane. Its label is written as they choose.
import * as THREE from "three";
import type { Fonts, Point } from "./helpers";
import { damp } from "./math";
import { crate, tubeGeo } from "./ship";

export function makeOwnCrate(fonts: Fonts) {
  const g = new THREE.Group(),
    c = document.createElement("canvas");
  c.width = c.height = 768;
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  const x = c.getContext("2d")!;
  const box = crate(1.75);
  g.add(box);
  const lm = new THREE.MeshStandardMaterial({
      map: t,
      transparent: true,
      roughness: 0.8,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    }),
    lab = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.74), lm);
  lab.position.set(0, -0.035, 0.474);
  box.add(lab);
  const hang = new THREE.MeshStandardMaterial({ color: "#d8bd86", roughness: 0.9 }),
    drop = new THREE.Group();
  g.add(drop);
  for (const [a, z] of [
    [-0.8, -0.8],
    [0.8, -0.8],
    [-0.8, 0.8],
    [0.8, 0.8],
  ])
    drop.add(
      new THREE.Mesh(
        tubeGeo(
          [
            [a, 0.86, z],
            [a * 0.5, 1.42, z * 0.5],
            [0, 1.86, 0],
          ] as Point[],
          0.022,
          14,
          6,
        ),
        hang,
      ),
    );
  const rope = new THREE.Mesh(
    tubeGeo(
      [
        [0, 1.86, 0],
        [0, 4, 0],
        [0, 7, 0],
      ],
      0.03,
      8,
      8,
    ),
    hang,
  );
  drop.add(rope);
  const hook = new THREE.Mesh(
    new THREE.TorusGeometry(0.12, 0.035, 10, 24),
    new THREE.MeshStandardMaterial({ color: "#33454a", roughness: 0.4, metalness: 0.5 }),
  );
  hook.position.y = 1.93;
  drop.add(hook);
  g.traverse((o) => {
    o.castShadow = true;
  });
  lab.castShadow = false;
  const ink = "#3a1d0b",
    fit = (s: string, max: number, size: number, face: string) => {
      do {
        x.font = `400 ${size}px ${face}`;
        if (x.measureText(s).width <= max) break;
        size -= 4;
      } while (size > 30);
      return size;
    };
  function draw(name: string, needs: string[], when: string) {
    x.clearRect(0, 0, 768, 768);
    x.fillStyle = "#fbe9c4";
    x.fillRect(4, 14, 758, 742);
    x.fillStyle = "rgba(140,92,44,.16)";
    for (let i = 0; i < 26; i++) x.fillRect((i * 173) % 700, 30 + ((i * 97) % 700), 40 + ((i * 31) % 90), 3);
    x.fillStyle = "rgba(120,70,30,.3)";
    for (let i = 1; i < 5; i++) x.fillRect(4, 14 + i * 148, 758, 3);
    x.fillStyle = ink;
    x.textAlign = "left";
    const F = fonts.display,
      G = fonts.body,
      words = (name || "Your project").split(" "),
      lines = [""];
    x.font = `400 118px ${F}`;
    for (const w of words) {
      const last = lines[lines.length - 1],
        k = last ? last + " " + w : w;
      if (last && x.measureText(k).width > 660 && lines.length < 2) lines.push(w);
      else lines[lines.length - 1] = k;
    }
    let y = 150;
    for (const l of lines) {
      const s = fit(l, 672, 118, F);
      x.fillText(l, 48, y);
      y += s * 0.92;
    }
    y -= 40;
    x.fillRect(48, y, 672, 9);
    y += 78;
    x.font = `640 50px ${G}`;
    for (const n of needs) {
      x.strokeStyle = ink;
      x.lineWidth = 7;
      x.lineCap = x.lineJoin = "round";
      x.beginPath();
      x.moveTo(52, y - 16);
      x.lineTo(66, y - 2);
      x.lineTo(92, y - 36);
      x.stroke();
      x.fillText(n, 116, y);
      y += 62;
    }
    x.font = `560 40px ${G}`;
    x.fillText("From Kozhikode", 48, 694);
    x.textAlign = "right";
    x.fillText(when, 720, 694);
    x.save();
    x.translate(640, 590);
    x.rotate(-0.06);
    x.lineWidth = 7;
    x.strokeStyle = "#b5291c";
    x.beginPath();
    x.arc(0, 0, 62, 0, 7);
    x.stroke();
    x.fillStyle = "#b5291c";
    x.textAlign = "center";
    x.font = `760 27px ${G}`;
    x.fillText("ROOM", 0, -2);
    x.fillText("FOR ONE", 0, 28);
    x.restore();
    t.needsUpdate = true;
  }
  let sw = 0,
    v = 0,
    load = 0,
    want = 0;
  return {
    group: g,
    box,
    rope,
    draw,
    /** Sets the crate swinging. */
    bump(f = 1) {
      v += 0.55 * f;
    },
    /** Lowers it on board for a moment. */
    load() {
      want = 1;
      setTimeout(() => {
        want = 0;
      }, 2600);
    },
    step(T: number, dt: number) {
      v += (-sw * 9 - v * 0.9) * dt;
      sw += v * dt;
      load = damp(load, want, want ? 3.2 : 1.6, dt);
      g.rotation.z = (sw * 0.16 + Math.sin(T * 0.9) * 0.035) * (1 - load);
      g.rotation.x = Math.sin(T * 0.7) * 0.018 * (1 - load);
      return load;
    },
  };
}
