import type { DemoUser } from "@/models/report";

/**
 * DEMO AUTHENTICATION — not secure.
 * Nothing is checked against a server, the password is never stored or sent
 * anywhere, and the "session" is just the email kept in this browser.
 * Replace this module with real sign-in (Lovable Cloud) in the backend stage;
 * pages only use signIn / signOut / the useAuth hook.
 */
const SESSION_KEY = "findit.demo-session.v1";

let cached: DemoUser | null | undefined;
const listeners = new Set<() => void>();

function read(): DemoUser | null {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && "email" in parsed) {
      const email = (parsed as { email: unknown }).email;
      if (typeof email === "string" && email) return { email };
    }
  } catch {
    // unreadable storage counts as signed out
  }
  return null;
}

function set(user: DemoUser | null) {
  cached = user;
  try {
    if (user) window.localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    else window.localStorage.removeItem(SESSION_KEY);
  } catch {
    // session then lasts until reload
  }
  listeners.forEach((l) => l());
}

export function subscribeAuth(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getCurrentUser(): DemoUser | null {
  if (cached === undefined) cached = read();
  return cached;
}

/** Starts a demo session. The password is deliberately not accepted here. */
export function signIn(email: string): DemoUser {
  const user = { email: email.trim().toLowerCase() };
  set(user);
  return user;
}

export function signOut() {
  set(null);
}
