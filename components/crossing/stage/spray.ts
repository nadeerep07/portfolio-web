// The water that the bow throws up while the ship is under way.
import * as THREE from "three";
import { seaU } from "./sea";

export function makeSpray() {
  const group = new THREE.Group();

  /* two sheets of foam that fold away from the bow. u runs aft along the hull, v from the water up */
  const sheet = new THREE.PlaneGeometry(1, 1, 40, 8).translate(0.5, 0.5, 0);
  const material = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { ...seaU, side: { value: 1 } },
    vertexShader: `uniform float way,side,run,t;varying vec2 u;void main(){u=uv;float k=uv.x,v=uv.y;
      float hull=.76*(1.-exp(-k*3.4));float rise=(.86*exp(-pow((k-.13)/.19,2.))+.2*exp(-k*2.2))*(.86+.14*sin(t*5.+k*4.));
      vec3 p=vec3(2.1-k*3.3-v*v*.35,-.16+v*rise*way,side*(hull+.02+v*(.2+.42*k)*way+v*v*.3*way));
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader: `uniform float way,run,t;uniform vec3 foam,lite;varying vec2 u;void main(){
      float a=u.x*17.+run*1.1;float lace=.74+.13*sin(a)+.1*sin(a*2.3+1.7)-.5*u.x;if(way<.03||u.y>lace)discard;
      float fold=step(.0,sin(a*.9-u.y*4.+1.))*step(u.y,lace-.16)*step(.16,u.y);
      gl_FragColor=vec4(mix(foam,lite,fold*.55),1.);\n#include <colorspace_fragment>\n}`,
  });
  for (const side of [1, -1]) {
    const own = material.clone();
    own.uniforms = { ...material.uniforms, side: { value: side } };
    const mesh = new THREE.Mesh(sheet, own);
    mesh.frustumCulled = false;
    group.add(mesh);
  }

  /* drops that fly off the bow and fall back into the sea */
  const COUNT = 64;
  const chances = Float32Array.from({ length: COUNT * 3 }, (_, i) =>
    Math.abs((Math.sin(i * 78.2) * 9543.1) % 1),
  );
  const drops = new THREE.BufferGeometry();
  drops.setAttribute("position", new THREE.BufferAttribute(chances, 3));
  const points = new THREE.Points(
    drops,
    new THREE.ShaderMaterial({
      uniforms: { ...seaU, res: { value: new THREE.Vector2(1, 1) } },
      vertexShader: `uniform float way,t;uniform vec2 res;void main(){vec3 c=position;float k=fract(t*(.9+.5*c.x)+c.y);
        float side=fract(c.x*7.)>.5?1.:-1.;vec3 p=vec3(2.-c.y*.5,.15,side*(.1+.2*c.y));
        p+=vec3(-1.4-2.6*c.z,(1.7+2.6*c.z)*way,side*(.7+1.5*c.x))*k;p.y-=3.4*k*k;
        vec4 view=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*view;
        gl_PointSize=(.05+.09*c.z)*(1.-.6*k)*smoothstep(.25,.8,way)*res.y*1.866/-view.z;}`,
      fragmentShader: `uniform vec3 foam;void main(){if(length(gl_PointCoord-.5)>.5)discard;gl_FragColor=vec4(foam,1.);\n#include <colorspace_fragment>\n}`,
    }),
  );
  points.frustumCulled = false;
  group.add(points);

  return {
    group,
    /** The size of the picture in pixels, for the size of the drops. */
    resolution: (points.material as THREE.ShaderMaterial).uniforms.res as { value: THREE.Vector2 },
  };
}
