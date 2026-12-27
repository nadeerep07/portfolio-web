import type * as THREE from "three";
import { color } from "./helpers";
import { clamp } from "./math";

type Palette = Record<"top" | "hor" | "sun" | "deep" | "mid" | "lite" | "foam" | "key" | "amb", THREE.Color>;
const P = (
  top: string,
  hor: string,
  sun: string,
  deep: string,
  mid: string,
  lite: string,
  foam: string,
  key: string,
  amb: string,
): Palette => ({
  top: color(top),
  hor: color(hor),
  sun: color(sun),
  deep: color(deep),
  mid: color(mid),
  lite: color(lite),
  foam: color(foam),
  key: color(key),
  amb: color(amb),
});
const morning = P(
  "#a9ddd3",
  "#fdf0cf",
  "#ff5f57",
  "#0d6670",
  "#148a8a",
  "#5cc3b4",
  "#f4fff8",
  "#fff1d6",
  "#bfe6e0",
);
const noon = P(
  "#8ed4e4",
  "#f2f8dc",
  "#ffcf33",
  "#0a6780",
  "#1290a3",
  "#63cfd0",
  "#ffffff",
  "#fff6e0",
  "#c4ecee",
);
const gold = P(
  "#ffd37e",
  "#fff2c9",
  "#ff7a3c",
  "#0f5f6b",
  "#1f8582",
  "#f0c27a",
  "#fffaf0",
  "#ffe2a8",
  "#f0dcb4",
);
const dusk = P(
  "#f59a86",
  "#ffd99a",
  "#ff4b4b",
  "#0f4f63",
  "#1d7382",
  "#f0a78c",
  "#fff1de",
  "#ffd2a0",
  "#d8a7a0",
);
const night = P(
  "#0b1f3f",
  "#27557a",
  "#fdf3da",
  "#061a30",
  "#0c3149",
  "#3f7f97",
  "#b9dfe6",
  "#9fc4ff",
  "#2c4a72",
);
const deepNight = P(
  "#07283a",
  "#1f6076",
  "#fdf3da",
  "#04202c",
  "#0a3a4a",
  "#3b8894",
  "#b9dfe6",
  "#9fe0ff",
  "#24545f",
);
const violet = P(
  "#1c1746",
  "#5b3f82",
  "#ffd9b0",
  "#0f1236",
  "#1f2458",
  "#6a5f9f",
  "#d9d0ee",
  "#c4b8ff",
  "#40386c",
);
const dawn = P(
  "#14254f",
  "#a8566a",
  "#ffb08a",
  "#081c33",
  "#133a54",
  "#a86c74",
  "#ffe0cf",
  "#ffc2a6",
  "#454a74",
);
/** The palettes along the route, for every sky in the order of SKIES. */
const same = (palette: Palette) => Array<Palette>(9).fill(palette);
const ROUTES = [
  same(morning),
  same(noon),
  // home  about build apps stack open tools work start
  [dusk, dusk, gold, gold, gold, gold, gold, gold, dusk],
  [night, night, deepNight, deepNight, deepNight, deepNight, violet, violet, dawn],
];
const LAST = ROUTES[0].length - 1;
/** The colours in use at this moment. Materials and shaders point at these objects. */
export const PAL = P("#000", "#000", "#000", "#000", "#000", "#000", "#000", "#000", "#000");
const NAMES = Object.keys(PAL) as (keyof Palette)[];
const part = color("#000");
/** Blends the palettes for a place p on the route. shares: how much of each sky is there. Together they are 1. */
export function mixPalette(p: number, shares: number[]) {
  const i = clamp(Math.floor(p), 0, LAST);
  const j = Math.min(i + 1, LAST);
  for (const name of NAMES) {
    PAL[name].setRGB(0, 0, 0);
    ROUTES.forEach((route, sky) => {
      if (shares[sky] < 0.0005) return;
      PAL[name].add(
        part
          .copy(route[i][name])
          .lerp(route[j][name], p - i)
          .multiplyScalar(shares[sky]),
      );
    });
  }
}
