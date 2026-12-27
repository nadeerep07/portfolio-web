import * as THREE from "three";
import { mergeGeometries, toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";

export { mergeGeometries };

export type Point = number[];
export type Draw = (x: CanvasRenderingContext2D, w: number, h: number) => void;

/** Font families for text that is painted into textures. */
export interface Fonts {
  display: string;
  body: string;
}

export const color = (value: string) => new THREE.Color(value);
export const v2 = (p: Point) => new THREE.Vector2(p[0], p[1]);
export const v3 = (p: Point) => new THREE.Vector3(p[0], p[1], p[2]);

/** A rectangle with the soft, continuous corners of a phone. */
export function roundedShape(w: number, h: number, r: number, n = 2.7) {
  const shape = new THREE.Shape();
  const power = 2 / n;
  const steps = 12;
  let first = true;
  for (const [sx, sy, quarter] of [
    [1, 1, 0],
    [-1, 1, 1],
    [-1, -1, 2],
    [1, -1, 3],
  ]) {
    for (let i = 0; i <= steps; i++) {
      const a = ((quarter % 2 ? 1 - i / steps : i / steps) * Math.PI) / 2;
      const x = sx * (w / 2 - r + r * Math.pow(Math.max(Math.cos(a), 0), power));
      const y = sy * (h / 2 - r + r * Math.pow(Math.max(Math.sin(a), 0), power));
      if (first) shape.moveTo(x, y);
      else shape.lineTo(x, y);
      first = false;
    }
  }
  shape.closePath();
  return shape;
}

/** A flat rounded rectangle, with its texture stretched over the whole face. */
export function face(w: number, h: number, r: number, n?: number) {
  const geometry = new THREE.ShapeGeometry(roundedShape(w, h, r, n));
  const p = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  return geometry;
}

/** A rounded rectangle with thickness and softened edges. */
export function slab(w: number, h: number, r: number, d: number, bevel = 0.02, n = 2.7, segments = 4) {
  const geometry = new THREE.ExtrudeGeometry(
    roundedShape(w - 2 * bevel, h - 2 * bevel, Math.max(r - bevel, 0.01), n),
    {
      depth: d - 2 * bevel,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: segments,
    },
  );
  geometry.translate(0, 0, -(d - 2 * bevel) / 2);
  return toCreasedNormals(geometry, 0.7);
}

const isMesh = (o: THREE.Object3D): o is THREE.Mesh => (o as THREE.Mesh).isMesh === true;

/** Joins the still meshes of a group that share a material, so that they draw in one call. */
export function bake(root: THREE.Object3D, skip: THREE.Object3D[] = []) {
  root.updateMatrixWorld(true);
  const inverse = root.matrixWorld.clone().invert();
  const groups = new Map<
    string,
    { material: THREE.Material; cast: boolean; receive: boolean; parts: THREE.BufferGeometry[] }
  >();
  const gone: THREE.Object3D[] = [];

  const walk = (o: THREE.Object3D) => {
    if (skip.includes(o)) return;
    for (const child of o.children) walk(child);
    if (!isMesh(o) || o === root || (o as THREE.InstancedMesh).isInstancedMesh || Array.isArray(o.material))
      return;
    const part = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    for (const name of Object.keys(part.attributes)) {
      if (!["position", "normal", "uv"].includes(name)) part.deleteAttribute(name);
    }
    if (!part.attributes.uv) {
      part.setAttribute(
        "uv",
        new THREE.BufferAttribute(new Float32Array(part.attributes.position.count * 2), 2),
      );
    }
    part.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inverse, o.matrixWorld));
    part.clearGroups();
    const id = `${o.material.uuid}${o.castShadow}${o.receiveShadow}`;
    const group = groups.get(id) ?? {
      material: o.material,
      cast: o.castShadow,
      receive: o.receiveShadow,
      parts: [],
    };
    group.parts.push(part);
    groups.set(id, group);
    gone.push(o);
  };

  walk(root);
  gone.forEach((o) => o.removeFromParent());
  for (const { material, cast, receive, parts } of groups.values()) {
    const mesh = new THREE.Mesh(mergeGeometries(parts), material);
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    root.add(mesh);
  }
}

const loader = new THREE.TextureLoader();

const prepare = <T extends THREE.Texture>(texture: T) => {
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
};

/** Resolves when the picture is ready to draw. */
export const loadTexture = async (url: string) => prepare(await loader.loadAsync(url));

/** A texture that stays empty until load() is called. */
export function deferredTexture(url: string) {
  const texture = prepare(new THREE.Texture());
  let loading: Promise<void> | undefined;
  const fetchPicture = async () => {
    const image = await new THREE.ImageLoader().loadAsync(url);
    await image.decode();
    texture.image = image;
    texture.needsUpdate = true;
  };
  return { texture, load: () => (loading ??= fetchPicture()) };
}

export function canvasTexture(w: number, h: number, draw: Draw) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext("2d")!, w, h);
  return prepare(new THREE.CanvasTexture(canvas));
}

/** Soft boxes in a coloured room, used for reflections. Panels are [width, height, x, y, z, strength]. */
export function studio(renderer: THREE.WebGLRenderer, room: string, panels: number[][]) {
  const scene = new THREE.Scene();
  scene.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(20, 32, 16),
      new THREE.MeshBasicMaterial({ color: room, side: THREE.BackSide }),
    ),
  );
  for (const [w, h, x, y, z, strength] of panels) {
    const panel = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(strength, strength, strength),
        side: THREE.DoubleSide,
      }),
    );
    panel.position.set(x, y, z);
    panel.lookAt(0, 0, 0);
    scene.add(panel);
  }
  const generator = new THREE.PMREMGenerator(renderer);
  const texture = generator.fromScene(scene, 0.015).texture;
  generator.dispose();
  return texture;
}

/** A phone, 2 wide and 4.16 tall, with its screen facing +z. */
export function makePhone(map: THREE.Texture, frame = "#c9c2b6") {
  const [w, h, d, r] = [2, 4.16, 0.235, 0.36];
  const [screenW, screenH, screenR] = [1.87, 4.03, 0.3];
  const group = new THREE.Group();
  const metal = new THREE.MeshPhysicalMaterial({
    color: frame,
    metalness: 0.9,
    roughness: 0.32,
    clearcoat: 0.3,
  });

  const body = new THREE.Mesh(slab(w, h, r, d, 0.06, 2.7, 6), metal);
  body.castShadow = true;
  const glass = new THREE.Mesh(
    face(w - 0.055, h - 0.055, r - 0.03),
    new THREE.MeshPhysicalMaterial({ color: "#040405", roughness: 0.12, clearcoat: 1 }),
  );
  glass.position.z = d / 2 + 0.003;
  const screen = new THREE.Mesh(face(screenW, screenH, screenR), new THREE.MeshBasicMaterial({ map }));
  screen.position.z = d / 2 + 0.009;
  const island = new THREE.Mesh(face(0.5, 0.145, 0.072, 2), new THREE.MeshBasicMaterial({ color: "#000" }));
  island.position.set(0, screenH / 2 - 0.175, d / 2 + 0.014);
  group.add(body, glass, screen, island);

  for (const [side, y, length] of [
    [-1, 1.22, 0.17],
    [-1, 0.84, 0.32],
    [-1, 0.43, 0.32],
    [1, 0.72, 0.5],
  ]) {
    const button = new THREE.Mesh(slab(0.05, length, 0.02, 0.085, 0.012), metal);
    button.position.set(side * (w / 2 + 0.008), y, 0);
    group.add(button);
  }
  return { group, screen };
}
