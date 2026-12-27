"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { OLD_ANCHORS, SCENES } from "./content";
import { placeOf } from "./place";
import type { Stage } from "./stage/stage";

const LAST = SCENES.length - 1;

/** The scene of an address such as "#apps", or -1. Anchors of the previous site still work. */
export function sceneOf(hash: string) {
  const id = hash.replace("#", "");
  return SCENES.findIndex((scene) => scene.id === (OLD_ANCHORS[id] ?? id));
}

/** How far a section can still scroll before its end, for sections that are taller than the screen. */
function roomIn(main: HTMLElement, { offsetTop, offsetHeight }: HTMLElement, by: number) {
  return by > 0 ? offsetTop + offsetHeight - main.scrollTop - main.clientHeight : main.scrollTop - offsetTop;
}

/** Follows the scroll position, and sails to another section. */
export function useRoute(
  scroller: RefObject<HTMLElement | null>,
  route: RefObject<HTMLElement | null>,
  stage: Stage | null,
) {
  const [scene, setScene] = useState(0);
  /** The section that was asked for last, for quick key presses that follow each other. */
  const heading = useRef({ index: 0, at: 0 });

  const sections = useCallback(
    () => Array.from(scroller.current?.querySelectorAll<HTMLElement>("section") ?? []),
    [scroller],
  );

  const go = useCallback(
    (index: number) => {
      const to = Math.min(LAST, Math.max(0, index));
      const section = sections()[to];
      if (!section) return;
      heading.current = { index: to, at: performance.now() };
      if (stage) stage.go(to);
      else {
        const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
        scroller.current?.scrollTo({ top: section.offsetTop, behavior: calm ? "instant" : "smooth" });
      }
      // the next Tab goes to the first control of the section, not back to the menu
      section.focus({ preventScroll: true });
    },
    [scroller, sections, stage],
  );

  /** One step along the route. A section that is taller than the screen scrolls first. */
  const step = useCallback(
    (by: 1 | -1) => {
      const main = scroller.current;
      if (!main) return;
      const all = sections();
      const { index, at } = heading.current;
      const here = performance.now() - at < 1100 ? index : Math.round(placeOf(main, all));
      const rest = roomIn(main, all[here], by);
      if (rest > 8 && all[here].offsetHeight > main.clientHeight + 8) {
        main.scrollBy({ top: by * Math.min(rest, main.clientHeight * 0.7), behavior: "smooth" });
      } else go(here + by);
    },
    [go, scroller, sections],
  );

  useEffect(() => {
    const main = scroller.current;
    if (!main) return;
    const all = sections();
    /** The section that starts at the top of the screen, or -1 while the page scrolls. */
    let resting = -1;
    let request = 0;
    const follow = () => {
      request = 0;
      const place = placeOf(main, all);
      const here = Math.round(place);
      resting = Math.abs(main.scrollTop - all[here].offsetTop) < 2 ? here : -1;
      if (!stage) route.current?.style.setProperty("--place", place.toFixed(3));
      main.classList.toggle("scrolled", resting < 0);
      main.classList.toggle("tall", resting < 0 || all[here].offsetHeight > main.clientHeight + 8);
      setScene(here);
    };
    const onScroll = () => (request ||= requestAnimationFrame(follow));

    const land = () => {
      const index = sceneOf(location.hash);
      if (index >= 0) main.scrollTo({ top: all[index].offsetTop, behavior: "instant" });
    };
    land();
    follow();
    // a section at rest stays in place when the sections above it change their height
    const watcher = new ResizeObserver(() => {
      if (resting >= 0) main.scrollTo({ top: all[resting].offsetTop, behavior: "instant" });
      follow();
    });
    for (const part of [main, ...all]) watcher.observe(part);
    main.addEventListener("scroll", onScroll, { passive: true });
    addEventListener("hashchange", land);
    return () => {
      cancelAnimationFrame(request);
      watcher.disconnect();
      main.removeEventListener("scroll", onScroll);
      removeEventListener("hashchange", land);
    };
  }, [scroller, sections, route, stage]);

  // the small boat on the route keeps pace with the ship
  useEffect(
    () => stage?.on("place", (place) => route.current?.style.setProperty("--place", place.toFixed(3))),
    [stage, route],
  );

  // One swipe on a trackpad, or one turn of a mouse wheel, sails to the next section and no further, however
  // hard it was. The browser alone would run past several sections. Only a section that is taller than the
  // screen scrolls by itself, and where that ends between two sections, the page sails to the nearer one.
  useEffect(() => {
    const main = scroller.current;
    if (!main) return;
    const all = sections();
    /** Whether the page handles this swipe, or leaves it to the browser. */
    let ours = false;
    let by: 1 | -1 = 1;
    /** How far the swipe has come, and when it sailed on. */
    let pushed = 0;
    let sailed = 0;
    /** Pixels a millisecond, averaged over some 80 milliseconds, and the slowest since it sailed on. */
    let speed = 0;
    let slowest = 0;
    let last = 0;
    let top = -1;
    let wait = 0;
    const settle = () => {
      const moving = main.scrollTop !== top;
      top = main.scrollTop;
      wait = moving ? window.setTimeout(settle, 60) : 0;
      if (moving) return;
      const place = placeOf(main, all);
      const near = Math.round(place);
      if (Math.abs(place - near) > 0.002) go(near);
    };
    const onWheel = (e: WheelEvent) => {
      const { deltaX, deltaY, deltaMode, ctrlKey, timeStamp } = e;
      // pinching, swiping sideways and looking round a page that is zoomed in belong to the browser
      if (ctrlKey || Math.abs(deltaX) >= Math.abs(deltaY) || (visualViewport?.scale ?? 1) > 1.01) return;
      if ((e.target as HTMLElement).closest("dialog")) return;
      const push = Math.abs(deltaY) * (deltaMode === 1 ? 30 : deltaMode === 2 ? main.clientHeight : 1);
      const turn = deltaY > 0 ? 1 : -1;
      const pause = Math.max(timeStamp - last, 0.1);
      last = timeStamp;
      // the browser joins several small pushes into a big one when it is busy, so the time between them counts
      const keep = Math.exp(-pause / 80);
      speed = speed * keep + (push / pause) * (1 - keep);
      // a trackpad goes on long after the fingers have left it, but only fingers make it faster again
      const fading = sailed > 0 && timeStamp - sailed > 350;
      const again = fading && speed > slowest * 1.8 + 0.3;
      slowest = fading ? Math.min(slowest, speed) : speed;
      if (pause > 160 || turn !== by || again) {
        ours = roomIn(main, all[Math.round(placeOf(main, all))], turn) <= 8;
        by = turn;
        pushed = sailed = 0;
      }
      if (!ours || !e.cancelable) {
        clearTimeout(wait);
        wait = window.setTimeout(settle, 70);
        return;
      }
      e.preventDefault();
      pushed += push;
      if (sailed || pushed < 20) return;
      sailed = timeStamp;
      step(by);
    };
    main.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      clearTimeout(wait);
      main.removeEventListener("wheel", onWheel);
    };
  }, [go, step, scroller, sections]);

  // the address follows the visitor, so that a copied link opens the same section
  const landed = useRef(false);
  useEffect(() => {
    if (!landed.current) {
      landed.current = true;
      return;
    }
    const wait = setTimeout(() => {
      const { pathname, search, hash } = location;
      const next = scene ? `#${SCENES[scene].id}` : "";
      if (next !== hash) history.replaceState(history.state, "", pathname + search + next);
    }, 350);
    return () => clearTimeout(wait);
  }, [scene]);

  return { scene, go, step };
}
