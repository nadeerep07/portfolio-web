// How the ship gets from one scene to the next. The page scrolls at once, and the ship follows with its own weight.
import { clamp, damp, lerp, smooth } from "./math";

/** How far apart the scenes lie on the widest screens, in units of the world. The ship itself is 6 long. */
const LEGS = [23, 21, 24, 22, 24, 22, 16, 26];
/** Where every scene lies along the course. */
export const STOPS = LEGS.reduce((stops, leg) => [...stops, stops[stops.length - 1] + leg], [0]);

/** How far along the course a place on the route is, in units of the world. */
export function courseOf(place: number) {
  const i = clamp(Math.floor(place), 0, LEGS.length - 1);
  return lerp(STOPS[i], STOPS[i + 1], place - i);
}

/**
 * The share of the course that a ship on this screen really sails. A smaller screen shows less of the sea,
 * so the ship leaves a scene behind sooner, and the water can run past more slowly.
 */
export const stretchOf = (aspect: number, narrow: boolean) =>
  narrow ? 0.5 : clamp(0.64 + (aspect - 1.6) * 0.2, 0.62, 0.82);

/**
 * The speed under full sail, in scenes a second. Change this number to make the ship faster or slower.
 * At 0.4 it sails about its own length in a second, and needs three seconds from one scene to the next.
 */
const CRUISE = 0.4;
/** How quickly the ship gathers way, and how quickly it comes to rest. */
const GATHER = 2.2;
const GLIDE = 2.1;
/** The water never stands still: its speed under a ship at rest, in units a second. */
const DRIFT = 0.55;

export function makeVoyage() {
  const ship = {
    /** Where the ship is on the route: 0 is the first scene. The page may be ahead of it. */
    place: -1,
    /** Scenes a second. Below 0 on the way back. */
    pace: 0,
    /** 0 at rest, 1 under full sail. */
    way: 0,
    /** Above 0 while the ship gathers speed, and below 0 while it slows down. */
    surge: 0,
    /** How much water has passed under the ship. */
    run: 0,
    /** See stretchOf. */
    stretch: 1,
  };
  let drift = 0;

  /** Puts the ship at a place at once. heading: 1 or -1 when it arrives there under full sail. */
  const put = (place: number, heading = 0) => {
    ship.place = place;
    ship.pace = heading * CRUISE;
    ship.surge = 0;
  };

  return {
    ship,
    put,
    /** goal: where the page is. ashore: 1 while the ship stands on land, where no water passes. */
    step(goal: number, dt: number, ashore: number) {
      if (ship.place < 0) put(goal);
      if (dt > 0) {
        const ahead = goal - ship.place;
        // it hurries a little when the page is far ahead
        const most = CRUISE * clamp(Math.abs(ahead), 1, 1.5);
        const want = clamp(ahead * GLIDE, -most, most);
        const gathers = Math.abs(want) > Math.abs(ship.pace) || want * ship.pace < 0;
        const change = (want - ship.pace) * (1 - Math.exp(-dt * (gathers ? GATHER : 9)));
        ship.pace += change;
        ship.place += ship.pace * dt;
        ship.surge = damp(ship.surge, clamp(change / dt / 0.8, -1, 1) * Math.sign(ship.pace), 5, dt);
        if (Math.abs(goal - ship.place) < 0.0004 && Math.abs(ship.pace) < 0.002) put(goal);
        drift += dt * DRIFT * (1 - ashore);
      }
      ship.way = smooth(clamp(Math.abs(ship.pace) / (CRUISE * 0.8)));
      ship.run = courseOf(ship.place) * ship.stretch + drift;
    },
  };
}
