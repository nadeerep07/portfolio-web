"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { APPS, PROFILE, SCENES, TOOLS } from "./content";
import { CrossingProvider } from "./context";
import "./crossing.css";
import { skyAt } from "./daytime";
import { EDGES } from "./edges";
import { About } from "./scenes/about";
import { Apps } from "./scenes/apps";
import { Build } from "./scenes/build";
import { Home } from "./scenes/home";
import { OpenSource } from "./scenes/open-source";
import { Stack } from "./scenes/stack";
import { Start } from "./scenes/start";
import { Tools } from "./scenes/tools";
import { Work } from "./scenes/work";
import { useHour } from "./use-hour";
import { sceneOf, useRoute } from "./use-route";
import { useStage } from "./use-stage";

const APPS_SCENE = SCENES.findIndex(({ id }) => id === "apps");
const TOOLS_SCENE = SCENES.findIndex(({ id }) => id === "tools");

/** The whole page: nine sections on one route, with a 3D scene behind them. */
export function Crossing() {
  const root = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLElement>(null);
  const swell = useRef<HTMLDivElement>(null);
  const route = useRef<HTMLElement>(null);
  const hour = useHour();
  const [app, setApp] = useState(0);
  const [tool, setTool] = useState(0);

  const { stage, mode } = useStage({ root, host, scroller, swell }, hour);
  const { scene, go, step } = useRoute(scroller, route, stage);

  // phones paint the strip behind the clock and their own bars in the colour of the sky
  const { skies, floor } = EDGES[skyAt(hour)];
  const sky = skies[scene];
  useEffect(() => {
    document.documentElement.style.setProperty("--sky", sky);
    document.querySelectorAll('meta[name="theme-color"]').forEach((bar) => bar.setAttribute("content", sky));
  }, [sky]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const at = e.target as HTMLElement;
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      if (at.closest("input, dialog")) return;
      const { key } = e;
      let handled = true;
      if (key === "ArrowDown" || key === "PageDown") step(1);
      else if (key === "ArrowUp" || key === "PageUp") step(-1);
      else if (key === " " && !at.closest("a, button")) step(e.shiftKey ? -1 : 1);
      else if (key === "Home") go(0);
      else if (key === "End") go(SCENES.length - 1);
      else if (scene === APPS_SCENE && (key === "ArrowRight" || key === "ArrowLeft")) {
        setApp((now) => (now + (key === "ArrowRight" ? 1 : APPS.length - 1)) % APPS.length);
      } else if (scene === TOOLS_SCENE && TOOLS.some((item) => item.key === key.toUpperCase())) {
        setTool(TOOLS.findIndex((item) => item.key === key.toUpperCase()));
      } else handled = false;
      if (handled) e.preventDefault();
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [scene, go, step]);

  /** Links to a section sail there, wherever they are on the page. */
  const follow = (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    const link = (e.target as HTMLElement).closest('a[href^="#"]');
    const index = link ? sceneOf(link.getAttribute("href")!) : -1;
    if (index < 0) return;
    e.preventDefault();
    go(index);
  };

  const crossing = useMemo(() => ({ stage, mode, scene, go }), [stage, mode, scene, go]);

  return (
    <CrossingProvider value={crossing}>
      <div ref={root} className="crossing" data-mode={mode} onClick={follow}>
        <div ref={host} className="stage" aria-hidden="true" />
        {/* a new line for every colour, because Safari only looks at such a line when it appears */}
        <i key={sky} className="edge" style={{ background: sky }} aria-hidden="true" />
        <i key={floor} className="edge" style={{ background: floor }} aria-hidden="true" />

        <header>
          <a className="name" href="#home">
            {PROFILE.name}
          </a>
          <a className="button" href="#start">
            Start a project
          </a>
        </header>

        <main ref={scroller}>
          <Home />
          <About />
          <Build />
          <Apps app={app} setApp={setApp} />
          <Stack />
          <OpenSource />
          <Tools tool={tool} setTool={setTool} />
          <Work />
          <Start />
        </main>

        <div ref={swell} className="swell" aria-hidden="true" />

        <nav
          ref={route}
          className="route"
          style={{ "--stops": SCENES.length } as CSSProperties}
          aria-label="Page sections"
        >
          <svg className="boat" viewBox="0 0 48 40" width="48" height="40" aria-hidden="true">
            <path d="M3 27h40l4-6c-5 12-10 15-18 15H14C8 36 5 32 3 27z" fill="#e33d2e" />
            <path d="M6 27 22 3q4 13 18 19z" fill="#fffaf0" />
            <path d="M16 12q4 7 13 15h-9q-6-6-7.5-9.8z" fill="#ffd23f" />
          </svg>
          {SCENES.map(({ id, label }, i) => (
            <a key={id} href={`#${id}`} aria-current={i === scene ? "true" : undefined}>
              {label}
            </a>
          ))}
        </nav>
      </div>
    </CrossingProvider>
  );
}
