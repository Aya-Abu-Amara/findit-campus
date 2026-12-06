/** Shared class recipes so every page uses the same brand controls. */
export const primaryButton =
  "inline-flex h-[52px] w-full items-center justify-center gap-2 rounded-full bg-primary px-6 text-base font-medium text-primary-foreground transition duration-150 hover:bg-primary-hover active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-60";

export const outlineButton =
  "inline-flex h-10 items-center justify-center gap-2 rounded-full border border-primary bg-background px-4 text-sm font-medium text-primary transition duration-150 hover:bg-accent active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export const fieldInput =
  "w-full rounded-lg border border-input bg-background px-3 text-base text-foreground transition duration-150 placeholder:text-muted-foreground focus:border-primary focus:outline-hidden focus:ring-3 focus:ring-primary/15 aria-invalid:border-destructive";
