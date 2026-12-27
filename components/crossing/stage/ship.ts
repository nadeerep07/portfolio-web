// The Beypore ship. It can be built step by step, cut open lengthwise, and it can furl its sails.
import * as THREE from "three";
import { bake, canvasTexture, mergeGeometries, slab, v2, v3, type Fonts, type Point } from "./helpers";
import { back, clamp, lerp, smooth, span } from "./math";

/* ---------- hull shape: t runs stern to bow, u runs keel to rail ---------- */
const sst = (a: number, b: number, x: number) => smooth(span(x, a, b));
export const beam = (t: number) =>
  0.98 *
  (t < 0.5 ? lerp(0.8, 1, sst(0, 0.5, t)) : Math.pow(Math.max(1 - Math.pow((t - 0.5) / 0.5, 2.3), 0), 0.8));
export const sheer = (t: number) =>
  0.62 +
  0.62 * Math.pow(Math.max((0.42 - t) / 0.42, 0), 1.7) +
  1.02 * Math.pow(Math.max((t - 0.42) / 0.58, 0), 2.1);
export const keel = (t: number) => -0.72 + 0.16 * (1 - t) + 0.3 * Math.pow(t, 7);
export const hx = (t: number, u: number) =>
  lerp(-2.7, 1.75, t) + 1.55 * Math.pow(t, 3.2) * Math.pow(u, 1.15) - 0.42 * Math.pow(1 - t, 3) * u;
/** A point on the hull. */
export const hp = (t: number, u: number, side: number): [number, number, number] => [
  hx(t, u),
  lerp(keel(t), sheer(t), Math.pow(u, 0.92)),
  side * beam(t) * Math.pow(Math.sin((u * Math.PI) / 2), 0.55 + 0.75 * t * t),
];

const woods: Record<string, THREE.MeshStandardMaterial> = {};
/** One shared material per colour. */
export const wood = (c: string, r = 0.7) =>
  (woods[c + r] ||= new THREE.MeshStandardMaterial({ color: c, roughness: r }));
export const tubeGeo = (pts: Point[], r: number, seg = 60, rs = 8) =>
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(v3)), seg, r, rs);

/* ---------- crates: one body and one lid, shared by every crate ---------- */
const woodTex = canvasTexture(640, 256, (x, w, h) => {
  for (let i = 0; i < 5; i++) {
    x.fillStyle = i % 2 ? "#c08449" : "#d39c63";
    x.fillRect(0, (i * h) / 5, 512, h / 5 - 4);
    x.fillStyle = "rgba(110,62,26,.55)";
    x.fillRect(0, ((i + 1) * h) / 5 - 4, 512, 4);
    x.fillStyle = "rgba(120,70,30,.22)";
    for (let k = 0; k < 5; k++)
      x.fillRect((k * 131 + i * 77) % 500, (i * h) / 5 + 8 + ((k * 17) % 30), 70, 2);
  }
  x.fillStyle = "#9a6231";
  x.fillRect(512, 0, 128, h);
  x.fillStyle = "rgba(80,42,14,.35)";
  for (let i = 0; i < 6; i++) x.fillRect(520 + i * 20, 0, 3, h);
});
const plank = (w: number, h: number, d: number, x: number, y: number, z: number, batten = false) => {
  const g = new THREE.BoxGeometry(w, h, d);
  g.translate(x, y, z);
  const u = g.attributes.uv;
  for (let i = 0; i < u.count; i++) u.setX(i, batten ? 0.82 + u.getX(i) * 0.16 : u.getX(i) * 0.8);
  return g;
};
const bodyParts = [plank(0.92, 0.05, 0.92, 0, -0.475, 0)];
for (let k = 0; k < 4; k++) {
  const a = (k * Math.PI) / 2;
  for (const q of [
    plank(0.94, 0.92, 0.05, 0, -0.035, 0.445),
    plank(1, 0.11, 0.05, 0, -0.445, 0.478, true),
    plank(1, 0.11, 0.05, 0, 0.37, 0.478, true),
    plank(0.11, 0.72, 0.05, -0.445, -0.035, 0.478, true),
    plank(0.11, 0.72, 0.05, 0.445, -0.035, 0.478, true),
  ]) {
    q.rotateY(a);
    bodyParts.push(q);
  }
}
const lidParts = [
  plank(1.02, 0.05, 1.02, 0, 0.025, 0.51),
  plank(1.02, 0.035, 0.12, 0, 0.066, 0.12, true),
  plank(1.02, 0.035, 0.12, 0, 0.066, 0.9, true),
];
const bodyGeo = mergeGeometries(bodyParts),
  lidGeo = mergeGeometries(lidParts),
  woodMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.8 });
const plateGeo = slab(0.7, 0.7, 0.18, 0.03, 0.008);
{
  const u = plateGeo.attributes.uv;
  for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) / 0.7 + 0.5, u.getY(i) / 0.7 + 0.5);
}
const topGeo = new THREE.PlaneGeometry(0.56, 0.56).rotateX(-Math.PI / 2).translate(0, 0.053, 0.51);
export function crate(s: number, label?: THREE.Texture) {
  const g = new THREE.Group(),
    body = new THREE.Mesh(bodyGeo, woodMat),
    lid = new THREE.Group(),
    lm = new THREE.Mesh(lidGeo, woodMat);
  body.castShadow = body.receiveShadow = lm.castShadow = lm.receiveShadow = true;
  lid.add(lm);
  lid.position.set(0, 0.43, -0.51);
  g.add(body, lid);
  g.scale.setScalar(s);
  g.userData = { lid, s };
  if (label) {
    const m = new THREE.MeshStandardMaterial({
      map: label,
      roughness: 0.5,
      emissive: "#fff",
      emissiveMap: label,
      emissiveIntensity: 0.35,
    });
    for (const k of [1, -1]) {
      const p = new THREE.Mesh(plateGeo, m);
      p.position.set(0, -0.03, k * 0.515);
      if (k < 0) p.rotation.y = Math.PI;
      g.add(p);
    }
    lid.add(new THREE.Mesh(topGeo, m));
    g.userData.label = m;
  }
  return g;
}

export function makeShip(icons: THREE.Texture[], clip: THREE.Plane, fonts: Fonts) {
  const ship = new THREE.Group();
  const flies: {
    o: THREE.Object3D;
    at: number;
    len: number;
    off: Point;
    rot: number;
    p: THREE.Vector3;
    r: number;
  }[] = [];
  const grows: { o: THREE.Mesh; at: number; len: number; n: number; k: number }[] = [];
  const mesh = <M extends THREE.Material>(
    g: THREE.BufferGeometry,
    m: M,
    p?: Point | null,
    r?: Point | null,
    par: THREE.Object3D = ship,
  ) => {
    const o = new THREE.Mesh(g, m);
    if (p) o.position.fromArray(p);
    if (r) o.rotation.set(r[0], r[1], r[2]);
    o.castShadow = o.receiveShadow = true;
    par.add(o);
    return o;
  };
  // fly: a part that drops into place while the ship is built. grow: a tube that draws itself.
  const fly = <T extends THREE.Object3D>(o: T, at: number, len: number, off: Point, rot = 0) => {
    flies.push({ o, at, len, off, rot, p: o.position.clone(), r: o.rotation.z });
    return o;
  };
  const grow = (o: THREE.Mesh, at: number, len: number) => {
    grows.push({
      o,
      at,
      len,
      n: o.geometry.index!.count,
      k: (o.geometry as THREE.TubeGeometry).parameters.radialSegments * 6,
    });
    return o;
  };
  const tube = (
    pts: Point[],
    r: number,
    c: string | THREE.Material,
    seg = 60,
    par: THREE.Object3D = ship,
    rs = 8,
  ) => mesh(tubeGeo(pts, r, seg, rs), typeof c === "string" ? wood(c) : c, null, null, par);

  /* hull: raw timber first, then oil, paint and the painted band */
  const W = 2048,
    H = 512,
    planks = 26;
  const painted = canvasTexture(W, H, (x, w, h) => {
    for (let i = 0; i < planks; i++) {
      const y = (i * h) / planks;
      x.fillStyle = "#3c2010";
      x.fillRect(0, y, w, h / planks + 1);
      x.fillStyle = `hsl(${20 + ((i * 7) % 8)} ${48 + ((i * 5) % 12)}% ${27 + ((i * 11) % 9)}%)`;
      x.fillRect(0, y, w, h / planks - 2.5);
      for (let k = 0; k < 9; k++) {
        x.fillStyle = "rgba(30,12,4,.35)";
        x.fillRect((k * 241 + i * 97) % w, y, 3, h / planks);
      }
    }
    x.fillStyle = "#b5392c";
    x.fillRect(0, h * 0.6, w, h * 0.4);
    x.fillStyle = "#f4efe1";
    x.fillRect(0, h * 0.575, w, h * 0.025);
    x.fillStyle = "#11938f";
    x.fillRect(0, 0, w, h * 0.2);
    x.fillStyle = "#ffd23f";
    x.fillRect(0, h * 0.2, w, h * 0.028);
    x.fillStyle = "#f4efe1";
    x.fillRect(0, h * 0.02, w, h * 0.022);
    for (let i = 0; i < 64; i++) {
      const a = i * 32;
      x.fillStyle = i % 2 ? "#f4efe1" : "#ffd23f";
      x.beginPath();
      x.moveTo(a, h * 0.165);
      x.lineTo(a + 16, h * 0.075);
      x.lineTo(a + 32, h * 0.165);
      x.fill();
      x.fillStyle = "#e33d2e";
      x.beginPath();
      x.moveTo(a + 9, h * 0.165);
      x.lineTo(a + 16, h * 0.12);
      x.lineTo(a + 23, h * 0.165);
      x.fill();
    }
  });
  const raw = canvasTexture(W, H, (x, w, h) => {
    for (let i = 0; i < planks; i++) {
      const y = (i * h) / planks;
      x.fillStyle = "#a5713c";
      x.fillRect(0, y, w, h / planks + 1);
      x.fillStyle = `hsl(${31 + ((i * 7) % 6)} ${52 + ((i * 5) % 10)}% ${60 + ((i * 11) % 9)}%)`;
      x.fillRect(0, y, w, h / planks - 3);
      for (let k = 0; k < 9; k++) {
        x.fillStyle = "rgba(100,58,22,.5)";
        x.fillRect((k * 241 + i * 97) % w, y, 4, h / planks);
      }
    }
  });
  const hu = { uPlank: { value: 1 }, uPaint: { value: 1 }, uOpen: { value: 0 }, uRaw: { value: raw } };
  const hullMat = (near: boolean) => {
    const m = new THREE.MeshStandardMaterial({
      map: painted,
      roughness: 0.62,
      side: THREE.DoubleSide,
      ...(near && { clippingPlanes: [clip] }),
    });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, hu);
      s.fragmentShader = s.fragmentShader
        .replace(
          "#include <common>",
          "#include <common>\nuniform float uPlank,uPaint,uOpen;uniform sampler2D uRaw;",
        )
        .replace(
          "#include <map_fragment>",
          `
      float pk=floor(vMapUv.y*${planks}.),pp=clamp(uPlank*${planks + 8}.-pk,0.,9.)/9.;if(uPlank<.999&&vMapUv.x>pp)discard;if(vMapUv.y<uOpen)discard;
      float pe=uPaint*1.14-.07+.03*sin(vMapUv.y*40.);vec4 rw=texture2D(uRaw,vMapUv),pt=texture2D(map,vMapUv);
      float ed=smoothstep(pe-.012,pe+.012,vMapUv.x);diffuseColor*=mix(pt,rw,ed);
      if(uPaint>0.&&uPaint<1.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.72,.12),(1.-smoothstep(0.,.02,abs(vMapUv.x-pe)))*.85);`,
        );
    };
    return m;
  };
  const half: Record<number, THREE.Mesh> = {};
  {
    const T = 64,
      U = 22;
    for (const side of [1, -1]) {
      const v: number[] = [],
        uv: number[] = [],
        ix: number[] = [];
      for (let i = 0; i <= T; i++)
        for (let j = 0; j <= U; j++) {
          v.push(...hp(i / T, j / U, side));
          uv.push(i / T, j / U);
        }
      for (let i = 0; i < T; i++)
        for (let j = 0; j < U; j++) {
          const a = i * (U + 1) + j,
            b = a + U + 1;
          if (side > 0) ix.push(a, b, a + 1, b, b + 1, a + 1);
          else ix.push(a, a + 1, b, b, a + 1, b + 1);
        }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
      g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
      g.setIndex(ix);
      g.computeVertexNormals();
      half[side] = mesh(g, hullMat(side > 0));
    }
  }

  /* spine: stern post, keel and stem in one timber */
  let spine: THREE.Mesh;
  {
    const p: Point[] = [
      [hx(0, 1) + 0.02, sheer(0) + 0.02, 0],
      [hx(0, 0.5), lerp(keel(0), sheer(0), 0.5), 0],
      [hx(0, 0) + 0.04, keel(0), 0],
    ];
    for (let i = 1; i <= 9; i++) p.push([hx(i / 10, 0), keel(i / 10) - 0.02, 0]);
    const b = hp(1, 1, 1),
      k = hp(1, 0, 1);
    p.push(
      [k[0] - 0.08, k[1] - 0.02, 0],
      [lerp(k[0], b[0], 0.5) - 0.04, lerp(k[1], b[1], 0.46), 0],
      [b[0], b[1], 0],
      [b[0] + 0.42, b[1] + 0.52, 0],
    );
    spine = grow(tube(p, 0.075, "#5b2c17", 120), 0, 0.9);
    fly(
      mesh(new THREE.SphereGeometry(0.11, 20, 14), wood("#ffd23f", 0.35), [b[0] + 0.45, b[1] + 0.57, 0]),
      0.85,
      0.15,
      [0, 0.8, 0],
    );
  }
  /* ribs */
  const ribs = new THREE.Group();
  ship.add(ribs);
  {
    const m = wood("#c98d4e");
    for (let i = 0; i < 15; i++) {
      const t = 0.03 + i * 0.062,
        p: Point[] = [];
      for (let j = 10; j >= 0; j--) {
        const a = hp(t, j / 10, 1);
        p.push([a[0], a[1] + 0.02, a[2] * 0.955]);
      }
      for (let j = 1; j <= 10; j++) {
        const a = hp(t, j / 10, -1);
        p.push([a[0], a[1] + 0.02, a[2] * 0.955]);
      }
      fly(tube(p, 0.036, m, 34, ribs, 6), 1 + i * 0.055, 0.16, [0, 1.5, 0], 0.25);
    }
  }

  /* rail, strake, transom, deck */
  const clipped = (c: string) =>
    new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, clippingPlanes: [clip] });
  for (const s of [1, -1]) {
    const top: Point[] = [],
      strake: Point[] = [];
    for (let i = 0; i <= 24; i++) {
      const a = hp(i / 24, 1, s);
      top.push([a[0], a[1] + 0.015, a[2]]);
      const b = hp(i / 24, 0.79, s);
      strake.push([b[0], b[1], b[2] * 1.012]);
    }
    grow(tube(top, 0.05, s > 0 ? clipped("#f4efe1") : "#f4efe1", 90), 2.55, 0.3);
    grow(tube(strake, 0.028, s > 0 ? clipped("#5b2c17") : "#5b2c17", 90), 2.6, 0.3);
  }
  let transom: THREE.Mesh;
  {
    const st: Point[] = [];
    for (let j = 0; j <= 16; j++) st.push(hp(0, j / 16, 1));
    const s = new THREE.Shape();
    st.forEach((p, i) => {
      if (i) s.lineTo(p[2], p[1]);
      else s.moveTo(p[2], p[1]);
    });
    for (let i = st.length - 1; i >= 0; i--) s.lineTo(-st[i][2], st[i][1]);
    transom = fly(
      mesh(
        new THREE.ShapeGeometry(s),
        new THREE.MeshStandardMaterial({ color: "#11938f", side: 2, roughness: 0.6 }),
        [-2.98, 0, 0],
        [0, Math.PI / 2, 0],
      ),
      2.5,
      0.2,
      [-1.4, 0, 0],
    );
  }
  const deckTex = canvasTexture(1024, 256, (x, w, h) => {
    for (let i = 0; i < 14; i++) {
      x.fillStyle = "#8a5a2c";
      x.fillRect(0, (i * h) / 14, w, h / 14 + 1);
      x.fillStyle = `hsl(32 ${46 + (i % 3) * 6}% ${58 + ((i * 5) % 9)}%)`;
      x.fillRect(0, (i * h) / 14, w, h / 14 - 2);
    }
  });
  {
    const v: number[] = [],
      uv: number[] = [],
      ix: number[] = [],
      T = 40;
    for (let i = 0; i <= T; i++) {
      const t = (i / T) * 0.97,
        y = sheer(t) - 0.24,
        u = 0.84;
      for (const s of [-1, 1]) {
        v.push(hx(t, u), y, s * beam(t) * 0.95);
        uv.push(t * 2, s * 0.5 + 0.5);
      }
    }
    for (let i = 0; i < T; i++) {
      const a = i * 2;
      ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(ix);
    g.computeVertexNormals();
    fly(
      mesh(
        g,
        new THREE.MeshStandardMaterial({
          map: deckTex,
          roughness: 0.8,
          side: THREE.DoubleSide,
          clippingPlanes: [clip],
        }),
      ),
      2.62,
      0.22,
      [0, 1.8, 0],
    );
  }

  /* cabin, with a brass porthole on each side */
  const cab = new THREE.Group();
  cab.position.set(-2.22, 1.0, 0);
  ship.add(cab);
  fly(cab, 2.76, 0.22, [0, 2.2, 0]);
  const win = new THREE.MeshStandardMaterial({
      color: "#123c46",
      roughness: 0.3,
      emissive: "#ffb347",
      emissiveIntensity: 0,
    }),
    teal = wood("#11938f", 0.6),
    brass = new THREE.MeshPhysicalMaterial({
      color: "#e2a63a",
      metalness: 0.55,
      roughness: 0.3,
      clearcoat: 0.4,
      emissive: "#c98218",
      emissiveIntensity: 0.16,
    }),
    cream = wood("#f7efdc", 0.8);
  {
    const boards = canvasTexture(512, 256, (x, w, h) => {
      x.fillStyle = "#f7efdc";
      x.fillRect(0, 0, w, h);
      for (let i = 1; i < 7; i++) {
        x.fillStyle = "#e2d3b1";
        x.fillRect(0, (i * h) / 7, w, 2.5);
      }
    });
    mesh(
      new THREE.BoxGeometry(1.36, 0.74, 1.34),
      new THREE.MeshStandardMaterial({ map: boards, roughness: 0.8 }),
      [0, 0.37, 0],
      null,
      cab,
    );
    mesh(new THREE.BoxGeometry(1.42, 0.3, 1.42), wood("#7a4526"), [0, -0.13, 0], null, cab);
    mesh(new THREE.BoxGeometry(1.4, 0.06, 1.38), teal, [0, 0.05, 0], null, cab);
    for (const x of [-0.68, 0.68])
      for (const z of [-0.67, 0.67])
        mesh(new THREE.BoxGeometry(0.07, 0.74, 0.07), teal, [x, 0.37, z], null, cab);
    const arch = (w: number, h: number) => {
      const s = new THREE.Shape(),
        r = w / 2;
      s.moveTo(-r, 0);
      s.lineTo(r, 0);
      s.lineTo(r, h - r);
      s.absarc(0, h - r, r, 0, Math.PI);
      s.lineTo(-r, 0);
      return s;
    };
    const frame = arch(0.23, 0.46);
    frame.holes.push(arch(0.165, 0.4));
    const fg = new THREE.ExtrudeGeometry(frame, {
        depth: 0.035,
        bevelEnabled: true,
        bevelSize: 0.006,
        bevelThickness: 0.006,
        bevelSegments: 2,
        curveSegments: 16,
      }),
      gg = new THREE.ShapeGeometry(arch(0.17, 0.41), 16);
    for (const s of [1, -1])
      for (const x of [-0.46, 0.46]) {
        const w = new THREE.Group();
        w.position.set(x * 1.1, 0.16, s * 0.672);
        w.scale.x = 0.86;
        if (s < 0) w.rotation.y = Math.PI;
        mesh(fg, teal, null, null, w);
        mesh(gg, win, [0, 0.02, 0.008], null, w);
        cab.add(w);
      }
    {
      const d = new THREE.Group();
      d.position.set(0.683, 0.06, 0);
      d.rotation.y = Math.PI / 2;
      const a = arch(0.36, 0.62);
      a.holes.push(arch(0.28, 0.56));
      mesh(
        new THREE.ExtrudeGeometry(a, { depth: 0.035, bevelEnabled: false, curveSegments: 16 }),
        teal,
        null,
        null,
        d,
      );
      mesh(new THREE.ShapeGeometry(arch(0.28, 0.56), 16), wood("#e33d2e", 0.6), [0, 0.0, 0.01], null, d);
      mesh(new THREE.SphereGeometry(0.022, 10, 8), brass, [0.08, 0.27, 0.03], null, d);
      cab.add(d);
    }
    mesh(slab(1.56, 1.58, 0.08, 0.07, 0.02), wood("#e33d2e", 0.55), [0, 0.78, 0], [-Math.PI / 2, 0, 0], cab);
    for (const s of [1, -1]) {
      for (let i = 0; i < 9; i++)
        mesh(
          new THREE.CylinderGeometry(0.017, 0.017, 0.2, 8),
          wood("#f4efe1"),
          [-0.68 + i * 0.17, 0.9, s * 0.72],
          null,
          cab,
        );
      mesh(new THREE.BoxGeometry(1.44, 0.035, 0.05), wood("#ffd23f", 0.5), [0, 1.01, s * 0.72], null, cab);
    }
  }
  // the porthole that will hold the photo
  const ph = new THREE.Group();
  ph.position.set(0, 0.385, 0.67);
  ph.scale.set(1.22, 1.22, 1);
  cab.add(ph);
  {
    const ring = new THREE.LatheGeometry(
      [
        [0.205, 0],
        [0.205, 0.085],
        [0.214, 0.098],
        [0.222, 0.098],
        [0.226, 0.086],
        [0.258, 0.086],
        [0.27, 0.074],
        [0.272, 0],
      ]
        .map(v2)
        .reverse(),
      64,
    ).rotateX(Math.PI / 2);
    mesh(ring, brass, null, null, ph);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.39;
      mesh(
        new THREE.SphereGeometry(0.0135, 12, 8),
        brass,
        [Math.cos(a) * 0.242, Math.sin(a) * 0.242, 0.086],
        null,
        ph,
      );
    }
    const far = ph.clone();
    far.position.z = -0.67;
    far.rotation.y = Math.PI;
    cab.add(far);
    mesh(new THREE.CircleGeometry(0.21, 40), win, [0, 0, 0.02], null, far);
  }
  // filled in porthole.ts
  const photo = new THREE.Mesh<THREE.BufferGeometry, THREE.Material>(
    new THREE.CircleGeometry(0.206, 64),
    new THREE.MeshBasicMaterial({ color: "#ffc861" }),
  );
  photo.position.z = 0.012;
  ph.add(photo);
  const shade = new THREE.Mesh(
    new THREE.RingGeometry(0.15, 0.206, 64, 1),
    new THREE.MeshBasicMaterial({
      transparent: true,
      depthWrite: false,
      map: canvasTexture(128, 128, (x) => {
        const g = x.createRadialGradient(64, 64, 44, 64, 64, 64);
        g.addColorStop(0, "rgba(4,22,28,0)");
        g.addColorStop(1, "rgba(4,22,28,.62)");
        x.fillStyle = g;
        x.fillRect(0, 0, 128, 128);
      }),
    }),
  );
  shade.position.z = 0.016;
  ph.add(shade);
  const glint = new THREE.Mesh(
    new THREE.RingGeometry(0.15, 0.172, 40, 1, 1.9, 0.75),
    new THREE.MeshBasicMaterial({ color: "#fff", transparent: true, opacity: 0.5, depthWrite: false }),
  );
  glint.position.z = 0.07;
  ph.add(glint);
  const cover = new THREE.Group();
  cover.position.set(-0.262, 0, 0.1);
  ph.add(cover);
  {
    const name = canvasTexture(512, 512, (x, w) => {
      x.fillStyle = "#e2a63a";
      x.fillRect(0, 0, w, w);
      x.strokeStyle = "#a06a14";
      x.lineWidth = 5;
      x.beginPath();
      x.arc(256, 256, 196, 0, 7);
      x.stroke();
      x.fillStyle = "#6b430a";
      x.textAlign = "center";
      x.font = `400 96px ${fonts.display}`;
      x.fillText("Nadeer", 256, 262);
      x.fillText("E P", 256, 350);
      x.beginPath();
      x.moveTo(190, 156);
      x.quadraticCurveTo(256, 196, 330, 150);
      x.lineTo(316, 172);
      x.quadraticCurveTo(256, 206, 204, 174);
      x.fill();
      x.beginPath();
      x.moveTo(252, 152);
      x.lineTo(252, 96);
      x.quadraticCurveTo(300, 120, 316, 146);
      x.fill();
    });
    mesh(
      new THREE.CylinderGeometry(0.226, 0.226, 0.022, 64).rotateX(Math.PI / 2),
      brass,
      [0.262, 0, 0.01],
      null,
      cover,
    );
    const f = mesh(
      new THREE.CircleGeometry(0.216, 64),
      new THREE.MeshPhysicalMaterial({
        map: name,
        metalness: 0.35,
        roughness: 0.34,
        clearcoat: 0.5,
        emissive: "#fff",
        emissiveMap: name,
        emissiveIntensity: 0.2,
      }),
      [0.262, 0, 0.0225],
      null,
      cover,
    );
    f.castShadow = false;
    mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.16, 12), brass, [0, 0, 0.004], null, cover);
    mesh(slab(0.05, 0.1, 0.02, 0.03, 0.006), brass, [0.5, 0, 0.012], null, cover);
  }

  bake(ph, [photo, shade, glint, cover]);
  bake(cover);
  bake(cab, [ph]);

  /* masts, yards, lateen sails */
  const sails: {
    set: (f: number, gust: number) => void;
    g: THREE.Group;
    mast: THREE.Mesh;
    at: number;
    up: number;
    low: boolean;
  }[] = [];
  const sailMats: THREE.MeshStandardMaterial[] = [],
    ropes: THREE.Mesh[] = [];
  // x, h: foot and height of the mast. A, B: ends of the yard. Cc: corner of the sail that the sheet pulls.
  function rig(
    x: number,
    h: number,
    A: Point,
    B: Point,
    Cc: Point,
    belly: number,
    stripe: string,
    sheet: Point,
    at: number,
  ) {
    const mg = new THREE.CylinderGeometry(0.045, 0.085, h, 14).translate(0, h / 2, 0),
      mast = mesh(mg, wood("#6b3a20"), [x, 0.3, 0], [0, 0, -0.12]),
      head = [x + h * 0.12, 0.3 + h * 0.993, 0],
      g = new THREE.Group();
    ship.add(g);
    const Y = (a: number) => [lerp(A[0], B[0], a), lerp(A[1], B[1], a) + 0.16 * Math.sin(a * Math.PI), 0.1];
    tube([0, 0.25, 0.5, 0.75, 1].map(Y), 0.042, "#6b3a20", 50, g);
    const n = 30,
      N = (n + 1) * (n + 1),
      pos = new Float32Array(N * 3),
      uv: number[] = [],
      ix: number[] = [];
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) uv.push(i / n, j / n);
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        const a = i * (n + 1) + j,
          b = a + n + 1;
        ix.push(a, b, a + 1, b, b + 1, a + 1);
      }
    const sg = new THREE.BufferGeometry();
    sg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    sg.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    sg.setIndex(ix);
    const map = canvasTexture(1024, 1024, (c, w, q) => {
      c.fillStyle = "#fffaf0";
      c.fillRect(0, 0, w, q);
      for (let i = 0; i < 15; i++) {
        c.fillStyle = i % 2 ? "rgba(222,196,160,.22)" : "rgba(255,255,255,0)";
        c.fillRect((i * w) / 15, 0, w / 15, q);
        c.fillStyle = "rgba(150,110,70,.30)";
        c.fillRect((i * w) / 15, 0, 2.5, q);
      }
      c.fillStyle = stripe;
      c.fillRect(w * 0.335, 0, w * 0.13, q);
      c.fillStyle = "#ffd23f";
      c.fillRect(w * 0.468, 0, w * 0.02, q);
      c.fillRect(w * 0.312, 0, w * 0.02, q);
    });
    const mat = new THREE.MeshStandardMaterial({
      map,
      side: THREE.DoubleSide,
      roughness: 0.85,
      emissive: "#fff",
      emissiveMap: map,
      emissiveIntensity: 0.2,
    });
    sailMats.push(mat);
    const sail = mesh(sg, mat, null, null, g);
    sail.frustumCulled = false;
    const line = (p: Point, q: Point) =>
        tube(
          [p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - 0.03, (p[2] + q[2]) / 2], q],
          0.009,
          "#3c2415",
          8,
          g,
          5,
        ),
      pk = Y(1);
    const stay = line(pk, [-2.85, 1.35, 0]);
    ropes.push(stay);
    const sh = line([Cc[0], Cc[1], Cc[2] + 0.1], sheet);
    let last = -1,
      blown = 0;
    // f: 0 is full sail, 1 is rolled up. gust: how hard the wind fills it, from 0 to 1.
    const set = (f: number, gust: number) => {
      if (Math.abs(f - last) < 0.002 && Math.abs(gust - blown) < 0.01) return;
      last = f;
      blown = gust;
      const round = belly * (1 + 0.55 * gust);
      for (let i = 0; i <= n; i++)
        for (let j = 0; j <= n; j++) {
          const a = i / n,
            c = j / n,
            y = Y(a),
            k = c * (1 - 0.05 * Math.sin(a * Math.PI)) * (1 - 0.925 * f),
            o = (i * (n + 1) + j) * 3;
          pos[o] = lerp(y[0], Cc[0], k);
          pos[o + 1] = lerp(y[1] - 0.03, Cc[1], k);
          pos[o + 2] =
            0.1 +
            round *
              (1 - f) *
              Math.sin(Math.PI * Math.pow(c, 0.8)) *
              (0.35 + 0.65 * Math.sin(Math.PI * clamp(a * 0.9 + 0.05))) +
            c * Cc[2] * (1 - f) +
            f * (0.05 + 0.035 * Math.sin(a * 34)) * Math.sin(Math.PI * c) * 1.6;
        }
      sg.attributes.position.needsUpdate = true;
      sg.computeVertexNormals();
      sh.visible = f < 0.04;
    };
    set(0, 0);
    sails.push({ set, g, mast, at, up: 1, low: false });
    return head;
  }
  const head1 = rig(
      0.2,
      4.5,
      [3.05, 2.15],
      [-2.0, 6.0],
      [-1.35, 1.35, 0.42],
      0.62,
      "#e33d2e",
      [-1.5, 1.0, 0.72],
      4,
    ),
    head2 = rig(
      -1.42,
      3.25,
      [-0.2, 2.2],
      [-3.3, 4.55],
      [-3.15, 1.98, 0.32],
      0.38,
      "#11938f",
      [-2.9, 1.32, 0.5],
      4.12,
    );
  const stay = tube([[3.7, 2.0, 0], [2.6, 3.3, 0], head1], 0.009, "#3c2415", 16, ship, 5);
  const pg = new THREE.PlaneGeometry(0.95, 0.34, 18, 3),
    pb = pg.attributes.position.array.slice();
  for (let i = 0; i < pb.length; i += 3) pb[i + 1] *= 1 - ((pb[i] + 0.475) / 0.95) * 0.92;
  const pen = mesh(
    pg,
    new THREE.MeshStandardMaterial({ color: "#e33d2e", side: 2, roughness: 0.7 }),
    [head1[0] - 0.5, head1[1] + 0.1, 0],
    [0, Math.PI, 0],
  );

  /* cargo and lanterns */
  const spots: [number, Point, number][] = [
    [0.66, [0.98, 0.92, 0.3], -0.12],
    [0.58, [-0.62, 0.84, 0.42], 0.16],
    [0.5, [0.28, 0.8, 0.5], 0.1],
    [0.5, [1.68, 1.02, 0.16], -0.25],
    [0.46, [0.98, 1.48, 0.26], 0.2],
    [0.46, [-0.56, 1.36, 0.38], -0.14],
    [0.42, [0.3, 1.26, 0.46], -0.2],
  ];
  const crates = spots.slice(0, icons.length).map(([s, p, ry], i) => {
    const g = crate(s, icons[i]);
    g.position.fromArray(p);
    g.rotation.y = ry;
    g.userData.i = i;
    g.userData.home = { p: g.position.clone(), ry };
    ship.add(g);
    return g;
  });
  const lamps = [
    [-1.5, 2.12, 0.76],
    [3.75, 2.23, 0],
    [-2.94, 2.12, 0.76],
  ].map((p, i) => {
    const b = mesh(
      new THREE.SphereGeometry(0.07, 16, 12),
      new THREE.MeshStandardMaterial({ color: "#ffd9a0", emissive: "#ffb347", emissiveIntensity: 0 }),
      p,
    );
    if (i === 1) b.visible = false;
    return { bulb: b, light: new THREE.PointLight("#ffb45e", 0, 5, 1.3), at: v3(p) };
  });

  /* build: 0 empty yard, 1 keel, 2 ribs, 3 planks, 4 paint, 5 rigged and afloat */
  let built = -1;
  function setBuild(b: number, inYard: boolean) {
    ribs.visible = inYard && b < 3.02;
    if (Math.abs(b - built) < 0.0005) return;
    built = b;
    for (const f of flies) {
      const e = span(b, f.at, f.at + f.len);
      f.o.visible = e > 0;
      const k = 1 - back(e);
      f.o.position.set(f.p.x + f.off[0] * k, f.p.y + f.off[1] * k, f.p.z + f.off[2] * k);
      f.o.rotation.z = f.r + f.rot * (1 - e);
    }
    for (const g of grows) {
      const e = span(b, g.at, g.at + g.len);
      g.o.visible = e > 0;
      g.o.geometry.setDrawRange(0, Math.round((e * g.n) / g.k) * g.k);
    }
    hu.uPlank.value = span(b, 2, 2.62);
    hu.uPaint.value = span(b, 3.05, 3.9);
    half[1].visible = half[-1].visible = b > 2;
    half[1].castShadow = half[-1].castShadow = b > 2.4;
    for (const s of sails) {
      const up = back(span(b, s.at, s.at + 0.22)),
        y = smooth(span(b, s.at + 0.15, s.at + 0.42));
      s.mast.visible = b > s.at;
      s.mast.scale.y = Math.max(up, 0.01);
      s.g.visible = b > s.at + 0.15;
      s.g.position.y = (y - 1) * 0.9;
      s.up = y;
    }
    pen.visible = stay.visible = b > 4.4;
    crates.forEach((c, i) => {
      const e = span(b, 4.3 + i * 0.035, 4.5 + i * 0.035);
      c.visible = e > 0;
      c.userData.drop = (1 - e * e) * 2.6;
    });
    lamps.forEach((l, i) => {
      l.bulb.visible = b > 3 && i !== 1;
    });
  }
  return {
    ship,
    crates,
    lamps,
    porthole: ph,
    photo,
    cover,
    windows: win,
    sailMats,
    setBuild,
    // 0 is full sail, 1 is rolled up. While the ship is being rigged the sails open as they rise.
    setFurl: (f: number, gust: number) => sails.forEach((s) => s.set(Math.max(f, 1 - s.up), gust)),
    // lowers the big and the small mast out of the way, 0 up to 1 down
    setLower(...ks: number[]) {
      sails.forEach((s, i) => {
        const k = ks[i];
        if (k > 0.001) {
          s.mast.scale.y = Math.max(1 - k, 0.01);
          s.g.position.y = -k * (i ? 4.6 : 6.2);
          // behind the hull, so that the sail never hangs before the open rooms
          s.g.position.z = -Math.min(k * 5, 1) * 1.7;
          s.g.visible = s.mast.visible = k < 0.97;
          if (!i) pen.visible = stay.visible = false;
        } else if (s.low) {
          s.mast.scale.y = 1;
          s.g.position.y = s.g.position.z = 0;
          s.g.visible = s.mast.visible = true;
          if (!i) pen.visible = stay.visible = true;
        }
        s.low = k > 0.001;
      });
    },
    setRopes(v: boolean) {
      ropes.forEach((o) => {
        o.visible = v;
      });
    },
    // opens the hull below deck, for the cutaway
    setOpen(v: boolean) {
      hu.uOpen.value = v ? 0.8 : 0;
      spine.visible = !v;
      transom.visible = !v && built > 2.5;
    },
    wind(t: number) {
      const a = pg.attributes.position.array;
      for (let i = 0; i < a.length; i += 3)
        a[i + 2] = Math.sin((pb[i] + 0.5) * 7 - t * 6) * 0.07 * (pb[i] + 0.5);
      for (let i = 0; i < a.length; i += 3) {
        a[i] = pb[i];
        a[i + 1] = pb[i + 1];
      }
      pg.attributes.position.needsUpdate = true;
    },
  };
}
