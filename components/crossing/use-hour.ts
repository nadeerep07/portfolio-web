"use client";

import { useSyncExternalStore } from "react";
import { hourNow, skyAt } from "./daytime";

/** Looks at the clock twice a minute, and when the visitor comes back to the page. */
function follow(changed: () => void) {
  const look = () => {
    document.documentElement.dataset.sky = skyAt(hourNow());
    changed();
  };
  const timer = setInterval(look, 30_000);
  document.addEventListener("visibilitychange", look);
  return () => {
    clearInterval(timer);
    document.removeEventListener("visibilitychange", look);
  };
}

/** The hour on the visitor's clock, in steps of five minutes. The server does not know it, and takes noon. */
export const useHour = () =>
  useSyncExternalStore(
    follow,
    () => Math.floor(hourNow() * 12) / 12,
    () => 12,
  );
