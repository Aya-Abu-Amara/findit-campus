import { useQueryClient } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ClipboardList } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { EmptyState } from "@/components/EmptyState";
import { ItemCard, ItemGrid, ItemGridCell } from "@/components/ItemCard";
import { primaryButton } from "@/components/styles";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useAuth } from "@/hooks/use-auth";
import { useReports } from "@/hooks/use-reports";
import type { Report } from "@/models/report";
import { markReportFound, reportsQueryOptions } from "@/services/reportStore";

export const Route = createFileRoute("/_authenticated/my-reports")({
  head: () => ({
    meta: [
      { title: "My Reports — FindIt Campus" },
      {
        name: "description",
        content: "See the lost-item reports you published and mark them as found.",
      },
      { property: "og:title", content: "My Reports — FindIt Campus" },
      {
        property: "og:description",
        content: "See the lost-item reports you published and mark them as found.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MyReportsPage,
});

function MyReportsPage() {
  const { user } = useAuth();
  const reports = useReports();
  const queryClient = useQueryClient();
  const [pending, setPending] = useState<Report | null>(null);

  const mine = reports.filter((r) => user !== null && r.ownerId === user.id);

  async function confirmFound() {
    if (!pending || !user) return;
    const target = pending;
    setPending(null);
    try {
      if (await markReportFound(target.id)) {
        toast.success(`“${target.itemName}” marked as found`);
      } else {
        toast.error("This report could not be marked as found.");
      }
      await queryClient.invalidateQueries({ queryKey: reportsQueryOptions.queryKey });
    } catch {
      toast.error("The change could not be saved. Try again.");
    }
  }

  return (
    <>
      <h1 className="text-[32px] font-medium leading-tight text-primary sm:text-[40px]">
        My Reports
      </h1>

      <section aria-label="My reports" className="mt-6 sm:mt-8">
        {mine.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="No reports yet"
            message="When you report a lost item, it will show up here so you can mark it as found."
            action={
              <Link to="/add-report" className={`${primaryButton} w-auto`}>
                Add Report
              </Link>
            }
          />
        ) : (
          <ItemGrid>
            {mine.map((report, index) => (
              <ItemGridCell key={report.id}>
                <ItemCard report={report} priority={index < 3} onMarkFound={setPending} />
              </ItemGridCell>
            ))}
          </ItemGrid>
        )}
      </section>

      <AlertDialog open={pending !== null} onOpenChange={(open) => !open && setPending(null)}>
        <AlertDialogContent className="max-w-[calc(100vw-2rem)] rounded-xl sm:max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-2xl font-medium text-primary">
              Mark as found?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-base">
              “{pending?.itemName}” will show as Found, the Contact button will be hidden, and the
              report will be removed 24 hours from now. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2 sm:space-x-0">
            <AlertDialogCancel className="mt-0 h-11 rounded-full border-primary px-5 text-primary">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              className="h-11 rounded-full bg-primary px-5 text-primary-foreground hover:bg-primary-hover"
              onClick={() => void confirmFound()}
            >
              Mark as Found
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
