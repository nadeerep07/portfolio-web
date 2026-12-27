// What the ship sails past between two scenes. These things lie in the water, so they show how fast it goes.
import * as THREE from "three";
import { makeCanoe } from "./canoe";
import { makeFar, palmGeometry } from "./coasts";
import { bake, mergeGeometries, v2, v3, type Point } from "./helpers";
import { clamp, smooth, span } from "./math";
import { wav } from "./sea";
import { tubeGeo, wood } from "./ship";
import { STOPS } from "./voyage";

/** A point on the course: some way from one scene to the next. */
const between = (scene: number, share: number) => STOPS[scene] + (STOPS[scene + 1] - STOPS[scene]) * share;

type Trip = Record<"place" | "way" | "stretch", number>;

export function makePassing() {
  const group = new THREE.Group();
  const far = makeFar();
  const glow = new THREE.MeshStandardMaterial({
    color: "#ffe9ae",
    emissive: "#ffb347",
    emissiveIntensity: 0,
  });
  const lamp = new THREE.MeshBasicMaterial({
    color: "#ffe9ae",
    transparent: true,
    side: THREE.DoubleSide,
  });
  const beam = new THREE.MeshBasicMaterial({
    color: "#ffe9ae",
    transparent: true,
    opacity: 0,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const things: {
    o: THREE.Object3D;
    at: number;
    leg: number;
    float: number;
    pace: number;
    distant: boolean;
  }[] = [];
  /**
   * leg and share: some way from one scene to the next. float: how much the waves move it. pace: above 1 for
   * a boat that sails the other way.
   */
  const put = (o: THREE.Object3D, leg: number, share: number, z: number, float = 1, pace = 1) => {
    o.position.set(0, 0, z);
    group.add(o);
    things.push({ o, at: between(leg, share), leg, float, pace, distant: z < -12 });
    return o;
  };

  /* ---------- flat shapes, far away ---------- */
  const flat = (material: THREE.Material, z: number, start: Point, ...curves: Point[]) => {
    const shape = new THREE.Shape();
    shape.moveTo(start[0], start[1]);
    for (const c of curves) {
      if (c.length > 2) shape.quadraticCurveTo(c[0], c[1], c[2], c[3]);
      else shape.lineTo(c[0], c[1]);
    }
    return new THREE.Mesh(new THREE.ShapeGeometry(shape, 14).translate(0, 0, z), material);
  };

  const hull = far.flat("#7d4a31", "#6a3d3a", "#0c2136"),
    band = far.flat("#12918d", "#8a5a63", "#1a4a63"),
    canvas = far.flat("#fff6df", "#ffd9ac", "#5d7d98"),
    red = far.flat("#e5503f", "#d2453c", "#49365a"),
    pole = far.flat("#4b2c1b", "#4a2c30", "#0c2136");
  const dhow = () => {
    const boat = new THREE.Group();
    boat.add(
      flat(pole, -0.02, [-0.12, 0.4], [0.3, 5.1], [0.4, 5.1], [0.02, 0.4]),
      flat(pole, -0.02, [-1.72, 0.6], [-1.4, 3.8], [-1.32, 3.8], [-1.6, 0.6]),
      flat(canvas, 0, [2.6, 1.9], [0.9, 3.7, -1.4, 5.5], [-0.75, 3.2, -1.2, 1.3], [0.8, 1.3, 2.6, 1.9]),
      flat(red, 0.01, [1.42, 2.98], [0.9, 3.5, 0.5, 3.86], [0.25, 2.4, 0.24, 1.33], [0.7, 1.36, 0.95, 1.42]),
      flat(
        canvas,
        0,
        [-0.85, 1.75],
        [-1.9, 2.9, -3.1, 4.0],
        [-2.6, 2.6, -2.75, 1.4],
        [-1.8, 1.4, -0.85, 1.75],
      ),
      flat(
        hull,
        0.02,
        [-2.9, 1],
        [-2.5, -0.5],
        [2, -0.5],
        [2.75, 0.2, 3.35, 1.4],
        [1.2, 0.42, -0.4, 0.5],
        [-1.8, 0.55, -2.9, 1],
      ),
      flat(
        band,
        0.03,
        [-2.9, 1],
        [-2.82, 0.72],
        [-1.8, 0.3, -0.4, 0.26],
        [1.3, 0.2, 3.12, 1.0],
        [3.35, 1.4],
        [1.2, 0.42, -0.4, 0.5],
        [-1.8, 0.55, -2.9, 1],
      ),
    );
    return boat;
  };
  put(dhow(), 1, 0.16, -15).rotation.y = Math.PI;
  put(dhow(), 3, 0.14, -17);
  put(dhow(), 5, 0.42, -13).rotation.y = Math.PI;

  const sand = far.flat("#f3e2b4", "#e8b98d", "#2b4a5e"),
    green = far.flat("#3f9f83", "#7d6a6a", "#133650"),
    trunk = far.flat("#5c4a32", "#50403f", "#0d2233"),
    leaf = far.flat("#17694f", "#4a4350", "#0b2538");
  const islet = (wide: number, palms: Point[]) => {
    const land = new THREE.Group();
    const [trunks, leaves] = palmGeometry(palms);
    land.add(
      flat(
        green,
        -0.6,
        [-wide * 0.72, -0.4],
        [-wide * 0.3, 1.5, wide * 0.1, 1.05],
        [wide * 0.5, 0.7, wide * 0.74, -0.4],
      ),
      flat(sand, 0.4, [-wide, -0.4], [-wide * 0.5, 0.42, 0, 0.34], [wide * 0.6, 0.3, wide, -0.4]),
      new THREE.Mesh(trunks, trunk),
      new THREE.Mesh(leaves, leaf),
    );
    return land;
  };
  // prettier-ignore
  put(islet(4.4, [[-2, 2.3, 0, -0.5], [-1.1, 3, 0.1, 0.35], [0.1, 2.5, -0.1, -0.3], [1.3, 2.9, 0.1, 0.6], [2.2, 2, 0, 0.5]]), 2, 0.24, -19, 0);
  // prettier-ignore
  put(islet(3, [[-1, 2.4, 0, -0.4], [0.2, 2.9, 0.1, 0.3], [1.1, 2.1, 0, 0.5]]), 5, 0.7, -21, 0);

  /* a lighthouse on a rock, with a beam at night */
  const lighthouse = new THREE.Group();
  const stone = far.flat("#5f8f92", "#8a6a78", "#123354"),
    dark = far.flat("#42767c", "#6d5470", "#0b2844");
  lighthouse.add(
    flat(
      stone,
      -0.1,
      [-3.2, -0.5],
      [-2.2, 0.7],
      [-1.1, 1.0],
      [-0.4, 1.7],
      [0.9, 1.5],
      [1.6, 0.8],
      [2.5, 0.5],
      [3.4, -0.5],
    ),
    flat(dark, 0, [-3.6, -0.5], [-1.9, 0.35], [-0.6, 0.2], [0.7, 0.7], [2.2, 0.15], [3.8, -0.5]),
    flat(canvas, 0.1, [-0.62, 1.2], [-0.4, 6.1], [0.4, 6.1], [0.62, 1.2]),
    flat(red, 0.12, [-0.575, 2.2], [-0.52, 3.4], [0.52, 3.4], [0.575, 2.2]),
    flat(red, 0.12, [-0.47, 4.6], [-0.42, 5.6], [0.42, 5.6], [0.47, 4.6]),
    flat(pole, 0.12, [-0.62, 6.1], [-0.62, 6.28], [0.62, 6.28], [0.62, 6.1]),
    flat(red, 0.12, [-0.46, 7.05], [0, 7.75], [0.46, 7.05]),
  );
  const lantern = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.8).translate(0, 6.66, 0.11), lamp);
  const beams = new THREE.Group();
  beams.position.set(0, 6.66, 0.2);
  for (const side of [1, -1])
    beams.add(flat(beam, 0, [0, 0.06], [side * 17, 1.5], [side * 17, -1.5], [0, -0.06]));
  lighthouse.add(lantern, beams);
  // no taller than the ship, because the text stands in the sky
  lighthouse.scale.setScalar(0.62);
  put(lighthouse, 4, 0.12, -15, 0);

  /* ---------- solid things, close by ---------- */
  const buoy = (paint: string) => {
    const o = new THREE.Group();
    const add = (g: THREE.BufferGeometry, m: THREE.Material) => o.add(new THREE.Mesh(g, m));
    const body = [
      [0, -0.42],
      [0.5, -0.38],
      [0.62, -0.05],
      [0.6, 0.16],
      [0.44, 0.32],
      [0, 0.36],
    ].map(v2);
    add(new THREE.LatheGeometry(body, 28), wood(paint, 0.45));
    add(
      new THREE.TorusGeometry(0.61, 0.045, 10, 36).rotateX(Math.PI / 2).translate(0, 0.02, 0),
      wood("#f4efe1", 0.6),
    );
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + 0.4;
      const foot = [Math.cos(a) * 0.36, 0.3, Math.sin(a) * 0.36];
      add(tubeGeo([foot, [foot[0] * 0.3, 1.45, foot[2] * 0.3]], 0.03, 4, 6), wood("#33454a", 0.5));
    }
    add(new THREE.CylinderGeometry(0.2, 0.2, 0.09, 20).translate(0, 1.46, 0), wood("#33454a", 0.5));
    add(new THREE.ConeGeometry(0.24, 0.4, 24).translate(0, 1.96, 0), wood(paint, 0.45));
    add(new THREE.SphereGeometry(0.13, 18, 12).translate(0, 1.62, 0), glow);
    bake(o);
    return o;
  };
  // all of them behind the ship: in front they would hide it, and the text beside it
  put(buoy("#e33d2e"), 0, 0.42, -3.8);
  put(buoy("#11938f"), 5, 0.38, -4.2);
  put(buoy("#e33d2e"), 7, 0.57, -4.2);

  /* a fishing canoe under sail */
  const fisher = new THREE.Group();
  const sail = new THREE.Shape(
    [
      [-0.75, 0.5],
      [0.95, 0.62],
      [0.2, 3.1],
    ].map(v2),
  );
  fisher.add(
    makeCanoe(4.4),
    new THREE.Mesh(
      tubeGeo(
        [
          [0.25, 0.1, 0],
          [0.2, 3.2, 0],
        ],
        0.035,
        4,
        6,
      ),
      wood("#6b3a20"),
    ),
    new THREE.Mesh(
      new THREE.ShapeGeometry(sail),
      new THREE.MeshStandardMaterial({
        color: "#ffd23f",
        emissive: "#ffd23f",
        emissiveIntensity: 0.18,
        side: 2,
        roughness: 0.8,
      }),
    ),
  );
  fisher.rotation.y = Math.PI;
  put(fisher, 0, 0.47, -8.5, 1, 1.9);

  /* ---------- dolphins that keep up with the ship between Apps and Stack ---------- */
  const pod = makeDolphins();
  pod.forEach((dolphin) => dolphin.scale.multiplyScalar(0.78));
  group.add(...pod);

  return {
    group,
    /** course: where the ship is, in units of the world. */
    step(t: number, { place, way, stretch }: Trip, course: number, late: number, night: number) {
      // the text of a scene stands where these things would lie once the ship has stopped
      const shown = smooth(span(Math.abs(place - Math.round(place)), 0.05, 0.16));
      far.paint(late, night, 0.14);
      far.fade(shown);
      lamp.opacity = shown;
      glow.emissiveIntensity = 0.25 + night * 2.4;
      beam.opacity = night * 0.2 * shown;
      beams.scale.x = Math.cos(t * 0.9);
      for (const { o, at, leg, float, pace, distant } of things) {
        const x = (at - course) * stretch * pace;
        // what lies far away moves slowly on the screen, so it belongs to one leg only
        o.visible = Math.abs(x) < 27 && (!distant || (shown > 0.01 && Math.floor(place) === leg));
        if (!o.visible) continue;
        o.position.x = x;
        if (!float) continue;
        const { z } = o.position;
        o.position.y = wav(x, z, t) * float;
        o.rotation.z = (wav(x + 0.6, z, t) - wav(x - 0.6, z, t)) * 0.45;
      }
      const joined =
        smooth(clamp(way * 1.5)) * smooth(span(place, 3.1, 3.22)) * (1 - smooth(span(place, 3.5, 3.66)));
      pod.forEach((dolphin, i) => {
        dolphin.visible = joined > 0.02;
        if (!dolphin.visible) return;
        const k = (t / 1.25 + i * 0.37) % 1;
        const high = 1.5 + 0.35 * i;
        dolphin.position.set(
          [0.6, 2.9, 4.6][i] + 3 * (k - 0.5),
          -0.75 + high * 4 * k * (1 - k) - (1 - joined) * 1.6,
          [2.9, 3.5, -2.6][i],
        );
        dolphin.rotation.z = Math.atan2(high * 4 * (1 - 2 * k), 3) * 0.8;
      });
    },
  };
}

function makeDolphins() {
  // the thickness of the body from the tail to the nose
  const profile: Point[] = [
    [0, 0.018],
    [0.08, 0.035],
    [0.25, 0.09],
    [0.48, 0.165],
    [0.66, 0.175],
    [0.8, 0.14],
    [0.87, 0.09],
    [0.91, 0.05],
    [1, 0.026],
  ];
  const thick = (s: number) => {
    const i = Math.max(
      profile.findIndex(([at]) => at >= s),
      1,
    );
    const [a, b] = [profile[i - 1], profile[i]];
    return a[1] + (b[1] - a[1]) * smooth(span(s, a[0], b[0]));
  };
  const spine = new THREE.CatmullRomCurve3(
    [
      [-1, -0.34, 0],
      [-0.55, -0.02, 0],
      [0, 0.12, 0],
      [0.55, 0.03, 0],
      [1, -0.2, 0],
    ].map(v3),
  );
  const RINGS = 44,
    SIDES = 14;
  const body = new THREE.TubeGeometry(spine, RINGS, 1, SIDES);
  const p = body.attributes.position;
  for (let i = 0; i <= RINGS; i++) {
    const c = spine.getPointAt(i / RINGS),
      r = thick(i / RINGS);
    for (let j = 0; j <= SIDES; j++) {
      const n = i * (SIDES + 1) + j;
      p.setXYZ(n, c.x + (p.getX(n) - c.x) * r, c.y + (p.getY(n) - c.y) * r, p.getZ(n) * r * 0.86);
    }
  }
  body.computeVertexNormals();
  const fin = (points: Point[], place: (g: THREE.BufferGeometry) => THREE.BufferGeometry) =>
    place(
      new THREE.ExtrudeGeometry(new THREE.Shape(points.map(v2)), {
        depth: 0.03,
        bevelEnabled: false,
      }).translate(0, 0, -0.015),
    );
  const parts = [
    body.toNonIndexed(),
    // back fin
    fin(
      [
        [-0.16, 0],
        [0.16, 0],
        [-0.02, 0.16],
        [-0.2, 0.26],
      ],
      (g) => g.translate(-0.05, 0.25, 0),
    ),
    // tail
    ...[1, -1].map((s) =>
      fin(
        [
          [0.1, 0],
          [-0.02, 0.14],
          [-0.2, 0.3],
          [-0.12, 0.08],
          [-0.1, 0],
        ],
        (g) =>
          g
            .rotateX((s * Math.PI) / 2)
            .rotateZ(0.6)
            .translate(-0.98, -0.33, 0),
      ),
    ),
    // side fins
    ...[1, -1].map((s) =>
      fin(
        [
          [0.1, 0],
          [-0.08, 0],
          [-0.24, 0.3],
        ],
        (g) => g.rotateX(s * 2.1).translate(0.42, 0, s * 0.1),
      ),
    ),
  ];
  parts.forEach((g) => g.deleteAttribute("uv"));
  const geometry = mergeGeometries(parts);
  // dark above, light below
  const normal = geometry.attributes.normal,
    colors = new Float32Array(normal.count * 3),
    back = new THREE.Color("#3f7088"),
    belly = new THREE.Color("#d8ecea"),
    mixed = new THREE.Color();
  for (let i = 0; i < normal.count; i++) {
    mixed.copy(belly).lerp(back, smooth(span(normal.getY(i), -0.45, 0.05)));
    mixed.toArray(colors, i * 3);
  }
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const skin = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35 });
  return [1.25, 1.1, 1].map((size) => {
    const dolphin = new THREE.Mesh(geometry, skin);
    dolphin.scale.setScalar(size);
    dolphin.visible = false;
    return dolphin;
  });
}
