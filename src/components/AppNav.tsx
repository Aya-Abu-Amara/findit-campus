import { useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";

import { Wordmark } from "@/components/Wordmark";
import { signOut } from "@/services/authService";

const tab =
  "shrink-0 rounded-lg px-3 py-2 text-sm font-medium text-foreground transition duration-150 hover:bg-accent sm:px-4 sm:text-base data-[status=active]:bg-primary data-[status=active]:text-primary-foreground data-[status=active]:shadow-card";

export function AppNav() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  async function logout() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await signOut();
    void navigate({ to: "/", replace: true });
  }

  return (
    <header className="border-b border-border/60 bg-background">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <Link to="/items" aria-label="FindIt Campus — All Items">
          <Wordmark className="text-2xl sm:text-[28px]" />
        </Link>
        <nav
          aria-label="Main"
          className="-mx-1 flex items-center gap-1 overflow-x-auto px-1 sm:gap-2"
        >
          <Link to="/items" className={tab}>
            All Items
          </Link>
          <Link to="/add-report" className={tab}>
            Add Report
          </Link>
          <Link to="/my-reports" className={tab}>
            My Reports
          </Link>
          <button
            type="button"
            className={tab}
            onClick={() => void logout()}
          >
            Logout
          </button>
        </nav>
      </div>
    </header>
  );
}
