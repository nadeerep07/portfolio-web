// The open-source packages: a canoe comes alongside for them, with a chest of dirhams on board.
// Its sail shows the price that the visitor types, formatted by the real dirham-kit package from npm.
import { DIRHAM_SVG_PATH_DATA, formatDirhamNumber, parseDirham } from "dirham-kit";
import * as THREE from "three";
import { FIRST_PRICE, PACKAGES } from "../content";
import { makeCanoe } from "./canoe";
import { bake, canvasTexture, type Fonts, type Point } from "./helpers";
import { clamp, damp, smooth } from "./math";
import { wav } from "./sea";
import { tubeGeo, wood } from "./ship";

const MONO = "ui-monospace, Menlo, Consolas, monospace";
/** The size of the picture on the sail. */
const [W, H] = [1024, 820];
/** Where the mast and the chest stand along the canoe. */
const [MAST, CHEST] = [-0.6, 0.82];
/** The colours of the two bands on the sail, in the order of PACKAGES. */
const BANDS = ["#1d7fc4", "#11938f"];

/** Draws the official symbol, h tall. Returns its width. */
const drawSymbol = (x: CanvasRenderingContext2D, left: number, top: number, h: number) => {
  const scale = h / 1023;
  x.save();
  x.translate(left, top);
  x.scale(scale, scale);
  x.translate(-144, -250);
  x.fill(new Path2D(DIRHAM_SVG_PATH_DATA));
  x.restore();
  return 1196 * scale;
};

export function makeGiveaway(fonts: Fonts) {
  const group = new THREE.Group();
  const add = (
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    at: Point = [0, 0, 0],
    parent: THREE.Object3D = group,
  ) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.fromArray(at);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  /* ---------- the canoe, its mast and the sail with the price ---------- */
  const canoe = makeCanoe(4.2, 0.56);
  group.add(canoe);
  add(
    tubeGeo(
      [
        [MAST, 0.1, -0.1],
        [MAST, 2.95, -0.1],
      ],
      0.038,
      4,
      10,
    ),
    wood("#6b3a20"),
  );
  add(
    tubeGeo(
      [
        [MAST - 1.05, 2.72, -0.05],
        [MAST, 2.8, -0.04],
        [MAST + 1.05, 2.72, -0.05],
      ],
      0.03,
      20,
      8,
    ),
    wood("#6b3a20"),
  );
  for (const side of [-1, 1])
    add(
      tubeGeo(
        [
          [MAST + side * 0.98, 1.12, 0.02],
          [MAST + side * 0.7, 0.3, 0.1],
        ],
        0.008,
        4,
        5,
      ),
      wood("#3c2415"),
    );

  let paint!: CanvasRenderingContext2D;
  const cloth = canvasTexture(W, H, (x) => {
    paint = x;
  });
  let price = FIRST_PRICE;
  let chosen = 0;
  const draw = () => {
    const x = paint;
    const band = BANDS[chosen];
    x.fillStyle = "#fff8e6";
    x.fillRect(0, 0, W, H);
    x.fillStyle = "rgba(150,110,70,.16)";
    for (let i = 1; i < 8; i++) x.fillRect((i * W) / 8, 0, 3, H);
    x.fillStyle = band;
    x.fillRect(0, 0, W, 92);
    x.fillRect(0, H - 150, W, 150);
    x.fillStyle = "#ffd23f";
    x.fillRect(0, 92, W, 16);
    x.fillRect(0, H - 166, W, 16);

    const amount = parseDirham(price);
    let text = "Not a price";
    try {
      if (amount !== null) text = formatDirhamNumber(amount);
    } catch {
      // too large to be a price
    }
    const room = W - 96;
    x.fillStyle = "#0b2f3a";
    x.textAlign = "left";
    let size = 230;
    const symbol = () => (amount === null ? 0 : size * 0.95);
    do {
      x.font = `760 ${size}px ${fonts.body}`;
      if (x.measureText(text).width + symbol() <= room) break;
      size -= 6;
    } while (size > 60);
    const wide = x.measureText(text).width + symbol();
    const left = (W - wide) / 2;
    const base = 405 + size * 0.33;
    if (amount !== null) drawSymbol(x, left, base - size * 0.665, size * 0.68);
    x.fillText(text, left + symbol(), base);

    x.fillStyle = "#fff";
    x.textAlign = "center";
    x.font = `600 56px ${MONO}`;
    x.fillText(PACKAGES[chosen].code.replace("price", price.trim().slice(0, 12) || "price"), W / 2, H - 57);
    cloth.needsUpdate = true;
  };
  draw();

  const wind = { value: 0 };
  const sail = add(
    new THREE.PlaneGeometry(2, 1.6, 26, 18),
    new THREE.MeshStandardMaterial({
      map: cloth,
      side: THREE.DoubleSide,
      roughness: 0.85,
      emissive: "#fff",
      emissiveMap: cloth,
      emissiveIntensity: 0.24,
    }),
    [MAST, 1.92, 0],
  );
  const canvas = sail.material as THREE.MeshStandardMaterial;
  canvas.onBeforeCompile = (shader) => {
    shader.uniforms.wind = wind;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nuniform float wind;")
      .replace(
        "#include <beginnormal_vertex>",
        `float side=(uv.x-.5)*2.,down=1.-uv.y;float wave=wind+down*3.2+side*1.4;
        vec3 objectNormal=normalize(vec3(side*.34*down+.03*cos(wave)*down,-.2*(1.-2.*down),1.));`,
      )
      .replace(
        "#include <begin_vertex>",
        `vec3 transformed=position;transformed.z+=.2*(1.-side*side)*sin(down*2.7)+.028*sin(wave)*down;transformed.x*=1.-.05*down;`,
      );
  };

  /* ---------- the chest ---------- */
  const chest = new THREE.Group();
  // on the boards, between the planks: a wider or longer chest would come through the side of the canoe
  chest.position.set(CHEST, 0.15, 0);
  group.add(chest);
  const brass = new THREE.MeshStandardMaterial({
    color: "#e2a63a",
    metalness: 0.5,
    roughness: 0.35,
    emissive: "#c98218",
    emissiveIntensity: 0.16,
  });
  const board = wood("#8a4a26", 0.65);
  const [w, h, d] = [0.86, 0.44, 0.54];
  const still = new THREE.Group();
  chest.add(still);
  for (const z of [-d / 2, d / 2]) add(new THREE.BoxGeometry(w, h, 0.05), board, [0, h / 2, z], still);
  for (const x of [-w / 2, w / 2]) add(new THREE.BoxGeometry(0.05, h, d + 0.05), board, [x, h / 2, 0], still);
  add(new THREE.BoxGeometry(w, 0.04, d), wood("#4a2614"), [0, 0.03, 0], still);
  for (const x of [-0.34, 0.34]) {
    add(new THREE.BoxGeometry(0.075, h + 0.02, 0.075), brass, [x, h / 2, d / 2], still);
    add(new THREE.BoxGeometry(0.075, h + 0.02, 0.075), brass, [x, h / 2, -d / 2], still);
  }
  add(new THREE.BoxGeometry(w + 0.08, 0.05, 0.075), brass, [0, h - 0.01, d / 2], still);
  add(new THREE.BoxGeometry(w + 0.08, 0.05, 0.075), brass, [0, 0.03, d / 2], still);
  add(new THREE.BoxGeometry(0.17, 0.19, 0.05), brass, [0, h - 0.1, d / 2 + 0.035], still);
  add(
    new THREE.CylinderGeometry(0.026, 0.026, 0.02, 14).rotateX(Math.PI / 2),
    wood("#3c2415"),
    [0, h - 0.09, d / 2 + 0.062],
    still,
  );
  // the lid leans back on its hinge
  const lid = new THREE.Group();
  lid.position.set(0, h, -d / 2);
  lid.rotation.x = -1.92;
  still.add(lid);
  const dome = (radius: number, length: number) =>
    new THREE.CylinderGeometry(radius, radius, length, 32, 1, true, 0, Math.PI).rotateZ(Math.PI / 2);
  const inner = new THREE.MeshStandardMaterial({ color: "#b5392c", roughness: 0.8, side: THREE.BackSide });
  const outer = new THREE.MeshStandardMaterial({ color: "#8a4a26", roughness: 0.65 });
  add(dome(d / 2 + 0.02, w + 0.04), outer, [0, 0, d / 2], lid);
  add(dome(d / 2 - 0.005, w + 0.02), inner, [0, 0, d / 2], lid).receiveShadow = false;
  // both ends are thick boards that hold the curved planks, and two strips close the rim
  const end = new THREE.Shape().absarc(0, 0, d / 2 + 0.032, 0, Math.PI);
  for (const x of [-w / 2 - 0.035, w / 2 - 0.01])
    add(
      new THREE.ExtrudeGeometry(end, { depth: 0.045, bevelEnabled: false, curveSegments: 32 }).rotateY(
        Math.PI / 2,
      ),
      outer,
      [x, 0, d / 2],
      lid,
    );
  for (const z of [-0.008, d + 0.008])
    add(new THREE.BoxGeometry(w + 0.02, 0.024, 0.04), outer, [0, 0.004, z], lid);
  for (const x of [-0.34, 0.34]) add(dome(d / 2 + 0.034, 0.075), brass, [x, 0, d / 2], lid);
  bake(still);

  /* ---------- coins: a heap in the chest, and some that jump out when the price changes ---------- */
  const gold = new THREE.MeshStandardMaterial({
    color: "#f7bd39",
    metalness: 0.55,
    roughness: 0.28,
    emissive: "#d98d12",
    emissiveIntensity: 0.28,
  });
  const chance = (i: number, n: number) => Math.abs((Math.sin(i * 127.1 + n * 311.7) * 43758.5) % 1);
  const [HEAP, LOOSE] = [96, 16];
  const coins = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.082, 0.082, 0.018, 22),
    gold,
    HEAP + LOOSE,
  );
  coins.castShadow = coins.receiveShadow = true;
  coins.frustumCulled = false;
  const dummy = new THREE.Object3D();
  for (let i = 0; i < HEAP; i++) {
    const [x, z] = [(chance(i, 1) - 0.5) * (w - 0.16), (chance(i, 2) - 0.5) * (d - 0.16)];
    const heap = 0.17 * (1 - (x / 0.5) ** 2) * (1 - (z / 0.34) ** 2);
    dummy.position.set(x, h - 0.07 + heap * (0.55 + 0.6 * chance(i, 3)), z);
    dummy.rotation.set(
      (chance(i, 4) - 0.5) * 1.3 + z * 1.1,
      chance(i, 5) * 6,
      (chance(i, 6) - 0.5) * 1.3 - x * 0.7,
    );
    dummy.updateMatrix();
    coins.setMatrixAt(i, dummy.matrix);
  }
  chest.add(coins);
  let jump = 9;
  const throwCoins = (dt: number) => {
    if (jump > 1.6) return;
    jump += dt;
    for (let i = 0; i < LOOSE; i++) {
      const k = Math.max(jump - i * 0.022, 0);
      const up = 2.1 + 1.5 * chance(i, 7);
      const y = h + up * k - 3.4 * k * k;
      dummy.position.set(
        (chance(i, 8) - 0.5) * (0.4 + 1.1 * k),
        y,
        (chance(i, 9) - 0.5) * (0.3 + 0.7 * k) + 0.1 * k,
      );
      dummy.rotation.set(k * (6 + 8 * chance(i, 10)), k * 5, chance(i, 11) * 6);
      dummy.scale.setScalar(k > 0 && y > 0.1 ? 1 : 0.0001);
      dummy.updateMatrix();
      coins.setMatrixAt(HEAP + i, dummy.matrix);
    }
    dummy.scale.setScalar(1);
    coins.instanceMatrix.needsUpdate = true;
  };
  throwCoins(0);

  /* ---------- the big coin above the chest ---------- */
  const R = 0.4;
  /** How high it floats. */
  const HOVER = 1.6;
  const face = canvasTexture(512, 512, (x) => {
    const shine = x.createLinearGradient(90, 40, 430, 480);
    shine.addColorStop(0, "#ffe08a");
    shine.addColorStop(0.5, "#f5b935");
    shine.addColorStop(1, "#d98f17");
    x.fillStyle = shine;
    x.fillRect(0, 0, 512, 512);
    x.lineWidth = 10;
    for (const [shift, color] of [
      [4, "#a8660a"],
      [-4, "#fff0b8"],
      [0, "#eaa726"],
    ] as const) {
      x.strokeStyle = x.fillStyle = color;
      x.beginPath();
      x.arc(256 + shift * 0.6, 256 + shift, 206, 0, 7);
      x.stroke();
      drawSymbol(x, 128 + shift * 0.7, 147 + shift, 218);
    }
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2;
      for (const [shift, color] of [
        [2, "#a8660a"],
        [-1, "#ffe9a6"],
      ] as const) {
        x.fillStyle = color;
        x.beginPath();
        x.arc(256 + Math.cos(a) * 230 + shift, 256 + Math.sin(a) * 230 + shift, 6, 0, 7);
        x.fill();
      }
    }
  });
  const minted = new THREE.MeshStandardMaterial({
    map: face,
    metalness: 0.3,
    roughness: 0.3,
    emissive: "#fff",
    emissiveMap: face,
    emissiveIntensity: 0.3,
  });
  const coin = new THREE.Group();
  const edge = new THREE.CylinderGeometry(R, R, 0.075, 90, 1, true).rotateX(Math.PI / 2);
  {
    // a milled edge
    const p = edge.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const k = i % 2 ? 1 : 0.985;
      p.setXY(i, p.getX(i) * k, p.getY(i) * k);
    }
    edge.computeVertexNormals();
  }
  add(edge, gold, [0, 0, 0], coin);
  for (const side of [1, -1]) {
    const disc = add(new THREE.CircleGeometry(R, 72), minted, [0, 0, side * 0.0375], coin);
    if (side < 0) disc.rotation.y = Math.PI;
  }
  coin.position.set(CHEST + 0.04, HOVER, 0.1);
  group.add(coin);

  let spin = 0;
  let turn = 0;
  /** Coins jump and the big one spins. */
  const cheer = () => {
    jump = jump > 0.45 ? 0 : jump;
    spin = 9;
  };

  return {
    group,
    /** What the visitor can click: the chest and the big coin. */
    treasure: [chest, coin],
    setPrice(text: string) {
      if (text === price) return;
      price = text;
      draw();
      cheer();
    },
    setPackage(index: number) {
      if (index === chosen) return;
      chosen = index;
      draw();
      cheer();
    },
    /** x: where the canoe is beside the ship. */
    step(t: number, dt: number, x: number) {
      wind.value = t * 2.6;
      group.position.x = x;
      const { z } = group.position;
      group.position.y = (wav(x - 1, z, t) + wav(x + 1, z, t)) * 0.36 + 0.03;
      group.rotation.set(Math.sin(t * 0.9) * 0.025, 0.2, (wav(x + 1, z, t) - wav(x - 1, z, t)) * 0.24);
      spin = damp(spin, 0, 1.7, dt);
      turn += spin * dt;
      // it comes to rest with a face to the visitor, and sways a little
      if (spin < 1.5) turn = damp(turn, Math.round(turn / Math.PI) * Math.PI, 1.6, dt);
      coin.rotation.y = turn + Math.sin(t * 0.8) * 0.5;
      coin.position.y = HOVER + Math.sin(t * 1.5) * 0.035 + smooth(clamp(spin / 9)) * 0.16;
      throwCoins(dt);
    },
  };
}
