"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const browser = () => true;
const initial = () => false;

// Static exports paint before React attaches input handlers. Let controlled
// fields accept edits only once React can keep their values across re-renders.
export function useHydrated() {
  return useSyncExternalStore(subscribe, browser, initial);
}
