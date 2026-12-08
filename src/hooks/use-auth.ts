import { useSyncExternalStore } from "react";

import { getCurrentUser, isAuthReady, subscribeAuth } from "@/services/authService";

/** `ready` is false until the browser has restored the saved session. */
export function useAuth() {
  const user = useSyncExternalStore(subscribeAuth, getCurrentUser, () => null);
  const ready = useSyncExternalStore(subscribeAuth, isAuthReady, () => false);
  return { user, ready };
}
