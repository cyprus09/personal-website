import { useSyncExternalStore } from "react";

const MINUTE = 60_000;
const subscribe = (changed: () => void) => {
  const id = setInterval(changed, 10_000);
  return () => clearInterval(id);
};
const thisMinute = () => Math.floor(Date.now() / MINUTE) * MINUTE;

/** The current time to the minute, or 0 in prerendered HTML, where "now" would be the build time. */
export const useNow = () => useSyncExternalStore(subscribe, thisMinute, () => 0);
