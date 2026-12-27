// A vallam, the long black canoe of Kerala. It is 1 long for every unit of length, with both ends turned up.
import * as THREE from "three";
import { mergeGeometries, toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";
import { bake } from "./helpers";
import { lerp } from "./math";
import { wood } from "./ship";

/** width: half of its width in the middle. */
export function makeCanoe(length = 3.4, width = 0.42) {
  const group = new THREE.Group();
  const T = 40,
    U = 10;
  const rise = (t: number) => Math.abs(2 * t - 1);
  const wide = (t: number) => width * Math.pow(Math.max(1 - Math.pow(rise(t), 2.4), 0), 0.75);
  const top = (t: number) => 0.3 + 0.62 * Math.pow(rise(t), 3.4);
  const floor = (t: number) => -0.14 + 0.62 * Math.pow(rise(t), 5);
  /** Half of the width at a height y: the hull is narrower below its rail. */
  const inside = (t: number, y: number) => {
    const depth = Math.min(Math.max((top(t) - y) / (top(t) - floor(t)), 0), 1);
    return wide(t) * Math.sqrt(1 - Math.pow(depth, 2 / 0.7));
  };
  const shell = (inset: number) => {
    const v: number[] = [],
      index: number[] = [];
    for (let i = 0; i <= T; i++)
      for (let j = 0; j <= U; j++) {
        const t = i / T,
          a = (j / U) * Math.PI;
        v.push(
          (t - 0.5) * (length - inset * 4),
          lerp(top(t), floor(t) + inset, Math.pow(Math.sin(a), 0.7)),
          Math.cos(a) * Math.max(wide(t) - inset, 0),
        );
      }
    for (let i = 0; i < T; i++)
      for (let j = 0; j < U; j++) {
        const a = i * (U + 1) + j,
          b = a + U + 1;
        index.push(a, a + 1, b, b, a + 1, b + 1);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
    g.setIndex(index);
    g.computeVertexNormals();
    return g;
  };
  const add = (g: THREE.BufferGeometry, m: THREE.Material) => {
    const mesh = new THREE.Mesh(g, m);
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };
  add(shell(0), new THREE.MeshStandardMaterial({ color: "#3a2017", roughness: 0.6, side: THREE.DoubleSide }));
  add(
    shell(0.03),
    new THREE.MeshStandardMaterial({ color: "#a9713d", roughness: 0.8, side: THREE.DoubleSide }),
  );
  // rails in yellow and red, like the ship
  for (const [side, color] of [
    [1, "#ffd23f"],
    [-1, "#ffd23f"],
  ] as const) {
    const points = Array.from({ length: 25 }, (_, i) => {
      const t = i / 24;
      return new THREE.Vector3((t - 0.5) * length, top(t) + 0.01, side * wide(t));
    });
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 60, 0.022, 6), wood(color, 0.55));
  }
  // boards to stand on hide the sea inside the hull
  const board = new THREE.PlaneGeometry(length * 0.86, width * 1.7, 24, 2).rotateX(-Math.PI / 2);
  const p = board.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const t = p.getX(i) / length + 0.5;
    const y = 0.09 + 0.3 * Math.pow(rise(t), 4);
    p.setY(i, y);
    p.setZ(i, Math.sign(p.getZ(i)) * Math.max(inside(t, y) - 0.035, 0));
  }
  board.computeVertexNormals();
  add(board, new THREE.MeshStandardMaterial({ color: "#8a5a2f", roughness: 0.85, side: THREE.DoubleSide }));
  const seats = [-0.34, 0.34].map((x) =>
    new THREE.BoxGeometry(0.16, 0.035, inside(x + 0.5, 0.28) * 2 - 0.09).translate(x * length, 0.28, 0),
  );
  add(toCreasedNormals(mergeGeometries(seats), 0.7), wood("#c98d4e"));
  bake(group);
  return group;
}
