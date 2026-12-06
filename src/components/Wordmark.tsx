import { cn } from "@/lib/utils";

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("font-semibold tracking-tight", className)}>
      <span className="text-primary">FindIt</span> <span className="text-secondary">Campus</span>
    </span>
  );
}
