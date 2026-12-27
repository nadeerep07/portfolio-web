// The Arabian Sea as a toy map. Real coastlines, three ports, and the ship as the marker.
import * as THREE from "three";
import LAND from "./coastlines";
import { bake, canvasTexture, color, type Fonts, type Point } from "./helpers";
import { clamp, lerp, smooth } from "./math";
import { tubeGeo, wood } from "./ship";
import { PAL } from "./palette";

const K = 0.5,
  LON = 60,
  LAT = 19,
  cosL = Math.cos((LAT * Math.PI) / 180);
const at = (lon: number, lat: number, y = 0) =>
  new THREE.Vector3((lon - LON) * K * cosL, y, -(lat - LAT) * K);
const TOP = 0.2;

export function makeMap(ship: THREE.Group, fonts: Fonts) {
  const g = new THREE.Group();
  g.visible = false;
  const add = (
    geo: THREE.BufferGeometry,
    m: THREE.Material,
    p: Point | null,
    r: Point | null,
    par: THREE.Object3D,
  ) => {
    const o = new THREE.Mesh(geo, m);
    if (p) o.position.fromArray(p);
    if (r) o.rotation.set(r[0], r[1], r[2]);
    o.castShadow = o.receiveShadow = true;
    par.add(o);
    return o;
  };

  /* painted land: desert, green Kerala, brown mountains */
  const B = [8, -14, 104, 52],
    TW = 2048,
    TH = Math.round((TW * (B[3] - B[1])) / ((B[2] - B[0]) * cosL)),
    px = (lon: number, lat: number): [number, number] => [
      ((lon - B[0]) / (B[2] - B[0])) * TW,
      ((B[3] - lat) / (B[3] - B[1])) * TH,
    ];
  const trace = (x: CanvasRenderingContext2D, pts: Point[]) => {
    x.beginPath();
    pts.forEach((p, i) => {
      const [a, b] = px(p[0], p[1]);
      if (i) x.lineTo(a, b);
      else x.moveTo(a, b);
    });
  };
  const path = (x: CanvasRenderingContext2D, pts: Point[]) => {
    trace(x, pts);
    x.closePath();
  };
  const blob = (x: CanvasRenderingContext2D, c: string, pts: Point[], w: number) => {
    x.strokeStyle = c;
    x.lineWidth = w;
    x.lineCap = x.lineJoin = "round";
    trace(x, pts);
    x.stroke();
  };
  const paint = canvasTexture(TW, TH, (x) => {
    x.fillStyle = "#f3dba2";
    x.fillRect(0, 0, TW, TH);
    blob(
      x,
      "#ecca86",
      [
        [42, 24],
        [47, 21],
        [52, 19],
      ],
      150,
    );
    blob(
      x,
      "#e6bd74",
      [
        [45, 19],
        [50, 18.4],
        [54, 20],
      ],
      60,
    );
    blob(
      x,
      "#ecca86",
      [
        [28, 24],
        [32, 20],
        [30, 14],
      ],
      110,
    );
    blob(
      x,
      "#cfd08c",
      [
        [32, 9],
        [38, 9],
        [44, 7],
      ],
      150,
    );
    blob(
      x,
      "#dcae6d",
      [
        [46, 34],
        [50, 31],
        [54, 28.6],
        [58, 27.6],
      ],
      62,
    );
    blob(
      x,
      "#cf9a58",
      [
        [47, 33.4],
        [51, 30.6],
        [55, 28.4],
      ],
      26,
    );
    blob(
      x,
      "#cf9a58",
      [
        [56.3, 25.4],
        [57.2, 23.6],
        [59, 22.8],
      ],
      15,
    );
    blob(
      x,
      "#e9cf92",
      [
        [60, 33],
        [66, 31],
        [70, 34],
      ],
      130,
    );
    blob(
      x,
      "#c4cf86",
      [
        [72, 25],
        [78, 26],
        [86, 25],
        [92, 25],
      ],
      190,
    );
    blob(
      x,
      "#b4c777",
      [
        [76, 20],
        [80, 18],
        [84, 21],
      ],
      170,
    );
    blob(
      x,
      "#9fbe6a",
      [
        [78.6, 15],
        [78.8, 11],
        [78.2, 9],
      ],
      90,
    );
    blob(
      x,
      "#5fa765",
      [
        [73.2, 19.6],
        [74, 16],
        [75.2, 12.8],
        [76.6, 9.6],
        [77.4, 8.3],
      ],
      34,
    );
    blob(
      x,
      "#3f8f58",
      [
        [73.8, 17],
        [75.4, 12.6],
        [76.9, 9.6],
      ],
      13,
    );
    blob(
      x,
      "#7fb56a",
      [
        [80.6, 7.4],
        [80.8, 8.6],
      ],
      50,
    );
    LAND.forEach((l) => {
      path(x, l);
      x.strokeStyle = "#fff3cf";
      x.lineWidth = 13;
      x.lineJoin = "round";
      x.stroke();
    });
  });
  /* sea mask: rings that follow the coast, as on old charts */
  const mask = canvasTexture(TW, TH, (x) => {
    x.fillStyle = "#000";
    x.fillRect(0, 0, TW, TH);
    x.lineJoin = "round";
    [
      [104, 46],
      [70, 92],
      [40, 148],
      [15, 255],
    ].forEach(([w, v]) =>
      LAND.forEach((l) => {
        path(x, l);
        x.strokeStyle = x.fillStyle = `rgb(${v},${v},${v})`;
        x.lineWidth = w;
        x.stroke();
        x.fill();
      }),
    );
  });
  mask.colorSpace = THREE.NoColorSpace;
  const a = at(B[0], B[3]),
    b = at(B[2], B[1]),
    seaG = new THREE.PlaneGeometry(b.x - a.x, b.z - a.z)
      .rotateX(-Math.PI / 2)
      .translate((a.x + b.x) / 2, 0, (a.z + b.z) / 2),
    U = {
      t: { value: 0 },
      mask: { value: mask },
      deep: { value: PAL.deep },
      mid: { value: PAL.mid },
      lite: { value: PAL.lite },
      foam: { value: PAL.foam },
      boat: { value: new THREE.Vector4() },
    };
  const sea = new THREE.Mesh(
    seaG,
    new THREE.ShaderMaterial({
      uniforms: U,
      vertexShader:
        "varying vec2 u;varying vec3 w;void main(){u=uv;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}",
      fragmentShader: `varying vec2 u;varying vec3 w;uniform float t;uniform sampler2D mask;uniform vec3 deep,mid,lite,foam;uniform vec4 boat;
    float st(float e,float x){float f=fwidth(x)+1e-4;return smoothstep(e-f,e+f,x);}
    void main(){vec2 q=u+vec2(sin(w.z*2.6+t*.8),cos(w.x*2.2+t*.7))*.0011;float m=texture2D(mask,q).r;
    vec3 c=mix(deep,mid,.55);c=mix(c,mid,st(.09,m));c=mix(c,mix(mid,lite,.34),st(.27,m));c=mix(c,mix(mid,lite,.68),st(.47,m));c=mix(c,foam,st(.78,m)*.9);
    float r=sin(w.x*3.1+sin(w.z*1.7+t*.35)*1.3)*sin(w.z*4.6+sin(w.x*1.1-t*.3)*1.6);c=mix(c,mix(mid,lite,.5),st(.86,r)*(1.-st(.2,m))*.55);
    vec2 d=w.xz-boat.xy;float along=-(d.x*boat.z+d.y*boat.w),side=abs(d.x*boat.w-d.y*boat.z);float wk=step(.1,along)*(1.-smoothstep(.0,2.6,along))*(1.-smoothstep(.02,.05,abs(side-.12-along*.2)));c=mix(c,foam,clamp(wk+(1.-smoothstep(.42,.5,length(vec2(along*.55,side*1.9)))),0.,1.)*.95);
    gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}`,
    }),
  );
  g.add(sea);
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 30).rotateX(-Math.PI / 2),
    new THREE.ShadowMaterial({ color: "#02323c", opacity: 0.28 }),
  );
  shadow.position.y = 0.006;
  shadow.receiveShadow = true;
  g.add(shadow);

  const topM = new THREE.MeshStandardMaterial({ map: paint, roughness: 0.95 }),
    sideM = new THREE.MeshStandardMaterial({ color: "#d9ae68", roughness: 0.95 });
  LAND.forEach((l) => {
    const s = new THREE.Shape(
        l.map(([lo, la]) => {
          const v = at(lo, la);
          return new THREE.Vector2(v.x, -v.z);
        }),
      ),
      geo = new THREE.ExtrudeGeometry(s, { depth: TOP, bevelEnabled: false }),
      p = geo.attributes.position,
      u = geo.attributes.uv;
    for (let i = 0; i < p.count; i++)
      u.setXY(i, (p.getX(i) - a.x) / (b.x - a.x), (p.getY(i) + b.z) / (b.z - a.z));
    geo.rotateX(-Math.PI / 2);
    const o = new THREE.Mesh(geo, [topM, sideM]);
    o.castShadow = o.receiveShadow = true;
    g.add(o);
  });

  /* hills, palms, towers */
  const deco = new THREE.Group();
  g.add(deco);
  const cone = (lo: number, la: number, r: number, h: number, c: string) =>
    add(
      new THREE.ConeGeometry(r, h, 5).rotateY(lo * 7),
      wood(c, 0.95),
      at(lo, la, TOP + h / 2 - 0.01).toArray(),
      null,
      deco,
    );
  for (let i = 0; i < 17; i++) {
    const la = 8.9 + i * 0.66,
      lo = 77.1 - (la - 8.5) * 0.335 + Math.sin(i * 5) * 0.16;
    cone(
      lo + 0.35,
      la,
      0.17 + 0.05 * Math.sin(i * 3),
      0.3 + 0.13 * Math.sin(i * 7 + 1),
      i % 2 ? "#3f8f58" : "#2f7a4c",
    );
  }
  for (let i = 0; i < 13; i++) {
    const k = i / 12;
    cone(
      47.4 + k * 9.2 + Math.sin(i * 4) * 0.5,
      33 - k * 5 + Math.cos(i * 3) * 0.4 + 0.3,
      0.22 + 0.05 * Math.sin(i * 2),
      0.34 + 0.1 * Math.sin(i * 5),
      i % 2 ? "#c08a4c" : "#cf9a58",
    );
  }
  for (let i = 0; i < 5; i++) cone(56.5 + i * 0.55, 24.6 - i * 0.42, 0.13, 0.2 + 0.05 * (i % 2), "#b98246");
  const leaf = (() => {
      const v: number[] = [],
        ix: number[] = [];
      for (let i = 0; i <= 6; i++) {
        const k = i / 6,
          x = k * 0.3,
          y = 0.06 * Math.sin(k * 2) - 0.17 * k * k,
          w = 0.036 * Math.sin(Math.PI * Math.min(k + 0.06, 1));
        v.push(x, y - w * 0.4, -w, x, y, 0, x, y - w * 0.4, w);
        if (i < 6) {
          const q = i * 3;
          ix.push(q, q + 1, q + 3, q + 1, q + 4, q + 3, q + 1, q + 2, q + 4, q + 2, q + 5, q + 4);
        }
      }
      const e = new THREE.BufferGeometry();
      e.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
      e.setIndex(ix);
      e.computeVertexNormals();
      return e;
    })(),
    leafM = new THREE.MeshStandardMaterial({ color: "#23855f", side: 2, roughness: 0.8 });
  const palm = (lo: number, la: number, h: number, l: number) => {
    const p = at(lo, la, TOP);
    add(
      tubeGeo(
        [
          [p.x, p.y, p.z],
          [p.x + l * 0.3, p.y + h / 2, p.z],
          [p.x + l, p.y + h, p.z],
        ],
        0.02,
        8,
        5,
      ),
      wood("#9a7748"),
      null,
      null,
      deco,
    );
    for (let i = 0; i < 8; i++)
      add(leaf.clone().rotateY((i / 8) * 6.283 + lo), leafM, [p.x + l, p.y + h, p.z], null, deco);
  };
  palm(76.15, 11.5, 0.74, 0.1);
  palm(76.5, 10.95, 0.6, -0.08);
  palm(75.95, 12.25, 0.52, 0.06);
  palm(76.35, 10.2, 0.5, 0.08);
  {
    const p = at(76.55, 11.75, TOP);
    add(new THREE.BoxGeometry(0.3, 0.16, 0.2), wood("#fff6df"), [p.x + 0.2, p.y + 0.08, p.z], null, deco);
    add(
      new THREE.ConeGeometry(0.25, 0.15, 4).rotateY(Math.PI / 4).scale(1, 1, 0.72),
      wood("#c94f36"),
      [p.x + 0.2, p.y + 0.23, p.z],
      null,
      deco,
    );
  }
  {
    const p = at(55.25, 24.85, TOP),
      glass = wood("#6fb3bf", 0.4),
      pale = wood("#f7efdc", 0.7);
    [
      [0.17, 0.3],
      [0.135, 0.54],
      [0.1, 0.76],
      [0.07, 0.95],
      [0.035, 1.2],
    ].forEach(([w, h]) =>
      add(new THREE.BoxGeometry(w, h, w), glass, [p.x, p.y + h / 2, p.z + 0.08], null, deco),
    );
    [
      [-0.28, 0.34],
      [0.24, 0.44],
      [0.44, 0.28],
      [-0.46, 0.22],
      [0.12, 0.26],
      [-0.14, 0.5],
    ].forEach(([x, h], i) =>
      add(
        new THREE.BoxGeometry(0.13, h, 0.13),
        i % 2 ? pale : glass,
        [p.x + x, p.y + h / 2, p.z + 0.02 + (i % 3) * 0.09],
        null,
        deco,
      ),
    );
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.lineTo(0, 0.52);
    s.quadraticCurveTo(0.25, 0.34, 0.21, 0);
    add(
      new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false }),
      wood("#ffffff", 0.5),
      [p.x - 0.5, 0.1, p.z - 0.26],
      [0, 0.3, 0],
      deco,
    );
    add(
      new THREE.CylinderGeometry(0.17, 0.19, 0.1, 18),
      wood("#f3dba2"),
      [p.x - 0.4, 0.05, p.z - 0.24],
      null,
      deco,
    );
  }
  {
    const p = at(47.75, 29.15, TOP),
      w = wood("#fdfaf0", 0.6),
      bl = wood("#1f9bb0", 0.35);
    for (const [x, z, h, r] of [
      [0, 0, 1.0, 0.12],
      [0.24, 0.1, 0.78, 0.1],
    ]) {
      add(new THREE.CylinderGeometry(0.012, 0.06, h, 10), w, [p.x + x, p.y + h / 2, p.z + z], null, deco);
      add(new THREE.SphereGeometry(r, 18, 12), bl, [p.x + x, p.y + h * 0.5, p.z + z], null, deco);
      if (!x) add(new THREE.SphereGeometry(0.062, 14, 10), bl, [p.x, p.y + h * 0.76, p.z], null, deco);
    }
    add(new THREE.CylinderGeometry(0.01, 0.035, 0.66, 8), w, [p.x - 0.2, p.y + 0.33, p.z + 0.08], null, deco);
  }
  bake(deco);
  /* compass rose */
  {
    const t = canvasTexture(512, 512, (x) => {
      x.translate(256, 256);
      for (let i = 0; i < 16; i++) {
        x.save();
        x.rotate((i * Math.PI) / 8);
        const L = i % 4 === 0 ? 206 : i % 2 === 0 ? 138 : 86,
          w = i % 4 === 0 ? 30 : 20;
        x.fillStyle = i ? "#fffaf0" : "#e33d2e";
        x.beginPath();
        x.moveTo(0, -L);
        x.lineTo(w, -w);
        x.lineTo(0, 0);
        x.fill();
        x.fillStyle = i ? "#ffd23f" : "#fffaf0";
        x.beginPath();
        x.moveTo(0, -L);
        x.lineTo(-w, -w);
        x.lineTo(0, 0);
        x.fill();
        x.restore();
      }
      x.strokeStyle = "#fffaf0";
      x.lineWidth = 4;
      x.beginPath();
      x.arc(0, 0, 150, 0, 7);
      x.stroke();
      x.beginPath();
      x.arc(0, 0, 160, 0, 7);
      x.stroke();
      x.fillStyle = "#fffaf0";
      x.font = `400 54px ${fonts.display}`;
      x.textAlign = "center";
      x.fillText("N", 0, -212);
    });
    const p = at(66.2, 11.2, 0.012);
    const o = new THREE.Mesh(
      new THREE.PlaneGeometry(2.5, 2.5).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.92, depthWrite: false }),
    );
    o.position.copy(p);
    g.add(o);
  }

  /* route: Kozhikode, through Hormuz to Kuwait, then back down to Dubai */
  const R = [
      [75.0, 11.35],
      [72, 13.4],
      [68, 16.6],
      [64, 20],
      [61, 22.9],
      [59.2, 24.5],
      [57.5, 25.7],
      [56.55, 26.45],
      [55.6, 26.1],
      [54.0, 26.35],
      [52.2, 27.3],
      [50.6, 28.3],
      [49.3, 29.0],
      [48.8, 29.05],
      [49.0, 28.55],
      [50.2, 27.6],
      [51.9, 26.5],
      [53.4, 25.75],
      [54.6, 25.6],
    ].map((p) => at(p[0], p[1], 0.03)),
    curve = new THREE.CatmullRomCurve3(R, false, "centripetal");
  const near = (p: THREE.Vector3) => {
    let k = 0,
      d = 1e9;
    for (let i = 0; i <= 400; i++) {
      const e = curve.getPointAt(i / 400).distanceTo(p);
      if (e < d) {
        d = e;
        k = i / 400;
      }
    }
    return k;
  };
  const STOP = [0, near(at(48.8, 29.05)), 1],
    N = 74,
    dotM = new THREE.MeshBasicMaterial(),
    dots = new THREE.InstancedMesh(new THREE.CircleGeometry(0.05, 14).rotateX(-Math.PI / 2), dotM, N),
    mx = new THREE.Matrix4();
  for (let i = 0; i < N; i++) {
    const p = curve.getPointAt(i / (N - 1));
    mx.setPosition(p.x, 0.02, p.z);
    dots.setMatrixAt(i, mx);
    dots.setColorAt(i, color("#fff"));
  }
  g.add(dots);
  const pins = [
    [75.15, 11.3],
    [48.45, 29.1],
    [54.9, 25.42],
  ].map((p) => {
    const o = new THREE.Mesh(
      new THREE.RingGeometry(0.13, 0.19, 32).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: "#ffd23f" }),
    );
    o.position.copy(at(p[0], p[1], 0.035));
    g.add(o);
    return o;
  });
  const mini = ship.clone(true);
  mini.scale.setScalar(0.23);
  mini.traverse((o) => {
    o.frustumCulled = false;
  });
  g.add(mini);

  let s = 0,
    goal = 0;
  const yes = color("#ffd23f"),
    no = color("#fffaf0"),
    tan = new THREE.Vector3(),
    q = new THREE.Vector3();
  return {
    group: g,
    mini,
    /** Ports are 0 Kozhikode, 1 Kuwait, 2 Dubai. */
    sail(i: number) {
      goal = STOP[i];
    },
    jump(i: number) {
      s = goal = STOP[i];
    },
    labels: [at(75.7, 11.25, TOP + 1.0), at(47.8, 29.3, TOP + 1.25), at(55.3, 24.9, TOP + 1.45)],
    here: (i: number) => 1 - smooth(clamp(Math.abs(STOP[i] - s) * 9)),
    step(t: number, dt: number) {
      const d = goal - s;
      s += Math.sign(d) * Math.min(Math.abs(d), dt * lerp(0.05, 0.22, smooth(clamp(Math.abs(d) * 5))));
      const k = clamp(s, 0.001, 0.999);
      curve.getPointAt(k, q);
      curve.getTangentAt(k, tan);
      if (d < -0.0005) tan.negate();
      const yaw = Math.atan2(-tan.z, tan.x);
      mini.userData.y ??= yaw;
      let e = yaw - mini.userData.y;
      e = Math.atan2(Math.sin(e), Math.cos(e));
      mini.userData.y += e * (1 - Math.exp(-dt * 4));
      mini.position.set(q.x, 0.1 + Math.sin(t * 1.6) * 0.02, q.z);
      mini.rotation.set(Math.sin(t * 1.3) * 0.05, mini.userData.y, Math.sin(t * 1.1) * 0.03);
      U.t.value = t;
      U.boat.value.set(
        q.x + g.position.x,
        q.z + g.position.z,
        Math.cos(mini.userData.y),
        -Math.sin(mini.userData.y),
      );
      for (let i = 0; i < N; i++) dots.setColorAt(i, i / (N - 1) <= s + 0.002 ? yes : no);
      dots.instanceColor!.needsUpdate = true;
      pins.forEach((p, i) =>
        p.scale.setScalar(1 + (Math.abs(STOP[i] - s) < 0.02 ? 0.35 + 0.2 * Math.sin(t * 4) : 0)),
      );
    },
  };
}
