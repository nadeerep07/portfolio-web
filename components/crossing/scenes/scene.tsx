import { useState, type CSSProperties, type ReactNode } from "react";
import { SCENES } from "../content";
import { useCrossing } from "../context";
import { SKIES } from "../daytime";

const picture = (name: string) => `url(/crossing/stills/${name}.webp)`;

interface Props {
  index: number;
  /** The id of the heading that names this section. */
  title: string;
  children: ReactNode;
}

/** One section of the route, with its still picture for visitors without the 3D scene. */
export function Scene({ index, title, children }: Props) {
  const { mode, scene } = useCrossing();
  const { id } = SCENES[index];
  // While the 3D scene loads, only the section on screen needs its picture. Without 3D its neighbours
  // do too. A picture that is there stays, so that it can fade when the 3D scene takes over.
  const reach = { loading: 0, live: -1, still: 1 }[mode];
  const [pictured, setPictured] = useState(index === 0);
  if (!pictured && Math.abs(index - scene) <= reach) setPictured(true);
  const stills = Object.fromEntries(
    SKIES.flatMap((sky) => [`wide-${sky}`, `tall-${sky}`]).map((kind) => [
      `--${kind}`,
      picture(`${id}-${kind}`),
    ]),
  ) as CSSProperties;

  return (
    <section
      id={id}
      aria-labelledby={title}
      tabIndex={-1}
      className={pictured ? "pictured" : undefined}
      style={stills}
    >
      {children}
    </section>
  );
}
