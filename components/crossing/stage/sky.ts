import * as THREE from "three";
import { mergeGeometries } from "./helpers";
import { PAL } from "./palette";

export const skyU = {
  top: { value: PAL.top },
  hor: { value: PAL.hor },
  sun: { value: PAL.sun },
  dir: { value: new THREE.Vector3(0.52, 0.16, -1).normalize() },
  r: { value: 0.115 },
  stars: { value: 0 },
  res: { value: new THREE.Vector2(1, 1) },
  /**
   * Stars stay right of x or below y, so that none sit behind the text. On narrow screens, where x is
   * out of reach, the sun fades above y as well.
   */
  free: { value: new THREE.Vector2(0, 0) },
};
/** A dome with a flat poster sun, or a moon and stars. */
export const makeSky = () =>
  new THREE.Mesh(
    new THREE.SphereGeometry(180, 48, 24),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: skyU,
      vertexShader:
        "varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `varying vec3 d;uniform vec3 top,hor,sun,dir;uniform float r,stars;uniform vec2 res,free;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  void main(){vec3 n=normalize(d);float y=clamp(n.y*2.6,0.,1.);vec3 c=mix(hor,top,pow(y,.75));vec2 q=gl_FragCoord.xy/res;
  float a=acos(clamp(dot(n,dir),-1.,1.));float w=fwidth(a);float k=free.x>1.?mix(.08*(1.-stars),1.,smoothstep(free.y-.01,free.y+.07,1.-q.y)):1.;
  c=mix(c,sun,.22*k*(1.-smoothstep(r*1.55-w,r*1.55+w,a)));c=mix(c,sun,.32*k*(1.-smoothstep(r*1.25-w,r*1.25+w,a)));c=mix(c,sun,k*(1.-smoothstep(r-w,r+w,a)));
  vec2 g=vec2(atan(n.x,-n.z)*30.,n.y*45.);vec2 f=floor(g);float s=step(.972,h(f))*(1.-smoothstep(.02,.065,length(fract(g)-.5)));c+=s*stars*step(.02,n.y)*max(step(free.x,q.x),step(free.y,1.-q.y));
  gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}`,
    }),
  );

/** How far round the sky the clouds reach, as an angle. */
const REACH = 3.6;

/**
 * Flat clouds, slower than the water and the coast. By day they are lighter than the sky, and at night
 * darker, so that they never make the text in front of them harder to read.
 */
export function makeClouds() {
  const pill = (width: number, height: number, x: number, y: number) => {
    const r = height / 2;
    const shape = new THREE.Shape();
    shape.absarc(width / 2 - r, 0, r, -Math.PI / 2, Math.PI / 2);
    shape.absarc(r - width / 2, 0, r, Math.PI / 2, (3 * Math.PI) / 2);
    return new THREE.ShapeGeometry(shape, 10).translate(x, y, 0);
  };
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 13; i++) {
    const chance = (n: number) => Math.abs((Math.sin(i * 57.3 + n * 19.1) * 7431.7) % 1);
    const wide = 11 + 15 * chance(1);
    const y = 8 + 22 * chance(2);
    const cloud = mergeGeometries([
      pill(wide, 2.1, 0, y),
      pill(wide * 0.62, 2.1, wide * (chance(3) - 0.5) * 0.5, y + 2),
      pill(wide * 0.5, 2.1, wide * (0.2 + 0.4 * chance(4)), y - 2),
    ]);
    const angle = ((i + 0.6 * chance(5)) / 13) * REACH;
    cloud.setAttribute(
      "angle",
      new THREE.BufferAttribute(new Float32Array(cloud.attributes.position.count).fill(angle), 1),
    );
    parts.push(cloud);
  }
  const uniforms = { turn: { value: 0 }, tint: { value: new THREE.Color() } };
  const clouds = new THREE.Mesh(
    mergeGeometries(parts),
    new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      depthWrite: false,
      uniforms,
      vertexShader: `attribute float angle;uniform float turn;void main(){float a=mod(angle-turn,${REACH})-${REACH / 2};
        vec3 p=vec3(sin(a),0.,-cos(a))*120.+vec3(cos(a),0.,sin(a))*position.x+vec3(0.,position.y,0.);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
      fragmentShader:
        "uniform vec3 tint;void main(){gl_FragColor=vec4(tint,1.);\n#include <colorspace_fragment>\n}",
    }),
  );
  clouds.frustumCulled = false;
  const white = new THREE.Color("#fffdf2");
  return {
    clouds,
    /** run: how much water has passed under the ship. night: 0 by day, 1 at night. */
    drift(run: number, night: number) {
      uniforms.turn.value = run * 0.0034;
      uniforms.tint.value
        .copy(PAL.hor)
        .lerp(white, 0.5 * (1 - night))
        .lerp(PAL.top, night * 0.72);
    },
  };
}
