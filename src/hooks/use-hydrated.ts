import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

// The first hydration render matches SSR, then React reads the browser snapshot.
export function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
