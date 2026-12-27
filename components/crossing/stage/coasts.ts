import * as THREE from "three";
import { color, mergeGeometries, type Point } from "./helpers";
import { clamp, lerp } from "./math";
import { PAL } from "./palette";
import { tubeGeo } from "./ship";

/** Flat colours for things that are far away. Each has one colour by day, in the evening and at night. */
export function makeFar() {
  const all: { m: THREE.MeshBasicMaterial; d: THREE.Color; k: THREE.Color; n: THREE.Color }[] = [];
  return {
    flat(light: string, late: string, dark: string) {
      const m = new THREE.MeshBasicMaterial({ color: light, side: 2 });
      all.push({ m, d: color(light), k: color(late), n: color(dark) });
      return m;
    },
    /** late: 0 by day, 1 in the evening. night: 1 at night. haze: how much the sky hides. */
    paint(late: number, night: number, haze: number) {
      all.forEach(({ m, d, k, n }) => m.color.copy(d).lerp(k, late).lerp(n, night).lerp(PAL.hor, haze));
    },
    fade(opacity: number) {
      all.forEach(({ m }) => {
        m.opacity = opacity;
        m.transparent = opacity < 1;
      });
    },
  };
}

/** Flat palms. Every one is [x, height, z, how far it leans]. Returns the trunks and the leaves. */
export function palmGeometry(list: Point[]): [THREE.BufferGeometry, THREE.BufferGeometry] {
  const leaf: THREE.BufferGeometry[] = [],
    trunk: THREE.BufferGeometry[] = [];
  for (const [x, h, z, lean] of list) {
    trunk.push(
      tubeGeo(
        [
          [0, 0, 0],
          [lean * 0.3, h * 0.5, 0],
          [lean, h, 0],
        ],
        0.055,
        10,
        5,
      )
        .toNonIndexed()
        .translate(x, 0, z),
    );
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + x,
        s = new THREE.Shape(),
        L = 1.05 + 0.2 * Math.sin(i * 3);
      s.moveTo(0, 0);
      s.quadraticCurveTo(L * 0.5, 0.34, L, -0.42);
      s.quadraticCurveTo(L * 0.5, 0.08, 0, 0);
      leaf.push(
        new THREE.ShapeGeometry(s, 6)
          .toNonIndexed()
          .rotateZ(Math.cos(a * 2) * 0.12)
          .rotateY(a)
          .translate(x + lean, h, z),
      );
    }
  }
  return [mergeGeometries(trunk), mergeGeometries(leaf)];
}

/** Kerala, where the crossing starts, and Dubai, where it ends. */
export function makeCoasts() {
  const keralaFar = makeFar(),
    dubaiFar = makeFar(),
    kerala = new THREE.Group(),
    dubai = new THREE.Group();
  {
    const fm = keralaFar.flat;
    const hill = (pts: Point[], m: THREE.Material, z: number) => {
      const s = new THREE.Shape();
      s.moveTo(pts[0][0], -1);
      pts.forEach((p) => s.lineTo(p[0], p[1]));
      s.lineTo(pts[pts.length - 1][0], -1);
      const o = new THREE.Mesh(new THREE.ShapeGeometry(s, 20), m);
      o.position.z = z;
      kerala.add(o);
    };
    const curve = (f: (x: number) => number, a: number, b: number, n = 60) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const x = lerp(a, b, i / n);
        return [x, f(x)];
      });
    hill(
      curve(
        (x) => 1.6 + 1.5 * Math.sin(x * 0.13 + 1) + 0.7 * Math.sin(x * 0.31) - Math.max(x, 0) * 0.16,
        -46,
        20,
      ),
      fm("#8fcdbb", "#c98f84", "#1d4562"),
      -12,
    );
    hill(
      curve(
        (x) => 0.55 + 0.55 * Math.sin(x * 0.3) + 0.3 * Math.sin(x * 0.7 + 1) - Math.max(x + 3, 0) * 0.1,
        -46,
        14,
      ),
      fm("#3f9f83", "#7d6a6a", "#133650"),
      -5,
    );
    hill(
      curve((x) => 0.12 + 0.08 * Math.sin(x * 0.8), -46, 12),
      fm("#f3e2b4", "#e8b98d", "#2b4a5e"),
      -1,
    );
    const [trunks, leaves] = palmGeometry(
      Array.from({ length: 22 }, (_, i) => [
        -34 + i * 1.75 + Math.sin(i * 5) * 0.7,
        1.7 + (Math.sin(i * 2.3) + 1) * 0.75,
        -0.6 + Math.sin(i * 7) * 0.9,
        Math.sin(i * 1.7) * 0.5,
      ]),
    );
    const wm = [
        ["#fff6df", "#f7cfa6", "#35566b"],
        ["#ffb7ad", "#ee9c8a", "#3b4d68"],
        ["#a5e0d2", "#cbb3a4", "#2c5a68"],
      ].map((c) => fm(c[0], c[1], c[2])),
      walls: THREE.BufferGeometry[][] = [[], [], []],
      roofs: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 11; i++) {
      const w = 1 + ((i * 7) % 4) * 0.2,
        x = -29 + i * 2.9;
      walls[i % 3].push(new THREE.BoxGeometry(w, 0.62, 0.6).translate(x, 0.41, -0.2));
      roofs.push(
        new THREE.ConeGeometry(w * 0.82, 0.5, 4)
          .rotateY(Math.PI / 4)
          .scale(1, 1, 0.6)
          .translate(x, 0.95, -0.2),
      );
    }
    kerala.add(
      new THREE.Mesh(trunks, fm("#5c4a32", "#50403f", "#0d2233")),
      new THREE.Mesh(leaves, fm("#17694f", "#4a4350", "#0b2538")),
      ...walls.map((g, i) => new THREE.Mesh(mergeGeometries(g), wm[i])),
      new THREE.Mesh(mergeGeometries(roofs), fm("#c94f36", "#a3453b", "#182e44")),
    );
  }
  const cityLights = new THREE.MeshBasicMaterial({ color: "#ffd98a", transparent: true, opacity: 0 });
  {
    const fm = dubaiFar.flat,
      A = fm("#7fb9b4", "#b98591", "#1b3f62"),
      B = fm("#5d9ea0", "#8f6a80", "#123354"),
      D = fm("#3e8489", "#6d5470", "#0a2440"),
      G = new Map<THREE.Material, THREE.BufferGeometry[]>([
        [A, []],
        [B, []],
        [D, []],
      ]);
    const box = (x: number, w: number, h: number, m: THREE.Material, z: number, y = h / 2 - 0.2) =>
      G.get(m)!.push(new THREE.BoxGeometry(w, h, 0.6).translate(x, y, z));
    // the city rises on the right and stays low on the left, where the text sits
    const rise = (x: number) => lerp(0.3, 1, clamp((x + 9) / 9));
    for (let i = 0; i < 46; i++) {
      const x = -28 + i * 0.95;
      box(
        x,
        0.62 + ((i * 13) % 5) * 0.1,
        0.3 + rise(x) * (0.9 + (Math.sin(i * 2.1) + 1) * 1.15 + (i % 7 === 3 ? 1.4 : 0)),
        A,
        -7,
      );
    }
    for (let i = 0; i < 36; i++) {
      const x = -25 + i * 1.05;
      box(x, 0.7, 0.3 + rise(x) * (0.6 + (Math.sin(i * 3.7 + 1) + 1) * 0.8 + (i % 6 === 2 ? 1.1 : 0)), B, -4);
    }
    [
      [1.5, 2.1],
      [1.24, 3.7],
      [0.98, 5.2],
      [0.74, 6.6],
      [0.5, 7.8],
      [0.28, 8.8],
      [0.1, 10.6],
    ].forEach(([w, h]) => box(-1.6, w, h, B, -5));
    box(5.6, 0.08, 5.2, D, -2);
    box(9.4, 0.22, 3.7, D, -2.5);
    box(10.9, 0.22, 3.7, D, -2.5);
    box(10.15, 1.72, 0.22, D, -2.5, 3.4);
    for (const [m, g] of G) dubai.add(new THREE.Mesh(mergeGeometries(g), m));
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.lineTo(0, 4.4);
    s.quadraticCurveTo(2.0, 2.9, 1.75, 0);
    const bj = new THREE.Mesh(new THREE.ShapeGeometry(s, 24), D);
    bj.position.set(5.6, -0.1, -2);
    dubai.add(bj);
    const beach = new THREE.Mesh(new THREE.PlaneGeometry(64, 0.5), fm("#f3e2b4", "#e8b98d", "#2b4a5e"));
    beach.position.set(-8, 0.02, -1.5);
    dubai.add(beach);
    const pts: Point[] = [];
    for (let i = 0; i < 380; i++) {
      const x = -27 + ((i * 7.31) % 42);
      pts.push([x, 0.15 + ((i * 3.17) % 2.1) * clamp((x + 9) / 9, 0.12, 1), -3.6 - (i % 2) * 3]);
    }
    for (let i = 0; i < 46; i++) pts.push([-1.6 + (((i * 1.37) % 0.5) - 0.25), 0.4 + i * 0.17, -4.6]);
    const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.07, 0.1), cityLights, pts.length),
      mx = new THREE.Matrix4();
    pts.forEach((p, i) => {
      mx.setPosition(p[0], p[1], p[2]);
      im.setMatrixAt(i, mx);
    });
    im.frustumCulled = false;
    dubai.add(im);
  }
  return { kerala, dubai, cityLights, paintKerala: keralaFar.paint, paintDubai: dubaiFar.paint };
}

export function makeGulls() {
  const gulls = new THREE.Group(),
    gullMat = new THREE.MeshBasicMaterial({ color: "#fffaf0", side: 2 });
  {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.quadraticCurveTo(0.22, 0.12, 0.5, 0.02);
    s.quadraticCurveTo(0.24, 0.02, 0, -0.09);
    const g = new THREE.ShapeGeometry(s, 8);
    for (let i = 0; i < 7; i++) {
      const b = new THREE.Group(),
        l = new THREE.Mesh(g, gullMat),
        r = new THREE.Mesh(g, gullMat);
      r.scale.x = -1;
      b.add(l, r);
      b.userData = { l, r, i };
      gulls.add(b);
    }
  }
  const flyGulls = (t: number) =>
    gulls.children.forEach((b) => {
      const { l, r, i } = b.userData,
        a = t * 0.16 + i * 1.7,
        f = Math.sin(t * 5 + i * 2) * 0.45 * (Math.sin(t * 0.7 + i) > -0.2 ? 1 : 0.15);
      b.position.set(
        3.6 + Math.sin(a) * (3.4 + i * 0.45),
        5.0 + Math.sin(a * 1.3 + i) * 0.9 + i * 0.16,
        -5 - Math.cos(a) * 3,
      );
      b.rotation.y = Math.cos(a) > 0 ? 0.3 : -0.3;
      l.rotation.z = f;
      r.rotation.z = -f;
      b.scale.setScalar(0.55 + 0.1 * (i % 3));
    });
  return { gulls, gullMat, flyGulls };
}
