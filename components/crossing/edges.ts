import type { Sky } from "./daytime";

/**
 * The colours at the edges of the page. Phones paint the strip behind the clock and their own bars with
 * them, so that the scene runs on to the edges of the screen. The skies follow the order of SCENES, and
 * the floor is the colour --deep in crossing.css.
 */
export const EDGES: Record<Sky, { floor: string; skies: string[] }> = {
  // prettier-ignore
  sunrise: {
    floor: "#05343e",
    skies: ["#bae0d2", "#b5dfd3", "#b8e0d2", "#bde1d2", "#d2e5d1", "#b8e0d2", "#a9ddd3", "#fdf0cf", "#b0ded3"],
  },
  // prettier-ignore
  day: {
    floor: "#05343e",
    skies: ["#a3dae3", "#9dd8e3", "#a1d9e3", "#a8dce2", "#c1e4e1", "#a1d9e3", "#8ed4e4", "#f2f8dc", "#97d6e4"],
  },
  // prettier-ignore
  sunset: {
    floor: "#05343e",
    skies: ["#f7a689", "#f6a288", "#ffd88b", "#ffda91", "#ffe1a3", "#ffd88b", "#ffd37e", "#fff2c9", "#f69f87"],
  },
  // prettier-ignore
  night: {
    floor: "#031224",
    skies: ["#122d4c", "#102948", "#0c3446", "#0e384b", "#144659", "#0c3446", "#1c1746", "#5b3f82", "#312a51"],
  },
};
