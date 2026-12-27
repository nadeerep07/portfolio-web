import * as THREE from "three";
import { PAL } from "./palette";
import { skyU } from "./sky";

/** The height of the waves, for shaders. The water runs past the ship, so it is shifted by run. */
export const WAVE = `uniform float t,run;float wav(vec2 p){p.x+=run;float h=.13*sin(p.x*.55+p.y*.28+t*.9);h+=.09*sin(-p.x*.38+p.y*.75+t*.75);h+=.05*sin(p.x*1.25+p.y*1.05+t*1.3);h+=.028*sin(p.x*2.3-p.y*1.9+t*1.9);return h;}`;
/** The same waves in script, to float the ship on them. */
export const wav = (at: number, z: number, t: number) => {
  const x = at + seaU.run.value;
  return (
    0.13 * Math.sin(x * 0.55 + z * 0.28 + t * 0.9) +
    0.09 * Math.sin(-x * 0.38 + z * 0.75 + t * 0.75) +
    0.05 * Math.sin(x * 1.25 + z * 1.05 + t * 1.3)
  );
};
export const seaU = {
  t: { value: 0 },
  /** How much water has passed under the ship. */
  run: { value: 0 },
  /** 0 at rest, 1 under full sail. Draws out the wake and streaks the water. */
  way: { value: 0 },
  deep: { value: PAL.deep },
  mid: { value: PAL.mid },
  lite: { value: PAL.lite },
  foam: { value: PAL.foam },
  hor: { value: PAL.hor },
  sun: { value: PAL.sun },
  dir: skyU.dir,
  /** How much foam the ship makes. */
  boat: { value: 1 },
  /** The sea in front of this z is not drawn, to show the hull below the waterline. */
  cut: { value: 99 },
  /** Surf around the sandbank: how much, and how far the bank is from the ship. */
  isle: { value: new THREE.Vector2(0, 0) },
};
export function makeSea() {
  const g0 = new THREE.PlaneGeometry(2, 2, 190, 150);
  g0.rotateX(-Math.PI / 2);
  {
    const p = g0.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const s = p.getX(i),
        q = p.getZ(i);
      p.setX(i, 130 * (0.3 * s + 0.7 * s ** 3));
      p.setZ(i, q < 0 ? 165 * (0.24 * q + 0.76 * q ** 3) : 28 * (0.8 * q + 0.2 * q ** 3));
    }
  }
  return new THREE.Mesh(
    g0,
    new THREE.ShaderMaterial({
      uniforms: seaU,
      vertexShader: `${WAVE}varying vec3 w;void main(){vec3 p=position;p.y+=wav(p.xz);w=(modelMatrix*vec4(p,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
      fragmentShader: `${WAVE}varying vec3 w;uniform vec3 deep,mid,lite,foam,hor,sun,dir;uniform float boat,cut,way;uniform vec2 isle;
    float n2(vec2 p){return sin(p.x*1.7+sin(p.y*1.3+t*.5))*sin(p.y*2.1+sin(p.x*.9-t*.4));}
    float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float band(float x,float e){float f=fwidth(x)+1e-4;return smoothstep(e-f,e+f,x);}
    float dash(vec2 q,float wide,float size){float y=q.y*wide+.3*sin(q.x*.07),r=floor(y),x=q.x*size+h1(vec2(r,7.))*9.,u=fract(x),v=abs(fract(y)-.5),l=.3+.6*h1(vec2(r,floor(x)));
      float e=smoothstep(0.,.3,u)*(1.-smoothstep(l-.25,l,u)),f=fwidth(y);return step(.52,h1(vec2(floor(x),r)))*(1.-smoothstep(.1*e*way-f*.5,.1*e*way+f*.5,v))*step(.02,e*way)*(1.-smoothstep(.3,.7,f));}
    void main(){if(w.z>cut)discard;vec2 p=w.xz,q=vec2(p.x+run,p.y);if(cut<50.&&abs(p.x+.46)<2.72&&p.y>-1.04*(1.-pow(abs(p.x+.46)/2.72,8.)))discard;float e=.05;float d=length(cameraPosition-w);float det=exp(-d*.028)*(1.-.8*way);
    float h0=wav(p);vec3 N=normalize(vec3(-(wav(p+vec2(e,0.))-h0)/e-.16*det*cos(q.x*5.+p.y*2.3+t*2.2+sin(p.y*3.)),1.,-(wav(p+vec2(0.,e))-h0)/e-.16*det*cos(p.y*5.6-q.x*1.7+t*1.8+sin(q.x*2.6))));
    vec3 V=normalize(cameraPosition-w);float fr=pow(1.-max(dot(N,V),0.),3.);float tone=fr*1.25+h0*.9;
    vec3 c=mix(deep,mid,band(tone,.27));c=mix(c,mix(mid,lite,.5),band(tone,.60));c=mix(c,lite,band(tone,.88));
    vec3 R=reflect(-V,N);float s=max(dot(R,normalize(vec3(dir.x,dir.y+.05,dir.z))),0.);c=mix(c,mix(sun,foam,.45),band(s,.985)*.85*smoothstep(11.,24.,d));
    c=mix(c,mix(lite,foam,.6),max(dash(q,.95,.075),dash(q+31.,.42,.04))*.85);
    float ex=length(vec2(p.x/3.3,p.y/1.02));float hull=1.-smoothstep(1.,1.16+.09*n2(p*3.+t),ex);
    float wx=-(p.x+1.9);float wk=step(0.,wx)*exp(-wx*mix(.16,.045,way));float arm=abs(abs(p.y)-(.75+wx*.2));float wake=wk*(1.-smoothstep(.06+.08*way,.2+.12*way+.1*n2(q*2.4),arm));
    float churn=wk*step(abs(p.y),.75+wx*.2)*step(mix(.45,.12,way*exp(-wx*.12)),n2(vec2(q.x*2.7,p.y*2.7)));
    float bx=2.15-p.x;float bow=step(0.,bx)*exp(-bx*.2)*(1.-smoothstep(.05,.13+.05*bx+.07*n2(q*2.1),abs(abs(p.y)-(.08+bx*.4))))*smoothstep(.15,.7,way);
    c=mix(c,foam,clamp(max(max(hull,bow),max(wake,churn*.8)),0.,1.)*boat);
    float il=length(vec2(p.x-.2-isle.y,(p.y+.5)*1.7))/7.5+.012*n2(p*1.6);float ring=max(1.-smoothstep(.985,1.05,il),(1.-smoothstep(.012,.02,abs(il-1.13-.02*sin(t*1.2))))*.8);c=mix(c,mix(foam,lite,.12),ring*isle.x);
    c=mix(c,mix(hor,lite,.25),smoothstep(28.,120.,d)*.9);gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}`,
    }),
  );
}
