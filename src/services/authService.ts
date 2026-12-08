import type { User } from "@supabase/supabase-js";

import { supabase } from "@/integrations/supabase/client";
import type { AppUser } from "@/models/report";

/**
 * Real sign-in on Lovable Cloud. Pages use only signIn / signUp / signOut and
 * the useAuth hook; the root route feeds session changes in with setSessionUser.
 */
let current: AppUser | null = null;
let ready = false;
const listeners = new Set<() => void>();

export function subscribeAuth(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getCurrentUser(): AppUser | null {
  return current;
}

export function isAuthReady(): boolean {
  return ready;
}

/** Called by the single auth listener in the root route. */
export function setSessionUser(user: User | null | undefined) {
  const next = user?.email ? { id: user.id, email: user.email.toLowerCase() } : null;
  const changed = !ready || next?.id !== current?.id || next?.email !== current?.email;
  ready = true;
  if (!changed) return;
  current = next;
  listeners.forEach((l) => l());
}

export type AuthResult = { ok: true; needsConfirmation: boolean } | { ok: false; error: string };

function describe(message: string, code: string | undefined): string {
  if (code === "invalid_credentials") return "Wrong email or password.";
  if (code === "email_not_confirmed")
    return "Confirm your email first: open the link we sent to your university inbox.";
  if (code === "user_already_exists")
    return "An account with this email already exists. Log in instead.";
  if (code === "weak_password") return "Choose a stronger password.";
  if (code === "over_email_send_rate_limit" || code === "over_request_rate_limit")
    return "Too many attempts. Wait a few minutes and try again.";
  return message || "Something went wrong. Try again.";
}

export async function signIn(email: string, password: string): Promise<AuthResult> {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });
  if (error) return { ok: false, error: describe(error.message, error.code) };
  setSessionUser(data.user);
  return { ok: true, needsConfirmation: false };
}

export async function signUp(email: string, password: string): Promise<AuthResult> {
  const { data, error } = await supabase.auth.signUp({
    email: email.trim().toLowerCase(),
    password,
    options: { emailRedirectTo: window.location.origin },
  });
  if (error) return { ok: false, error: describe(error.message, error.code) };
  // An address that is already registered comes back with no identities.
  if (data.user && data.user.identities?.length === 0) {
    return { ok: false, error: describe("", "user_already_exists") };
  }
  if (data.session) setSessionUser(data.user);
  return { ok: true, needsConfirmation: data.session === null };
}

export async function signOut(): Promise<void> {
  await supabase.auth.signOut();
  setSessionUser(null);
}
