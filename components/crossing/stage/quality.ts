/** Resolution, as a part of the full one, and how many frames each shadow lasts. */
const LEVELS = [
  { scale: 1, shadowFrames: 1 },
  { scale: 0.8, shadowFrames: 2 },
  { scale: 0.62, shadowFrames: 2 },
  { scale: 0.48, shadowFrames: 3 },
];

/**
 * Watches the frame rate. It lowers the resolution on devices that cannot keep up,
 * and gives up when even that is not enough.
 */
export function makeQuality(apply: (scale: number) => void, giveUp: () => void) {
  let level = 0;
  let settled = false;
  let before = 0;
  let slow = 0;
  let frames = 0;
  let from = 0;
  let last = 0;

  const change = (to: number) => {
    level = to;
    apply(LEVELS[level].scale);
  };

  return {
    get shadowFrames() {
      return LEVELS[level].shadowFrames;
    },
    /** Call on every frame, with its time in milliseconds. */
    tick(now: number) {
      // a gap means the tab was hidden or the page was busy, so start counting again
      if (now - last > 400) frames = 0;
      last = now;
      if (frames++ === 0) from = now;
      if (now - from < 1600) return;
      const rate = ((frames - 1) * 1000) / (now - from);
      frames = 0;

      slow = rate < 15 ? slow + 1 : 0;
      if (slow > 2) giveUp();
      if (settled || rate > 42) return;
      if (before && rate < before * 1.12) {
        // fewer pixels did not help, as in the battery saver of a phone: keep the sharper picture
        settled = true;
        change(level - 1);
      } else if (level < LEVELS.length - 1) {
        before = rate;
        change(level + 1);
      } else settled = true;
    },
  };
}
