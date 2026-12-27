// Twenty-one signal flags, one per tool, hung in the shape of a sail (6 + 5 + 4 + 3 + 2 + 1).
import {
  siAndroidstudio,
  siAppstore,
  siCss,
  siDart,
  siFigma,
  siFirebase,
  siFlutter,
  siGit,
  siGithub,
  siGithubactions,
  siGoogleplay,
  siHtml5,
  siJavascript,
  siMongodb,
  siNextdotjs,
  siNodedotjs,
  siPostgresql,
  siPostman,
  siReact,
  siSupabase,
  type SimpleIcon,
} from "simple-icons";
import * as THREE from "three";
import { canvasTexture, type Fonts } from "./helpers";
import { lerp } from "./math";
import { tubeGeo } from "./ship";

// Cloth and mark for every tool, in the order of TOOLS. AWS has no free logo, so its word is painted by hand.
const CLOTH: { icon?: SimpleIcon; back: string; mark: string }[] = [
  { icon: siFlutter, back: "#0b5fb0", mark: "#ffffff" },
  { icon: siDart, back: "#e8f6ff", mark: "#0175c2" },
  { icon: siNextdotjs, back: "#111111", mark: "#ffffff" },
  { icon: siReact, back: "#20303c", mark: "#61dafb" },
  { icon: siNodedotjs, back: "#3c873a", mark: "#ffffff" },
  { icon: siJavascript, back: "#f7df1e", mark: "#17120a" },
  { icon: siMongodb, back: "#0f4a35", mark: "#4fd66b" },
  { icon: siPostgresql, back: "#336791", mark: "#ffffff" },
  { icon: siFirebase, back: "#ffca28", mark: "#dd2c00" },
  { back: "#232f3e", mark: "#ff9900" },
  { icon: siGithubactions, back: "#dcebff", mark: "#2088ff" },
  { icon: siGit, back: "#f05032", mark: "#ffffff" },
  { icon: siGithub, back: "#f7efdc", mark: "#181717" },
  { icon: siGoogleplay, back: "#ffffff", mark: "#0c8f55" },
  { icon: siAppstore, back: "#0d84f0", mark: "#ffffff" },
  { icon: siAndroidstudio, back: "#d9f7e4", mark: "#1f9d57" },
  { icon: siHtml5, back: "#e34f26", mark: "#ffffff" },
  { icon: siCss, back: "#1572b6", mark: "#ffffff" },
  { icon: siFigma, back: "#ffe3da", mark: "#f24e1e" },
  { icon: siPostman, back: "#ff6c37", mark: "#ffffff" },
  { icon: siSupabase, back: "#1c2b26", mark: "#3ecf8e" },
];
// biggest tools first along the top edge of the sail, then down
const SPOT = (() => {
  const all: { c: number; r: number; d: number }[] = [];
  for (let c = 0; c < 6; c++) for (let r = 0; r < 6 - c; r++) all.push({ c, r, d: 5 - c - r });
  return all.sort((a, b) => a.d - b.d || a.c - b.c);
})();

export function makeFlags(fonts: Fonts) {
  const g = new THREE.Group(),
    U = { t: { value: 0 } },
    W = 0.64,
    H = 0.46,
    geo = new THREE.PlaneGeometry(W, H, 12, 5).translate(-W / 2 - 0.012, 0, 0);
  g.visible = false;
  const rope = new THREE.MeshStandardMaterial({ color: "#3c2415", roughness: 0.8 });
  for (let c = 0; c < 6; c++) {
    const x = -0.85 + c * 0.73,
      y = 2.15 + 0.762 * (3.05 - x) + 0.08;
    g.add(
      new THREE.Mesh(
        tubeGeo(
          [
            [x, y, 0.12],
            [x, (y + 1.2) / 2, 0.4],
            [x, 1.1, 0.5],
          ],
          0.008,
          10,
          5,
        ),
        rope,
      ),
    );
  }
  const flags = CLOTH.map(({ icon, back: bg, mark: fg }, i) => {
    const map = canvasTexture(320, 230, (x, w, h) => {
      x.fillStyle = bg;
      x.fillRect(0, 0, w, h);
      x.fillStyle = "#fffaf0";
      x.fillRect(w - 16, 0, 16, h);
      x.fillStyle = "rgba(0,0,0,.18)";
      x.fillRect(w - 18, 0, 2, h);
      const s = 140;
      x.save();
      x.translate((w - 16) / 2 - s / 2, h / 2 - s / 2);
      x.scale(s / 24, s / 24);
      x.fillStyle = fg;
      if (!icon) {
        x.setTransform(1, 0, 0, 1, 0, 0);
        x.font = `800 92px ${fonts.body}`;
        x.textAlign = "center";
        x.fillText("aws", (w - 16) / 2, 122);
        x.strokeStyle = fg;
        x.lineWidth = 11;
        x.lineCap = "round";
        x.beginPath();
        x.arc((w - 16) / 2, 66, 106, 0.31 * Math.PI, 0.69 * Math.PI);
        x.stroke();
      } else x.fill(new Path2D(icon.path));
      x.restore();
    });
    const m = new THREE.MeshStandardMaterial({
        map,
        side: 2,
        roughness: 0.85,
        emissive: "#fff",
        emissiveMap: map,
        emissiveIntensity: 0.32,
      }),
      ph = { value: i * 1.9 };
    m.onBeforeCompile = (s) => {
      s.uniforms.uT = U.t;
      s.uniforms.uP = ph;
      s.vertexShader = s.vertexShader
        .replace("#include <common>", "#include <common>\nuniform float uT,uP;")
        .replace(
          "#include <beginnormal_vertex>",
          `float fk=1.-uv.x;float fa=fk*6.5-uT*4.6+uP+position.y*1.4;vec3 objectNormal=normalize(vec3(cos(fa)*.52*fk+.1*sin(fa),0.,1.));`,
        )
        .replace(
          "#include <begin_vertex>",
          `vec3 transformed=position;transformed.z+=sin(fa)*.058*fk;transformed.y+=-.05*fk*fk+.012*sin(fa*.7)*fk;transformed.x+=.03*fk*fk;`,
        );
    };
    const o = new THREE.Mesh(geo, m),
      s = SPOT[i],
      x = -0.85 + s.c * 0.73;
    o.position.set(x, 1.78 + s.r * 0.54, 0.3 + 0.035 * (5 - s.r));
    o.userData = { i, p: o.position.clone(), h: 0 };
    g.add(o);
    return o;
  });
  return {
    group: g,
    flags,
    /** on: the chosen flag, held forward. hover: the flag under the mouse, or -1. */
    step(t: number, dt: number, on: number, hover: number, night: number) {
      U.t.value = t;
      flags.forEach((o, i) => {
        const u = o.userData,
          k = i === on ? 1 : i === hover ? 0.45 : 0;
        u.h += (k - u.h) * (1 - Math.exp(-dt * 9));
        o.scale.setScalar(1 + u.h * 0.62);
        o.position.set(u.p.x + u.h * 0.22, u.p.y, u.p.z + u.h * 0.5);
        o.material.emissiveIntensity = lerp(0.32, 0.5, night) + u.h * 0.12;
      });
    },
  };
}
