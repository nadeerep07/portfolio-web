import * as THREE from "three";
import { bake, canvasTexture, mergeGeometries, type Point } from "./helpers";
import { crate, tubeGeo, wood } from "./ship";

/** A sandbank with a cradle, a palm shed and timber, where the ship is built. */
export function makeYard() {
  const yard = new THREE.Group();
  const mesh = (g: THREE.BufferGeometry, m: THREE.Material, p?: Point | null, r?: Point) => {
    const o = new THREE.Mesh(g, m);
    if (p) o.position.fromArray(p);
    if (r) o.rotation.set(r[0], r[1], r[2]);
    o.castShadow = o.receiveShadow = true;
    yard.add(o);
    return o;
  };
  const rings = 26,
    seg = 96,
    v: number[] = [],
    ix: number[] = [],
    uv: number[] = [];
  for (let i = 0; i <= rings; i++)
    for (let j = 0; j < seg; j++) {
      const r = i / rings,
        a = (j / seg) * Math.PI * 2,
        R = r * 8.2 * (1 + 0.03 * Math.sin(a * 3 + 1) + 0.02 * Math.sin(a * 7));
      const x = 0.2 + Math.cos(a) * R,
        z = -0.5 + (Math.sin(a) * R) / 1.7;
      v.push(
        x,
        0.46 - Math.pow(r, 5) * 0.95 + 0.03 * Math.sin(x * 1.7 + z) * (1 - r) + 0.02 * Math.sin(z * 3.1),
        z,
      );
      uv.push(x / 6, z / 6);
    }
  for (let i = 0; i < rings; i++)
    for (let j = 0; j < seg; j++) {
      const a = i * seg + j,
        b = i * seg + ((j + 1) % seg);
      ix.push(a, b, a + seg, b, b + seg, a + seg);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(ix);
  g.computeVertexNormals();
  const st = canvasTexture(512, 512, (x, w) => {
    x.fillStyle = "#f6e3b0";
    x.fillRect(0, 0, w, w);
    for (let i = 0; i < 260; i++) {
      x.fillStyle = i % 3 ? "rgba(214,176,110,.35)" : "rgba(255,250,228,.6)";
      const a = (i * 97.3) % w,
        b = (i * 61.7) % w;
      x.beginPath();
      x.ellipse(a, b, 5 + (i % 7), 1.6, 0.2, 0, 7);
      x.fill();
    }
  });
  st.wrapS = st.wrapT = THREE.RepeatWrapping;
  mesh(g, new THREE.MeshStandardMaterial({ map: st, roughness: 0.95, color: "#dcd6cc" })).castShadow = false;
  const w1 = wood("#8a5a2f", 0.85),
    w2 = wood("#b98246", 0.85),
    rope = wood("#d8bd86", 0.9);
  for (const x of [-2.2, -1.2, -0.2, 0.8, 1.5]) {
    mesh(new THREE.BoxGeometry(0.22, 0.2, 0.9), w1, [x, 0.52, 0]);
    mesh(new THREE.BoxGeometry(0.18, 0.16, 0.5), w2, [x, 0.68, 0]);
  }
  for (const s of [1, -1])
    for (const [x, h] of [
      [-1.9, 1.75],
      [-0.5, 1.6],
      [0.9, 1.7],
    ])
      mesh(
        new THREE.CylinderGeometry(0.045, 0.055, h, 8),
        w2,
        [x, 0.4 + h * 0.43, s * 1.12],
        [s * -0.36, 0, 0],
      );
  // palm-leaf shed behind the ship
  const straw = canvasTexture(256, 256, (x, w) => {
      x.fillStyle = "#c99f58";
      x.fillRect(0, 0, w, w);
      for (let i = 0; i < 90; i++) {
        x.fillStyle = i % 2 ? "#b38743" : "#ddb972";
        x.fillRect((i * 37) % w, (i * 53) % w, 4, 46);
      }
      for (let i = 0; i < 6; i++) {
        x.fillStyle = "rgba(96,62,22,.4)";
        x.fillRect(0, (i * w) / 6, w, 5);
      }
    }),
    sm = new THREE.MeshStandardMaterial({ map: straw, roughness: 0.95, side: 2 });
  for (const x of [-4.6, -2.6, -0.6])
    for (const z of [-3.7, -2.3]) mesh(new THREE.CylinderGeometry(0.06, 0.07, 2.4, 8), w1, [x, 1.55, z]);
  for (const s of [1, -1])
    mesh(new THREE.BoxGeometry(5.2, 0.07, 1.5), sm, [-2.6, 2.98, -3.0 + s * 0.62], [s * 0.56, 0, 0]);
  // timber, a ladder, a barrel, a saw-horse
  for (let i = 0; i < 5; i++)
    mesh(
      new THREE.CylinderGeometry(0.13, 0.13, 2.3, 14),
      w2,
      [3.75 + (i < 3 ? (i - 1) * 0.27 : (i - 3.5) * 0.27), i < 3 ? 0.58 : 0.81, 0.9],
      [Math.PI / 2, 0, 0.5],
    );
  for (let i = 0; i < 4; i++)
    mesh(
      new THREE.BoxGeometry(2.2, 0.05, 0.24),
      wood(i % 2 ? "#e0b273" : "#d2a05d", 0.8),
      [-3.9, 0.52 + i * 0.055, 1.5 + (i % 2) * 0.05],
      [0, 0.22 + i * 0.02, 0],
    );
  {
    const l = new THREE.Group();
    for (const s of [-0.17, 0.17]) {
      const o = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 2.5, 8), w1);
      o.position.x = s;
      o.castShadow = true;
      l.add(o);
    }
    for (let i = 0; i < 7; i++) {
      const o = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.36, 6).rotateZ(Math.PI / 2), w1);
      o.position.y = -1.05 + i * 0.34;
      o.castShadow = true;
      l.add(o);
    }
    l.position.set(-1.15, 1.45, 1.38);
    l.rotation.x = -0.3;
    yard.add(l);
  }
  mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.5, 20), wood("#a5642f"), [2.7, 0.72, 1.75]);
  for (const y of [0.58, 0.86])
    mesh(new THREE.CylinderGeometry(0.207, 0.207, 0.04, 20), wood("#33454a", 0.5), [2.7, y, 1.75]);
  mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.02, 20), wood("#1b1310"), [2.7, 0.975, 1.75]);
  {
    const c = crate(0.52);
    c.position.set(3.25, 0.74, 2.05);
    c.rotation.y = 0.5;
    yard.add(c);
    c.userData.lid.rotation.x = -0.5;
  }
  mesh(new THREE.TorusGeometry(0.17, 0.05, 10, 24), rope, [2.15, 0.53, 2.2], [Math.PI / 2, 0, 0]);
  mesh(new THREE.TorusGeometry(0.13, 0.05, 10, 24), rope, [2.15, 0.61, 2.2], [Math.PI / 2, 0, 0]);
  // near palms
  const tm = wood("#9a7748", 0.9),
    lm = new THREE.MeshStandardMaterial({ color: "#23855f", roughness: 0.7, side: 2 }),
    leafGeo = (() => {
      const v: number[] = [],
        ix: number[] = [],
        n = 12;
      for (let i = 0; i <= n; i++) {
        const k = i / n,
          x = k * 1.75,
          y = 0.34 * Math.sin(k * 2.0) - 0.95 * k * k,
          wd = 0.19 * Math.sin(Math.PI * Math.min(k * 1.05 + 0.04, 1)) + 0.008;
        v.push(x, y - wd * 0.45, -wd, x, y + 0.02, 0, x, y - wd * 0.45, wd);
        if (i < n) {
          const a = i * 3;
          ix.push(a, a + 1, a + 3, a + 1, a + 4, a + 3, a + 1, a + 2, a + 4, a + 2, a + 5, a + 4);
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
      g.setIndex(ix);
      g.computeVertexNormals();
      return g;
    })();
  for (const [x, z, h, l] of [
    [-4.2, -3.9, 4.3, 0.8],
    [2.6, -3.9, 3.5, -0.5],
    [5.6, -2.6, 4.4, -0.7],
  ]) {
    mesh(
      tubeGeo(
        [
          [x, 0.3, z],
          [x + l * 0.25, 0.3 + h * 0.5, z],
          [x + l, 0.3 + h, z],
        ],
        0.1,
        20,
        8,
      ),
      tm,
    );
    const gs: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 11; i++)
      gs.push(
        leafGeo
          .clone()
          .scale(1, 1, 1.15)
          .rotateZ(0.12 * Math.sin(i * 4))
          .rotateY((i / 11) * Math.PI * 2 + x),
      );
    mesh(mergeGeometries(gs), lm, [x + l, 0.32 + h, z]);
    for (let i = 0; i < 4; i++)
      mesh(new THREE.SphereGeometry(0.09, 12, 8), wood("#7d8f3a"), [
        x + l + Math.cos(i * 1.6) * 0.12,
        0.2 + h,
        z + Math.sin(i * 1.6) * 0.12,
      ]);
  }
  bake(yard);
  return yard;
}
