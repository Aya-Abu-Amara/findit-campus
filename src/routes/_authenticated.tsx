import { Outlet, createFileRoute, redirect, useRouter } from "@tanstack/react-router";

import { AppNav } from "@/components/AppNav";
import { supabase } from "@/integrations/supabase/client";
import { reportsQueryOptions } from "@/services/reportStore";

// Pages for signed-in students. The session is kept in the browser, so the
// check runs there; the database enforces who may read and change reports.
export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/" });
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(reportsQueryOptions),
  component: AuthenticatedLayout,
  errorComponent: LoadError,
  notFoundComponent: () => (
    <div className="min-h-screen bg-background p-8 text-center text-foreground">
      Page not found.
    </div>
  ),
});

function LoadError() {
  const router = useRouter();
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-4 text-center">
      <p className="text-base text-foreground">The reports could not be loaded.</p>
      <button
        type="button"
        className="h-11 rounded-full bg-primary px-6 text-base font-medium text-primary-foreground"
        onClick={() => void router.invalidate()}
      >
        Try again
      </button>
    </div>
  );
}

function AuthenticatedLayout() {
  return (
    <div className="min-h-screen bg-background">
      <AppNav />
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <Outlet />
      </main>
    </div>
  );
}
