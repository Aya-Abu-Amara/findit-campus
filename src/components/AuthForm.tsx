import { Link, useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import { fieldInput, primaryButton } from "@/components/styles";
import { Wordmark } from "@/components/Wordmark";
import { APP_SLOGAN } from "@/config/app";
import { useAuth } from "@/hooks/use-auth";
import { signIn, signUp } from "@/services/authService";
import {
  validateNewPassword,
  validatePassword,
  validateUniversityEmail,
} from "@/services/validation";

interface AuthFormProps {
  mode: "login" | "register";
}

export function AuthForm({ mode }: AuthFormProps) {
  const login = mode === "login";
  const navigate = useNavigate();
  const { user, ready } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ email: string | null; password: string | null }>({
    email: null,
    password: null,
  });
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmSentTo, setConfirmSentTo] = useState<string | null>(null);

  // Already signed in: go straight to the items.
  useEffect(() => {
    if (ready && user) void navigate({ to: "/items", replace: true });
  }, [ready, user, navigate]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    const next = {
      email: validateUniversityEmail(email),
      password: login ? validatePassword(password) : validateNewPassword(password),
    };
    setErrors(next);
    setFormError(null);
    if (next.email || next.password) return;
    setBusy(true);
    const result = login ? await signIn(email, password) : await signUp(email, password);
    setBusy(false);
    if (!result.ok) {
      setFormError(result.error);
      return;
    }
    setPassword("");
    if (result.needsConfirmation) {
      setConfirmSentTo(email.trim().toLowerCase());
      return;
    }
    void navigate({ to: "/items", replace: true });
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 bg-background px-4 py-10">
      <div className="text-center">
        <Wordmark className="text-3xl" />
        <p className="mt-1 text-base text-muted-foreground">{APP_SLOGAN}</p>
      </div>

      <div className="w-full max-w-[480px] rounded-xl bg-card px-6 py-8 shadow-panel ring-1 ring-border/50 sm:px-10 sm:py-10">
        <h1 className="text-center text-[32px] font-medium leading-tight text-primary sm:text-[40px]">
          {login ? "Log In" : "Create Account"}
        </h1>

        <form className="mt-8 flex flex-col gap-3" onSubmit={(e) => void submit(e)} noValidate>
          <div>
            <label htmlFor="email" className="sr-only">
              University Email
            </label>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-primary"
                strokeWidth={1.75}
                aria-hidden
              />
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="University Email"
                value={email}
                maxLength={255}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={errors.email ? true : undefined}
                aria-describedby={errors.email ? "email-error" : undefined}
                className={`${fieldInput} h-12 pl-12`}
              />
            </div>
            {errors.email && (
              <p id="email-error" role="alert" className="mt-1 text-xs text-destructive">
                {errors.email}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="password" className="sr-only">
              Password
            </label>
            <div className="relative">
              <Lock
                className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-primary"
                strokeWidth={1.75}
                aria-hidden
              />
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete={login ? "current-password" : "new-password"}
                placeholder="Password"
                value={password}
                maxLength={128}
                onChange={(e) => setPassword(e.target.value)}
                aria-invalid={errors.password ? true : undefined}
                aria-describedby={errors.password ? "password-error" : undefined}
                className={`${fieldInput} h-12 pl-12 pr-12`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                className="absolute right-2 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition duration-150 hover:bg-accent hover:text-primary"
              >
                {showPassword ? (
                  <EyeOff className="size-5" strokeWidth={1.75} aria-hidden />
                ) : (
                  <Eye className="size-5" strokeWidth={1.75} aria-hidden />
                )}
              </button>
            </div>
            {errors.password && (
              <p id="password-error" role="alert" className="mt-1 text-xs text-destructive">
                {errors.password}
              </p>
            )}
          </div>

          {formError && (
            <p role="alert" className="text-sm text-destructive">
              {formError}
            </p>
          )}
          {confirmSentTo && (
            <p role="status" className="rounded-lg bg-accent px-4 py-3 text-sm text-foreground">
              Almost done: we sent a confirmation link to {confirmSentTo}. Open it, then log in.
            </p>
          )}

          <button type="submit" disabled={busy} className={`${primaryButton} mt-3`}>
            {busy ? "Please wait…" : login ? "Log In" : "Register"}
          </button>
        </form>

        <p className="mt-6 text-center text-base text-foreground">
          {login ? "Don't have an account? " : "Already have an account? "}
          <Link
            to={login ? "/register" : "/"}
            className="font-medium text-secondary underline underline-offset-4 transition duration-150 hover:text-primary"
          >
            {login ? "Create Account" : "Log In"}
          </Link>
        </p>
      </div>
    </main>
  );
}
