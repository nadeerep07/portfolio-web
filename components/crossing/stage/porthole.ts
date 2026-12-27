// The photo behind the porthole. The cabin lies further back than the person, so both shift as the view turns.
import * as THREE from "three";
import type { Portrait } from "../content";
import { loadTexture } from "./helpers";

/** The width of the window, in the units of the porthole. */
const WINDOW = 0.412;

/** Puts the photo in the window. Resolves to false when there is none, and the porthole then stays shut. */
export async function fillPorthole(window: THREE.Mesh, portrait: Portrait | null) {
  if (!portrait) return false;
  const load = (url: string) =>
    loadTexture(url).catch(() => {
      console.warn(`The picture ${url} could not be loaded.`);
      return null;
    });
  const { picture, layers } = portrait;
  if (layers) {
    const [photo, cabin] = await Promise.all([load(layers.photo), load(layers.cabin)]);
    if (photo && cabin) {
      cabin.wrapS = cabin.wrapT = THREE.MirroredRepeatWrapping;
      photo.premultiplyAlpha = true;
      photo.needsUpdate = true;
      window.material = new THREE.ShaderMaterial({
        uniforms: { photo: { value: photo }, cabin: { value: cabin } },
        vertexShader: `varying vec2 at;varying vec3 view;void main(){at=uv-.5;view=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz-position;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        // each layer is looked up where the line of sight meets it, some way behind the glass
        fragmentShader: `uniform sampler2D photo,cabin;varying vec2 at;varying vec3 view;void main(){vec2 slant=view.xy/max(view.z,.2)/${WINDOW};
          vec4 me=texture2D(photo,.5+(at-slant*.03)*.97);vec3 back=texture2D(cabin,.5+(at-slant*.15)*.8).rgb;
          float shade=.2*texture2D(photo,.5+(at-slant*.09+vec2(.02,.035))*.97,4.).a;
          gl_FragColor=vec4(mix(back,vec3(.004,.03,.035),shade)*(1.-me.a)+me.rgb,1.);\n#include <colorspace_fragment>\n}`,
      });
      return true;
    }
  }
  const whole = await load(picture);
  if (!whole) return false;
  // fill the round window, a little above the middle for tall photos
  const { width, height } = whole.image as HTMLImageElement;
  const side = Math.min(width, height);
  whole.repeat.set(side / width, side / height);
  whole.offset.set((1 - whole.repeat.x) / 2, (1 - whole.repeat.y) * (height > width ? 0.81 : 0.5));
  window.material = new THREE.MeshBasicMaterial({ map: whole });
  return true;
}
