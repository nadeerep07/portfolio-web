export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const clamp = (x: number, low = 0, high = 1) => Math.min(high, Math.max(low, x));

export const smooth = (t: number) => t * t * (3 - 2 * t);

/** Where x sits between a and b, from 0 to 1. */
export const span = (x: number, a: number, b: number) => clamp((x - a) / (b - a));

/** Moves a towards b at a rate that does not depend on the frame rate. */
export const damp = (a: number, b: number, rate: number, dt: number) => lerp(a, b, 1 - Math.exp(-dt * rate));

/** Lands on 1 with a small overshoot. */
export const back = (t: number) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
