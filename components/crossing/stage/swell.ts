import { clamp, lerp } from "./math";
import { PAL } from "./palette";

/** The layers of every crest, from the foam in front to the deep water: colour, and how far it trails behind. */
const LAYERS = [
  { color: "foam", back: 0 },
  { color: "lite", back: 0.05 },
  { color: "mid", back: 0.13 },
  { color: "deep", back: 0.25 },
] as const;
/** From one crest to the next. All lengths here are shares of the height of the screen. */
const CREST = 0.56;
const DROPS = Array.from({ length: 26 }, (_, i) => {
  const chance = (n: number) => (Math.sin(i * 91.7 + n * 47.3) * 43758.5) % 1;
  return { v: Math.abs(chance(1)), out: Math.abs(chance(2)), size: Math.abs(chance(3)) };
});

/** A wave that washes over the whole screen, and hides the change between the sea and the map. */
export function makeSwell(host: HTMLElement) {
  const canvas = document.createElement("canvas");
  const x = canvas.getContext("2d")!;
  host.append(canvas);
  let width = 0;
  let height = 0;

  const fit = () => {
    const { clientWidth, clientHeight } = host;
    if (width === clientWidth && height === clientHeight) return;
    const scale = Math.min(devicePixelRatio, 1.5);
    canvas.width = (width = clientWidth) * scale;
    canvas.height = (height = clientHeight) * scale;
    x.scale(scale, scale);
  };

  /** The hollow front of the wave (share 0) turns into its long back (share 1). v runs down the screen. */
  const edge = (v: number, share: number) => lerp(-1.25 * (v - 0.44) ** 2, 0.62 * v - 0.3, share) * height;
  const scallops = (v: number, t: number, k: number) =>
    (Math.abs(Math.sin(v * 15 + k * 2.1 - t * 2.4)) * 0.034 + Math.sin(v * 6 + t * 3 + k) * 0.016) * height;

  /** amount: 0 is clear, 1 is covered, and 2 is clear again. */
  const move = (amount: number, t: number) => {
    const showing = amount > 0.001 && amount < 1.999;
    host.style.visibility = showing ? "visible" : "hidden";
    if (!showing) return;
    fit();
    x.clearRect(0, 0, width, height);
    const front = width + 0.5 * height - amount * (1.2 * width + 1.15 * height);
    const back = front + 1.4 * width + 1.15 * height;

    const thick = back - front;
    for (let n = 0; n * CREST * height < thick; n++) {
      const start = front + n * CREST * height;
      if (start > width + height * 0.4) break;
      const share = clamp((n * CREST * height) / thick);
      LAYERS.forEach(({ color, back: behind }, k) => {
        // only the first crest breaks, the others roll along behind it
        const from = start + behind * height * (n ? 0.62 : 1);
        const to = back - behind * height;
        if (from > to) return;
        x.fillStyle = PAL[color].getStyle();
        x.beginPath();
        for (let i = -1; i <= 49; i++) {
          const v = i / 48;
          x.lineTo(from + edge(v, share) - scallops(v, t, k + n * 1.7) * (n ? 0.7 : 1), v * height);
        }
        for (let i = 49; i >= -1; i--) {
          const v = i / 48;
          x.lineTo(to + edge(v, 1) + scallops(v, -t, k + 4), v * height);
        }
        x.fill();
      });
    }

    x.fillStyle = PAL.foam.getStyle();
    for (const { v, out, size } of DROPS) {
      const left = front + edge(v, 0) - (0.05 + out * 0.2) * height;
      x.beginPath();
      x.arc(left, (v - out * 0.05) * height, (0.004 + size * 0.013) * height, 0, 7);
      x.fill();
    }
  };

  return {
    move,
    dispose() {
      canvas.remove();
      host.style.visibility = "hidden";
    },
  };
}
