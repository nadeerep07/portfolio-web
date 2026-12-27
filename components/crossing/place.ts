/**
 * The layout with the text above the ship and the controls below it. Everywhere else the text
 * stands beside the ship. crossing.css uses the same query.
 */
export const NARROW =
  "(max-aspect-ratio: 9/10), (max-width: 760px) and (max-aspect-ratio: 13/10), (max-width: 540px)";

/** How far along the route the page is scrolled: 0 is the first section, 1 is the second, and so on. */
export function placeOf(scroller: HTMLElement, sections: HTMLElement[]) {
  const { scrollTop, clientHeight } = scroller;
  let place = 0;
  for (const section of sections.slice(1)) {
    const share = (scrollTop + clientHeight - section.offsetTop) / clientHeight;
    place += Math.min(1, Math.max(0, share));
  }
  return place;
}
