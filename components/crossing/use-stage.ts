"use client";

import { useEffect, useState, useSyncExternalStore, type RefObject } from "react";
import { hourNow } from "./daytime";
import { NARROW } from "./place";
import type { Stage } from "./stage/stage";

/**
 * loading: the page shows still pictures while the 3D scene gets ready.
 * live: the 3D scene runs. still: this visitor gets the pictures only.
 */
export type Mode = "loading" | "live" | "still";

const REDUCED = "(prefers-reduced-motion: reduce)";

export function useMedia(query: string) {
  return useSyncExternalStore(
    (changed) => {
      const list = matchMedia(query);
      list.addEventListener("change", changed);
      return () => list.removeEventListener("change", changed);
    },
    () => matchMedia(query).matches,
    () => false,
  );
}

/** Visitors who save data, and devices with very little memory, get the still pictures. */
function isModest() {
  const { connection, deviceMemory = 8 } = navigator as Navigator & {
    connection?: { saveData?: boolean };
    deviceMemory?: number;
  };
  return connection?.saveData === true || deviceMemory <= 2;
}

const CRASHES = "crossing-crashes";
/** How often the browser ended this page while it was on screen, for this tab. */
let crashes = -1;

/**
 * A phone that runs out of memory ends the page and loads it again, without a word. While the page is
 * on screen it counts itself as a crash, and takes that back when it is left in the normal way. After
 * two real crashes the visitor gets the still pictures.
 */
function hasCrashed() {
  try {
    const keep = (count: number) => sessionStorage.setItem(CRASHES, String(count));
    if (crashes < 0) crashes = Number(sessionStorage.getItem(CRASHES));
    if (crashes > 1) return true;
    const update = () => keep(document.hidden ? crashes : crashes + 1);
    update();
    document.addEventListener("visibilitychange", update);
    addEventListener("pagehide", () => keep(crashes));
  } catch {
    // without storage there is nothing to count
  }
  return false;
}

/** False without WebGL, or when the processor would have to draw everything itself. */
function canDraw() {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: true });
  context?.getExtension("WEBGL_lose_context")?.loseContext();
  return context !== null;
}

/** Runs once the page has loaded and the browser has nothing better to do. */
function whenIdle(run: () => void, signal: AbortSignal) {
  const start = () => {
    if (signal.aborted) return;
    if ("requestIdleCallback" in window) requestIdleCallback(run, { timeout: 1200 });
    else setTimeout(run, 150);
  };
  if (document.readyState === "complete") start();
  else addEventListener("load", start, { once: true, signal });
}

interface Parts {
  root: RefObject<HTMLElement | null>;
  host: RefObject<HTMLElement | null>;
  scroller: RefObject<HTMLElement | null>;
  swell: RefObject<HTMLElement | null>;
}

/** Loads the 3D scene behind the page, and falls back to still pictures when it cannot run. */
export function useStage({ root, host, scroller, swell }: Parts, hour: number) {
  const reduced = useMedia(REDUCED);
  const [stage, setStage] = useState<Stage | null>(null);
  const [mode, setMode] = useState<Mode>("loading");

  useEffect(() => {
    if (reduced || isModest() || hasCrashed()) {
      setMode("still");
      return;
    }
    setMode("loading");
    const life = new AbortController();
    let running: Stage | undefined;
    const stop = () => {
      life.abort();
      running?.dispose();
      running = undefined;
      setStage(null);
    };
    const giveUp = () => {
      stop();
      setMode("still");
    };
    whenIdle(async () => {
      if (!canDraw()) return giveUp();
      try {
        const { createStage } = await import("./stage/stage");
        if (life.signal.aborted) return;
        running = await createStage({
          root: root.current!,
          host: host.current!,
          scroller: scroller.current!,
          sections: Array.from(scroller.current!.querySelectorAll<HTMLElement>("section")),
          swell: swell.current!,
          narrow: matchMedia(NARROW),
          hour: hourNow(),
          onFail: giveUp,
          signal: life.signal,
        });
        if (life.signal.aborted) return stop();
        running.on("live", (on) => setMode(on ? "live" : "loading"));
        setStage(running);
      } catch (error) {
        if (life.signal.aborted) return;
        console.info("The 3D scene cannot run here, so the page shows still pictures.", error);
        giveUp();
      }
    }, life.signal);
    return stop;
  }, [reduced, root, host, scroller, swell]);

  useEffect(() => stage?.setHour(hour), [stage, hour]);

  return { stage, mode };
}
