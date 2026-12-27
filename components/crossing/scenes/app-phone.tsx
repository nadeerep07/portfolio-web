import { useEffect, useState } from "react";
import { APPS } from "../content";

/** A flat phone with the screen of the chosen app, for visitors without the 3D scene. */
export function AppPhone({ app }: { app: number }) {
  const { name, screens } = APPS[app];
  const [view, setView] = useState(0);

  useEffect(() => setView(0), [app]);

  const screen = (
    <img
      src={`/crossing/screens/${screens[view % screens.length]}.webp`}
      alt={`${name} on a phone`}
      width={640}
      height={1378}
      loading="lazy"
    />
  );

  return screens.length > 1 ? (
    <button
      type="button"
      className="phone"
      aria-label={`${name}: next screen`}
      onClick={() => setView(view + 1)}
    >
      {screen}
    </button>
  ) : (
    <div className="phone">{screen}</div>
  );
}
