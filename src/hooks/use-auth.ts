import { useSyncExternalStore } from "react";

import { getCurrentUser, subscribeAuth } from "@/services/authService";

const noop = () => () => {};

/** `ready` is false until the browser has loaded the saved demo session. */
export function useAuth() {
  const user = useSyncExternalStore(subscribeAuth, getCurrentUser, () => null);
  const ready = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
  return { user, ready };
}
