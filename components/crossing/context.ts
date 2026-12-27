"use client";

import { createContext, useContext } from "react";
import type { Mode } from "./use-stage";
import type { Stage } from "./stage/stage";

export interface Crossing {
  /** The 3D scene, once it is there. Every control must also work without it. */
  stage: Stage | null;
  mode: Mode;
  /** The section on screen, as an index in SCENES. */
  scene: number;
  /** Sails to a section. */
  go: (index: number) => void;
}

const Context = createContext<Crossing | null>(null);

export const CrossingProvider = Context.Provider;

export function useCrossing() {
  const crossing = useContext(Context);
  if (!crossing) throw new Error("useCrossing must be used inside the crossing");
  return crossing;
}
