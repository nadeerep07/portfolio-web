// Below the waterline: the ship cut open, with one room for every part of the stack.
import {
  siAndroid,
  siApple,
  siCloudinary,
  siDart,
  siExpress,
  siFastify,
  siFirebase,
  siFlutter,
  siGooglemaps,
  siMongodb,
  siNextdotjs,
  siNodedotjs,
  siPostgresql,
  siRazorpay,
  siReact,
  siStripe,
  siSupabase,
  siTypescript,
  type SimpleIcon,
} from "simple-icons";
import * as THREE from "three";
import { canvasTexture, face, makePhone, slab, v2, type Fonts, type Point } from "./helpers";
import { damp, lerp, smooth } from "./math";
import { LANDS, drawLand } from "./lands";
import { hx, sheer, tubeGeo } from "./ship";
import { PAL } from "./palette";
import { WAVE, seaU } from "./sea";

/**
 * The rooms, in the order of ROOMS in content.ts.
 * tag: where the label hangs. box: the clickable part, as [left, right, bottom, top].
 */
export const PLACES = [
  { k: "app", tag: [0.96, 1.82], box: [0.62, 1.3, 0.46, 1.62] },
  { k: "web", tag: [-0.6, 1.3], box: [-1.14, -0.06, 0.36, 1.16] },
  { k: "api", tag: [-1.98, -0.545], box: [-2.36, -0.86, -1.42, -0.45] },
  { k: "db", tag: [-0.29, -0.545], box: [-0.8, 0.22, -1.42, -0.45] },
  { k: "pay", tag: [-0.98, 0.27], box: [-1.36, -0.06, -0.39, 0.34] },
  { k: "files", tag: [0.5, -0.545], box: [0.28, 1.2, -1.42, -0.45] },
  { k: "fire", tag: [-2.3, 0.56], box: [-2.68, -1.42, -0.39, 0.5] },
  { k: "maps", tag: [0.36, 0.27], box: [0, 1.36, -0.39, 0.34] },
];
/** The phone and the laptop stand on deck, a little in front of the cut. */
export const ON_DECK = 0.1;
/** The size of the phone, of which makePhone makes one 4.16 tall. */
const PHONE = 0.26;
const CREAM = "#f7efdc";

/** Draws a logo with its middle at cx, cy. */
const stamp = (
  x: CanvasRenderingContext2D,
  logo: SimpleIcon,
  cx: number,
  cy: number,
  size: number,
  ink: string,
) => {
  x.save();
  x.translate(cx - size / 2, cy - size / 2);
  x.scale(size / 24, size / 24);
  x.fillStyle = ink;
  x.fill(new Path2D(logo.path));
  x.restore();
};
const tile = (x: CanvasRenderingContext2D, cx: number, cy: number, size: number, paint: string) => {
  x.fillStyle = paint;
  x.beginPath();
  x.roundRect(cx - size / 2, cy - size / 2, size, size, size * 0.24);
  x.fill();
};

export function makeHold(fonts: Fonts) {
  const g = new THREE.Group();
  g.visible = false;
  const deckAt = (x: number) => {
    let a = 0,
      b = 1;
    for (let i = 0; i < 24; i++) {
      const m = (a + b) / 2;
      if (hx(m, 0.84) < x) a = m;
      else b = m;
    }
    return sheer(a) - 0.27;
  };
  const mats: Record<string, { m: THREE.MeshStandardMaterial; e: number }[]> = {},
    room = (k: string) => (mats[k] ||= []);
  const M = (k: string, c: string, r = 0.7, e = 0.16, extra?: THREE.MeshStandardMaterialParameters) => {
    const m = new THREE.MeshStandardMaterial({
      color: c,
      emissive: c,
      emissiveIntensity: e,
      roughness: r,
      ...extra,
    });
    room(k).push({ m, e });
    return m;
  };
  const add = <G extends THREE.BufferGeometry, M extends THREE.Material>(
    geo: G,
    m: M,
    p?: Point | null,
    r?: Point | null,
    par: THREE.Object3D = g,
  ) => {
    const o = new THREE.Mesh(geo, m);
    if (p) o.position.fromArray(p);
    if (r) o.rotation.set(r[0], r[1], r[2]);
    par.add(o);
    return o;
  };
  const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d),
    cyl = (a: number, b: number, h: number, n = 24) => new THREE.CylinderGeometry(a, b, h, n);

  /* the cut timber of the hull */
  const out = [
    [-3.12, 1.24],
    [-3.0, 0.72],
    [-2.9, 0.35],
    [-2.82, 0],
    [-2.74, -0.5],
    [-2.62, -0.95],
    [-2.38, -1.33],
    [-2.02, -1.5],
    [-1.2, -1.53],
    [0, -1.53],
    [0.75, -1.5],
    [1.14, -1.33],
    [1.45, -0.95],
    [1.7, -0.5],
    [1.96, 0],
    [2.29, 0.466],
    [2.53, 0.76],
    [2.78, 1.063],
    [3.05, 1.36],
    [3.3, 1.64],
  ];
  const curve = new THREE.SplineCurve(out.map(v2)).getPoints(120),
    n = curve.length;
  const inn = curve.map((p, i) => {
    const a = curve[Math.max(i - 1, 0)],
      b = curve[Math.min(i + 1, n - 1)],
      d = b.clone().sub(a).normalize();
    return new THREE.Vector2(p.x - d.y * 0.085, p.y + d.x * 0.085);
  });
  {
    const s = new THREE.Shape([...curve, ...inn.slice().reverse()]);
    add(
      new THREE.ShapeGeometry(s),
      new THREE.MeshStandardMaterial({
        color: "#e9c68e",
        emissive: "#e9c68e",
        emissiveIntensity: 0.18,
        roughness: 0.85,
      }),
      [0, 0, 0.004],
    );
    const line = (pts: THREE.Vector2[], c: string, r: number) =>
      add(
        tubeGeo(
          pts.filter((_, i) => i % 3 === 0).map((p) => [p.x, p.y, 0.006]),
          r,
          140,
          6,
        ),
        new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 }),
      );
    line(curve, "#5b2c17", 0.018);
    line(inn, "#8a5528", 0.009);
    // inner planking, so the hull has depth
    const v: number[] = [],
      ix: number[] = [],
      uv: number[] = [];
    inn.forEach((p, i) => {
      v.push(p.x, p.y, 0, p.x, p.y, -0.78);
      uv.push(i / 9, 0, i / 9, 1);
      if (i) {
        const a = i * 2 - 2;
        ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    });
    const rg = new THREE.BufferGeometry();
    rg.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
    rg.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    rg.setIndex(ix);
    rg.computeVertexNormals();
    add(
      rg,
      new THREE.MeshStandardMaterial({
        color: "#8a5a34",
        emissive: "#8a5a34",
        emissiveIntensity: 0.25,
        roughness: 0.9,
        side: 2,
      }),
    );
    add(
      tubeGeo(
        [
          [3.12, 1.44, 0],
          [3.4, 1.78, 0],
          [3.72, 2.16, 0],
        ],
        0.075,
        16,
      ),
      new THREE.MeshStandardMaterial({ color: "#5b2c17", roughness: 0.7 }),
    );
  }
  const water = [...curve].reverse(),
    hole = new THREE.Path(water);
  {
    const top: THREE.Vector2[] = [];
    for (let x = 2.72; x > -3.02; x -= 0.12) top.push(new THREE.Vector2(x, deckAt(x)));
    const s = new THREE.Shape([...inn.filter((p) => p.y < deckAt(p.x) + 0.02), ...top]);
    add(
      new THREE.ShapeGeometry(s),
      new THREE.MeshStandardMaterial({
        color: "#4a2a18",
        emissive: "#4a2a18",
        emissiveIntensity: 0.3,
        roughness: 0.9,
      }),
      [0, 0, -0.74],
    );
  }

  /* rooms */
  const wallTex = canvasTexture(256, 256, (x, w) => {
    const gr = x.createLinearGradient(0, 0, 0, w);
    gr.addColorStop(0, "#6f6f6f");
    gr.addColorStop(0.42, "#ffffff");
    gr.addColorStop(1, "#d6d6d6");
    x.fillStyle = gr;
    x.fillRect(0, 0, w, w);
    x.fillStyle = "rgba(0,0,0,.16)";
    for (let i = 1; i < 6; i++) x.fillRect((i * w) / 6, 0, 3, w);
  });
  const back = (k: string, x0: number, x1: number, y0: number, y1: number | null, c: string) => {
    const top: Point[] = [];
    if (y1 === null)
      for (let i = 0; i <= 10; i++) {
        const x = lerp(x1, x0, i / 10);
        top.push([x, deckAt(x)]);
      }
    else top.push([x1, y1], [x0, y1]);
    const pts = [[x0, y0], [x1, y0], ...top],
      hi = Math.max(...pts.map((p) => p[1])),
      geo = new THREE.ShapeGeometry(new THREE.Shape(pts.map(v2))),
      q = geo.attributes.position,
      u = geo.attributes.uv;
    for (let i = 0; i < q.count; i++) u.setXY(i, (q.getX(i) - x0) / (x1 - x0), (q.getY(i) - y0) / (hi - y0));
    const m = new THREE.MeshStandardMaterial({
      map: wallTex,
      color: c,
      emissive: c,
      emissiveMap: wallTex,
      emissiveIntensity: 0.3,
      roughness: 0.9,
    });
    room(k).push({ m, e: 0.3 });
    add(geo, m, [0, 0, -0.72]);
  };
  back("fire", -2.68, -1.42, -0.39, null, "#2f86a8");
  back("pay", -1.36, -0.06, -0.39, null, "#b03a48");
  back("maps", 0, 1.36, -0.39, null, "#d99a2e");
  back("bow", 1.42, 2.2, -0.1, null, "#6d3b22");
  back("api", -2.36, -0.86, -1.42, -0.45, "#1f7a5c");
  back("db", -0.8, 0.22, -1.42, -0.45, "#4a4a9c");
  back("files", 0.28, 1.2, -1.42, -0.45, "#c25a2c");
  const beam = new THREE.MeshStandardMaterial({
      color: "#b98246",
      emissive: "#b98246",
      emissiveIntensity: 0.15,
      roughness: 0.8,
    }),
    cutM = new THREE.MeshStandardMaterial({
      color: "#f0d09a",
      emissive: "#f0d09a",
      emissiveIntensity: 0.2,
      roughness: 0.85,
    });
  const slabX = (x0: number, x1: number, y: number, h = 0.065) => {
      add(box(x1 - x0, h, 0.74), beam, [(x0 + x1) / 2, y, -0.37]);
      add(box(x1 - x0, h - 0.014, 0.01), cutM, [(x0 + x1) / 2, y, 0.003]);
    },
    slabY = (x: number, y0: number, y1: number, w = 0.06) => {
      add(box(w, y1 - y0, 0.74), beam, [x, (y0 + y1) / 2, -0.37]);
      add(box(w - 0.014, y1 - y0, 0.01), cutM, [x, (y0 + y1) / 2, 0.003]);
    };
  slabX(-2.7, 1.68, -0.42);
  slabX(-2.12, 0.9, -1.44, 0.05);
  slabY(-1.39, -0.4, deckAt(-1.39));
  slabY(-0.03, -0.4, deckAt(-0.03));
  slabY(1.39, -0.4, deckAt(1.39));
  slabY(-0.83, -1.43, -0.44);
  slabY(0.25, -1.43, -0.44);
  {
    const p: Point[] = [];
    for (let x = -2.98; x < 2.75; x += 0.3) p.push([x, deckAt(x) + 0.0, 0.01]);
    add(tubeGeo(p, 0.034, 80, 6), cutM);
  }

  /* plates with the logos. A name without a free logo is painted as a word */
  const plate = (
    k: string,
    logo: SimpleIcon | string,
    bg: string,
    fg: string,
    p: Point,
    size = 0.2,
    parent: THREE.Object3D = g,
  ) => {
    const map = canvasTexture(256, 256, (x) => {
      tile(x, 128, 128, 248, bg);
      if (typeof logo !== "string") return stamp(x, logo, 128, 128, 164, fg);
      const lines = logo.split(" ");
      x.fillStyle = fg;
      x.textAlign = "center";
      x.textBaseline = "middle";
      let height = 112;
      do x.font = `760 ${--height}px ${fonts.body}`;
      while (Math.max(...lines.map((line) => x.measureText(line).width)) > 204);
      height = Math.min(height, 96);
      x.font = `760 ${height}px ${fonts.body}`;
      lines.forEach((line, i) => x.fillText(line, 128, 134 + (i - (lines.length - 1) / 2) * height * 0.98));
    });
    const m = new THREE.MeshStandardMaterial({
      map,
      emissive: "#fff",
      emissiveMap: map,
      emissiveIntensity: 0.5,
      transparent: true,
      roughness: 0.6,
    });
    room(k).push({ m, e: 0.5 });
    return add(new THREE.PlaneGeometry(size, size), m, p, null, parent);
  };

  /* back end: meshing gears in front of a boiler */
  const gear = (r: number, teeth: number, c: string, p: Point) => {
    const s = new THREE.Shape(),
      N = teeth * 4;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2,
        R = i % 4 < 2 ? r : r * 0.82,
        a2 = a + (i % 4 === 1 ? 0.1 : 0) / teeth;
      if (i) s.lineTo(Math.cos(a2) * R, Math.sin(a2) * R);
      else s.moveTo(Math.cos(a2) * R, Math.sin(a2) * R);
    }
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2,
        h = new THREE.Path();
      h.absarc(Math.cos(a) * r * 0.46, Math.sin(a) * r * 0.46, r * 0.17, 0, 7);
      s.holes.push(h);
    }
    const o = add(
      new THREE.ExtrudeGeometry(s, {
        depth: 0.07,
        bevelEnabled: true,
        bevelSize: 0.008,
        bevelThickness: 0.008,
        bevelSegments: 1,
        curveSegments: 10,
      }),
      M("api", c, 0.5),
      p,
    );
    add(
      cyl(r * 0.16, r * 0.16, 0.11, 16).rotateX(Math.PI / 2),
      M("api", "#33454a", 0.4),
      [0, 0, 0.04],
      null,
      o,
    );
    return o;
  };
  add(cyl(0.27, 0.27, 1.1, 32).rotateZ(Math.PI / 2), M("api", "#2fae7e", 0.45), [-1.62, -1.1, -0.46]);
  for (const x of [-2.05, -1.62, -1.2])
    add(cyl(0.28, 0.28, 0.05, 32).rotateZ(Math.PI / 2), M("api", "#e2a63a", 0.35), [x, -1.1, -0.46]);
  add(cyl(0.07, 0.07, 0.4), M("api", "#33454a", 0.5), [-2.02, -0.66, -0.5]);
  const gears = [
    gear(0.3, 14, "#e33d2e", [-1.86, -1.09, -0.2]),
    gear(0.2, 9, "#ffd23f", [-1.415, -0.95, -0.2]),
    gear(0.15, 7, CREAM, [-1.17, -1.21, -0.2]),
  ];
  plate("api", siNodedotjs, CREAM, "#3c873a", [-1.49, -0.62, -0.08], 0.21);
  plate("api", siExpress, CREAM, "#17120a", [-1.255, -0.62, -0.08], 0.21);
  plate("api", siFastify, "#17120a", "#ffffff", [-1.02, -0.62, -0.08], 0.21);

  /* databases: one barrel each */
  const bl = new THREE.LatheGeometry(
    [
      [0, 0],
      [0.125, 0],
      [0.158, 0.1],
      [0.166, 0.18],
      [0.158, 0.26],
      [0.125, 0.36],
      [0.11, 0.36],
      [0.11, 0.345],
      [0, 0.345],
    ].map(v2),
    28,
  );
  const store = (x: number, y: number, paint: string, ...sign: [SimpleIcon | string, string, string]) => {
    const b = add(bl, M("db", paint, 0.55), [x, y, -0.24]);
    for (const at of [0.075, 0.285])
      add(cyl(0.156, 0.156, 0.028, 28), M("db", "#26343a", 0.4), [0, at, 0], null, b);
    plate("db", ...sign, [0, 0.18, 0.176], 0.21, b);
    return b;
  };
  const barrels = [
    store(-0.53, -1.415, "#3fa35c", siMongodb, CREAM, "#13a552"),
    store(-0.05, -1.415, "#5b8fc4", siPostgresql, CREAM, "#336791"),
    store(-0.53, -1.03, "#3b7f69", siSupabase, "#1c2b26", "#3ecf8e"),
    store(-0.05, -1.03, "#e8a92f", "Hive", CREAM, "#3a2a10"),
  ];
  add(box(0.98, 0.024, 0.4), beam, [-0.29, -1.042, -0.26]);

  /* files: buckets full of pictures and papers */
  const paper = canvasTexture(64, 90, (x, w, h) => {
      x.fillStyle = "#fffdf5";
      x.fillRect(0, 0, w, h);
      x.fillStyle = "#8fd0dc";
      x.fillRect(8, 8, w - 16, 34);
      x.fillStyle = "#ffc53a";
      x.beginPath();
      x.arc(43, 20, 7, 0, 7);
      x.fill();
      x.fillStyle = "#2f8f4e";
      x.beginPath();
      x.moveTo(8, 42);
      x.lineTo(24, 22);
      x.lineTo(36, 36);
      x.lineTo(42, 31);
      x.lineTo(56, 42);
      x.fill();
      x.fillStyle = "#8aa1a8";
      for (let i = 0; i < 4; i++) x.fillRect(8, 51 + i * 9, i % 3 === 2 ? 28 : 48, 4);
    }),
    pm = new THREE.MeshStandardMaterial({
      map: paper,
      emissive: "#fff",
      emissiveMap: paper,
      emissiveIntensity: 0.4,
      side: 2,
    });
  room("files").push({ m: pm, e: 0.4 });
  const papers: THREE.Mesh[] = [];
  for (const [x, y] of [
    [0.5, -1.415],
    [0.89, -1.415],
    [0.62, -0.93],
  ]) {
    add(cyl(0.16, 0.115, 0.24, 28), M("files", "#ff9d2e", 0.55), [x, y + 0.12, -0.28]);
    add(new THREE.TorusGeometry(0.16, 0.012, 8, 28).rotateX(Math.PI / 2), M("files", "#33454a", 0.4), [
      x,
      y + 0.24,
      -0.28,
    ]);
    for (let i = 0; i < 3; i++)
      papers.push(
        add(
          new THREE.PlaneGeometry(0.13, 0.185),
          pm,
          [x - 0.06 + i * 0.06, y + 0.28 + (i % 2) * 0.03, -0.3 + i * 0.05],
          [0, 0, 0.22 - i * 0.2],
        ),
      );
  }
  add(box(0.66, 0.04, 0.4), beam, [0.7, -0.95, -0.35]);
  plate("files", "AWS S3", "#232f3e", "#ff9900", [0.87, -0.62, -0.12], 0.21);
  plate("files", siCloudinary, "#3448c5", "#ffffff", [1.105, -0.62, -0.12], 0.21);

  /* payments: a safe that opens on its coins */
  add(box(0.62, 0.56, 0.42), M("pay", "#2c4a5a", 0.45), [-0.86, -0.105, -0.42]);
  add(box(0.5, 0.44, 0.02), M("pay", "#0f1f28", 0.8), [-0.86, -0.105, -0.2]);
  for (let i = 0; i < 9; i++)
    add(cyl(0.062, 0.062, 0.028, 20), M("pay", i % 2 ? "#ffd23f" : "#f0b429", 0.35), [
      -1.0 + (i % 3) * 0.14,
      -0.3 + Math.floor(i / 3) * 0.03,
      -0.17,
    ]);
  const door = new THREE.Group();
  door.position.set(-1.13, -0.105, -0.19);
  g.add(door);
  add(box(0.54, 0.48, 0.05), M("pay", "#3d6478", 0.4), [0.27, 0, 0], null, door);
  const dial = add(
    new THREE.TorusGeometry(0.09, 0.016, 10, 28),
    M("pay", "#ffd23f", 0.3),
    [0.29, 0, 0.045],
    null,
    door,
  );
  for (let i = 0; i < 3; i++)
    add(cyl(0.012, 0.012, 0.2, 8), M("pay", "#ffd23f", 0.3), null, [0, 0, (i * Math.PI) / 3], dial);
  for (const [x, k, z] of [
    [-0.42, 5, -0.32],
    [-0.27, 4, -0.32],
    [-0.35, 3, -0.12],
    [-0.16, 2, -0.2],
  ])
    for (let i = 0; i < k; i++)
      add(cyl(0.066, 0.066, 0.03, 22), M("pay", i % 2 ? "#ffd23f" : "#f0b429", 0.35), [
        x,
        -0.37 + i * 0.032,
        z,
      ]);
  plate("pay", siStripe, "#635bff", "#ffffff", [-0.425, 0.17, -0.3], 0.21);
  plate("pay", siRazorpay, "#0c2451", "#ffffff", [-0.19, 0.17, -0.3], 0.21);
  plate("pay", "Tap", CREAM, "#17120a", [-0.425, -0.065, -0.3], 0.21);
  plate("pay", "Urban Ledger", CREAM, "#17120a", [-0.19, -0.065, -0.3], 0.21);

  /* Firebase: a bell for push messages, and a padlock for sign-in */
  const bell = new THREE.Group();
  bell.position.set(-1.78, 0.33, -0.34);
  g.add(bell);
  add(
    new THREE.LatheGeometry(
      [
        [0, 0],
        [0.05, -0.005],
        [0.1, -0.05],
        [0.12, -0.15],
        [0.145, -0.25],
        [0.19, -0.31],
        [0.175, -0.315],
        [0.1, -0.2],
        [0, -0.06],
      ].map(v2),
      36,
    ),
    M("fire", "#ffc53a", 0.28, 0.2, { side: 2 }),
    null,
    null,
    bell,
  );
  add(new THREE.SphereGeometry(0.04, 14, 10), M("fire", "#33454a", 0.5), [0, -0.33, 0], null, bell);
  add(cyl(0.012, 0.012, 0.12, 8), M("fire", "#33454a"), [0, 0.05, 0], null, bell);
  add(box(0.62, 0.05, 0.34), M("fire", "#8a4b25"), [-2.2, -0.14, -0.42]);
  for (const x of [-2.46, -1.94]) add(box(0.05, 0.24, 0.3), M("fire", "#6b3a20"), [x, -0.27, -0.42]);
  add(slab(0.25, 0.2, 0.05, 0.12, 0.014), M("fire", "#ffca28", 0.4), [-2.24, -0.012, -0.4]);
  add(cyl(0.028, 0.028, 0.02, 18).rotateX(Math.PI / 2), M("fire", "#3a2a10", 0.6), [-2.24, 0.012, -0.336]);
  add(box(0.02, 0.06, 0.02), M("fire", "#3a2a10", 0.6), [-2.24, -0.025, -0.336]);
  const shackle = add(
    new THREE.TorusGeometry(0.078, 0.021, 10, 28, Math.PI),
    M("fire", "#c9d3d6", 0.35),
    [-2.24, 0.1, -0.4],
  );
  plate("fire", siFirebase, CREAM, "#dd2c00", [-2.055, 0.2, -0.5], 0.2);
  const waves = [0, 1, 2].map(() => {
    const m = new THREE.MeshBasicMaterial({
      color: "#ffe9a8",
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    return add(new THREE.RingGeometry(0.93, 1, 48), m, [-1.78, 0.13, -0.1]);
  });

  /* maps: a globe, and a chart with a pin */
  const globe = new THREE.Group();
  globe.position.set(0.27, -0.13, -0.34);
  g.add(globe);
  const world = canvasTexture(512, 256, (x, w, h) => {
    x.fillStyle = "#3f9fc0";
    x.fillRect(0, 0, w, h);
    x.fillStyle = "#5fb36e";
    LANDS.forEach((land) =>
      drawLand(x, land, (lon, lat) => [((lon + 180) / 360) * w, ((90 - lat) / 180) * h]),
    );
  });
  const ball = add(
    new THREE.SphereGeometry(0.15, 40, 24),
    M("maps", "#ffffff", 0.5, 0.35, { map: world, emissiveMap: world }),
    null,
    null,
    globe,
  );
  add(
    new THREE.TorusGeometry(0.172, 0.01, 8, 40, Math.PI * 1.1),
    M("maps", "#6b3a20", 0.5),
    null,
    [0, 0, -Math.PI * 0.62],
    globe,
  );
  add(cyl(0.012, 0.02, 0.07, 12), M("maps", "#6b3a20", 0.5), [0, -0.205, 0], null, globe);
  add(cyl(0.08, 0.1, 0.025, 28), M("maps", "#6b3a20", 0.5), [0, -0.247, 0], null, globe);
  globe.rotation.z = 0.2;

  const table = new THREE.Group();
  table.position.set(0.76, -0.09, -0.34);
  table.rotation.x = -0.32;
  g.add(table);
  /** The Arabian Sea, from Dubai down to Kerala. */
  const chartAt = (lon: number, lat: number) => [((lon - 44) / 44) * 512, ((32 - lat) / 30) * 352];
  const chart = canvasTexture(512, 352, (x, w, h) => {
    x.fillStyle = "#a9dbe0";
    x.fillRect(0, 0, w, h);
    x.fillStyle = "#f3deae";
    x.strokeStyle = "#a9713d";
    x.lineWidth = 5;
    LANDS.forEach((land) => {
      drawLand(x, land, chartAt);
      x.stroke();
    });
    x.setLineDash([15, 13]);
    x.lineWidth = 9;
    x.strokeStyle = "#e33d2e";
    x.beginPath();
    x.moveTo(...(chartAt(75.6, 11.2) as [number, number]));
    x.quadraticCurveTo(
      ...(chartAt(66, 14) as [number, number]),
      ...(chartAt(58.5, 24.4) as [number, number]),
    );
    x.stroke();
    x.setLineDash([]);
    x.lineWidth = 18;
    x.strokeStyle = "#fffaf0";
    x.strokeRect(0, 0, w, h);
  });
  add(slab(0.66, 0.46, 0.03, 0.035, 0.008), M("maps", "#8a4b25", 0.6), [0, 0, -0.02], null, table);
  add(
    new THREE.PlaneGeometry(0.61, 0.42),
    M("maps", "#ffffff", 0.7, 0.35, { map: chart, emissiveMap: chart }),
    [0, 0, 0.004],
    null,
    table,
  );
  for (const x of [0.52, 1]) add(box(0.045, 0.2, 0.2), M("maps", "#6b3a20"), [x, -0.3, -0.36]);
  const pin = new THREE.Group();
  const flag = [0.17, -0.02];
  add(new THREE.SphereGeometry(0.052, 24, 18), M("maps", "#e33d2e", 0.35), [0, 0.125, 0], null, pin);
  add(cyl(0.0465, 0.002, 0.105, 24), M("maps", "#e33d2e", 0.35), [0, 0.05, 0], null, pin);
  add(new THREE.SphereGeometry(0.02, 14, 10), M("maps", "#fff6df", 0.5), [0, 0.128, 0.04], null, pin);
  pin.position.set(flag[0], flag[1], 0.05);
  table.add(pin);
  plate("maps", siGooglemaps, CREAM, "#4285f4", [1.215, 0.13, -0.5], 0.25);

  /* rope locker in the bow */
  for (let i = 0; i < 3; i++)
    add(
      new THREE.TorusGeometry(0.13 - i * 0.012, 0.035, 8, 24).rotateX(Math.PI / 2),
      M("bow", "#d8bd86", 0.9),
      [1.66, -0.02 + i * 0.06, -0.3],
    );

  /* apps and websites: a phone and a laptop on deck, which show what they are built with */
  const { group: phone, screen: phoneScreen } = makePhone(
    canvasTexture(468, 1008, (x, w, h) => {
      const sky = x.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, "#1186c9");
      sky.addColorStop(1, "#06426b");
      x.fillStyle = sky;
      x.fillRect(0, 0, w, h);
      stamp(x, siFlutter, w / 2, 350, 250, "#ffffff");
      const apps = [
        [siDart, "#e8f6ff", "#0175c2"],
        [siAndroid, "#e2f8ea", "#1f9d57"],
        [siApple, CREAM, "#17120a"],
      ] as const;
      apps.forEach(([logo, bg, ink], i) => {
        const at = w / 2 + (i - 1) * 136;
        tile(x, at, 660, 116, bg);
        stamp(x, logo, at, 660, 72, ink);
      });
      x.fillStyle = "#ffd23f";
      x.beginPath();
      x.roundRect(w / 2 - 140, 812, 280, 76, 38);
      x.fill();
    }),
  );
  phone.scale.setScalar(PHONE);
  g.add(phone);

  const laptop = new THREE.Group();
  g.add(laptop);
  const [wide, high, deep] = [1.02, 0.66, 0.6];
  const metal = new THREE.MeshPhysicalMaterial({
    color: "#c9c2b6",
    metalness: 0.8,
    roughness: 0.34,
    clearcoat: 0.3,
  });
  add(slab(wide, deep, 0.05, 0.045, 0.012), metal, [0, 0.022, 0], [-Math.PI / 2, 0, 0], laptop);
  const keys = canvasTexture(256, 96, (x, w, h) => {
    x.fillStyle = "#33454a";
    x.fillRect(0, 0, w, h);
    x.fillStyle = "#f4efe1";
    for (let i = 0; i < 4; i++) for (let j = 0; j < 11; j++) x.fillRect(5 + j * 22.6, 5 + i * 22.5, 19, 18);
  });
  add(
    new THREE.PlaneGeometry(wide * 0.86, deep * 0.44),
    new THREE.MeshStandardMaterial({ map: keys, roughness: 0.7 }),
    [0, 0.046, -deep * 0.14],
    [-Math.PI / 2, 0, 0],
    laptop,
  );
  const lid = new THREE.Group();
  lid.position.set(0, 0.04, -deep / 2 + 0.02);
  lid.rotation.x = -0.2;
  laptop.add(lid);
  add(slab(wide, high, 0.05, 0.036, 0.012), metal, [0, high / 2, 0], null, lid);
  const site = canvasTexture(960, 604, (x, w, h) => {
    x.fillStyle = "#fffaf0";
    x.fillRect(0, 0, w, h);
    x.fillStyle = "#0b2f3a";
    x.fillRect(0, 0, w, 84);
    ["#e33d2e", "#ffd23f", "#11938f"].forEach((dot, i) => {
      x.fillStyle = dot;
      x.beginPath();
      x.arc(50 + i * 46, 42, 14, 0, 7);
      x.fill();
    });
    x.fillStyle = "#31505a";
    x.beginPath();
    x.roundRect(204, 20, 540, 44, 22);
    x.fill();
    const built = [
      [siNextdotjs, "#111111", "#ffffff"],
      [siReact, "#20303c", "#61dafb"],
      [siTypescript, "#ffffff", "#3178c6"],
    ] as const;
    built.forEach(([logo, bg, ink], i) => {
      const at = w / 2 + (i - 1) * 286;
      tile(x, at, 300, 236, bg);
      stamp(x, logo, at, 300, i === 2 ? 236 : 166, ink);
      x.fillStyle = "#d9cfb8";
      x.beginPath();
      x.roundRect(at - 100, 470, 200, 26, 13);
      x.roundRect(at - 100, 516, 130, 26, 13);
      x.fill();
    });
  });
  const siteScreen = add(
    face(wide - 0.06, high - 0.06, 0.03),
    new THREE.MeshBasicMaterial({ map: site }),
    [0, high / 2, 0.02],
    null,
    lid,
  );
  /** Where the phone and the laptop touch the deck. */
  const [phoneFoot, laptopFoot] = [deckAt(PLACES[0].tag[0]) + 0.02, deckAt(PLACES[1].tag[0]) + 0.02];
  phone.position.set(PLACES[0].tag[0], phoneFoot, ON_DECK);
  laptop.position.set(PLACES[1].tag[0], laptopFoot, ON_DECK - 0.12);

  const lamp = new THREE.PointLight("#ffd890", 0, 1.7, 1.2),
    lampAt = new THREE.Vector3(); // lit from the stage, so that the number of lights never changes

  /* the wall of water, with a hole where the ship is */
  const rect = new THREE.Shape(
    [
      [-60, -16],
      [60, -16],
      [60, 3],
      [-60, 3],
    ].map(v2),
  );
  rect.holes.push(hole);
  const secU = {
    t: seaU.t,
    run: seaU.run,
    mid: { value: PAL.mid },
    deep: { value: PAL.deep },
    foam: { value: PAL.foam },
    lite: { value: PAL.lite },
  };
  const wall = new THREE.Mesh(
    new THREE.ShapeGeometry(rect),
    new THREE.ShaderMaterial({
      uniforms: secU,
      vertexShader:
        "varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}",
      fragmentShader: `${WAVE}varying vec3 w;uniform vec3 mid,deep,foam,lite;void main(){float s=wav(vec2(w.x,0.))-w.y;if(s<0.)discard;
    vec3 c=mix(mid,deep,clamp(s*.42,0.,1.));c=mix(c,deep*.72,clamp((s-1.8)*.3,0.,1.));
    float ray=0.;for(int i=0;i<4;i++){float k=float(i);float x=w.x+s*.42+k*3.1+sin(t*.13+k)*1.4;float b=mod(x,6.2)-3.1;ray+=smoothstep(.55+.12*k,.5+.12*k,abs(b))*.5;}c=mix(c,lite,clamp(ray,0.,1.)*.2*exp(-s*.5));
    c=mix(c,mix(mid,lite,.55),(1.-smoothstep(.1,.115,s))*.8);c=mix(c,foam,1.-smoothstep(.035,.045,s));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}`,
    }),
  );
  wall.frustumCulled = false;
  // more water behind the ship. It shows for a moment through the hole, while the wall still comes closer
  const behind = new THREE.Mesh(new THREE.PlaneGeometry(120, 19).translate(0, -6.5, -1.3), wall.material);
  behind.frustumCulled = false;
  g.add(wall, behind);
  const fishS = new THREE.Shape();
  fishS.moveTo(0.32, 0);
  fishS.quadraticCurveTo(0.08, 0.16, -0.18, 0.02);
  fishS.lineTo(-0.34, 0.12);
  fishS.quadraticCurveTo(-0.28, 0, -0.34, -0.12);
  fishS.lineTo(-0.18, -0.02);
  fishS.quadraticCurveTo(0.08, -0.16, 0.32, 0);
  const fm = new THREE.MeshBasicMaterial({ color: PAL.lite, side: 2, transparent: true, opacity: 0.55 }),
    fish = Array.from({ length: 11 }, (_, i) => {
      const f = add(new THREE.ShapeGeometry(fishS, 8), fm, [0, 0, 0.02]);
      f.scale.setScalar(0.34 + ((i * 7) % 5) * 0.1);
      return f;
    });
  fm.color = PAL.lite;

  /* ---------- light in the rooms that were picked ---------- */
  let lit = PLACES.map(() => false);
  let glow = 0;
  const level: Record<string, number> = {};
  PLACES.forEach(({ k }) => (level[k] = 0));
  return {
    group: g,
    wall,
    lamp,
    lampAt,
    /** How bright the lamp is. It hangs in a room that was picked on its own. */
    get glow() {
      return glow;
    },
    /** Lights these rooms, in the order of PLACES. */
    light(rooms: boolean[]) {
      lit = rooms;
      const only = rooms.indexOf(true);
      if (rooms.filter(Boolean).length !== 1) return;
      const [left, right, low, top] = PLACES[only].box;
      lampAt.set((left + right) / 2, (low + top) / 2 + 0.1, 0.35);
    },
    /** The middle of the rooms that are lit, from left to right. */
    middle() {
      const picked = PLACES.filter((_, i) => lit[i]);
      return picked.length ? picked.reduce((sum, { tag }) => sum + tag[0], 0) / picked.length : 0;
    },
    /** hover: the room under the mouse, or -1. size: how far the things on deck have come up, from 0 to 1. */
    step(t: number, dt: number, hover: number, size: number) {
      glow = damp(glow, lit.filter(Boolean).length === 1 ? 1 : 0, 6, dt);
      PLACES.forEach(({ k }, i) => {
        level[k] = damp(level[k], lit[i] ? 1 : i === hover ? 0.5 : 0, 6, dt);
        (mats[k] || []).forEach(({ m, e }) => (m.emissiveIntensity = e * lerp(0.55, 2.1, level[k])));
      });
      const sp = 0.5 + level.api * 2.6;
      gears.forEach((o, i) => {
        o.userData.a = (o.userData.a || [0, 0.2, 0.1][i]) + dt * sp * [1, -14 / 9, 2][i];
        o.rotation.z = o.userData.a;
      });
      door.rotation.y = -smooth(level.pay) * 1.9;
      dial.rotation.z = level.pay * 4;
      bell.rotation.z = Math.sin(t * 9) * 0.42 * level.fire;
      waves.forEach((o, i) => {
        const k = (t * 0.8 + i / 3) % 1;
        o.scale.setScalar(0.18 + k * 0.42);
        o.material.opacity = level.fire * (1 - k) * 0.75;
      });
      shackle.position.y = 0.1 + smooth(level.fire) * 0.045;
      ball.rotation.y += dt * (0.25 + level.maps * 0.9);
      pin.position.y = flag[1] + Math.abs(Math.sin(t * 3.2)) * 0.075 * level.maps;
      barrels.forEach((b, i) => {
        b.scale.y = 1 + 0.045 * level.db * Math.sin(t * 6 + i * 1.6);
      });
      papers.forEach((p, i) => {
        p.position.y +=
          ((p.userData.y ??= p.position.y) +
            level.files * (0.05 + 0.03 * Math.sin(t * 3 + i)) -
            p.position.y) *
          0.2;
      });
      phoneScreen.material.color.setScalar(lerp(0.62, 1, level.app));
      siteScreen.material.color.setScalar(lerp(0.62, 1, level.web));
      phone.visible = laptop.visible = size > 0.01;
      phone.scale.setScalar(PHONE * Math.max(size, 0.01));
      phone.position.y = phoneFoot + PHONE * 2.08 * size + level.app * 0.035;
      phone.rotation.set(-0.03, Math.sin(t * 0.9) * 0.12 * level.app + 0.08, 0);
      laptop.scale.setScalar(Math.max(size, 0.01));
      laptop.position.y = laptopFoot + level.web * 0.035;
      laptop.rotation.y = Math.sin(t * 0.8 + 1) * 0.1 * level.web - 0.1;
      fish.forEach((f, i) => {
        const d = i % 3 === 0 ? -1 : 1,
          v = 0.22 + ((i * 13) % 7) * 0.03,
          x = ((i * 3.7 + t * v) % 17) - 8.5;
        f.position.set(
          x * d - 1.5,
          -2.0 -
            ((i * 1.37) % 1.9) -
            0.06 * Math.sin(t * 2 + i) +
            (Math.abs(x * d - 1.5 + 0.5) > 3.4 ? 0.9 : 0),
          0.02,
        );
        f.rotation.z = Math.sin(t * 2 + i) * 0.06;
        f.scale.x = Math.abs(f.scale.y) * d;
      });
    },
  };
}
