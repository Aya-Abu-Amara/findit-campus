import { Copy, Mail } from "lucide-react";
import { toast } from "sonner";

import { outlineButton, primaryButton } from "@/components/styles";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Report } from "@/models/report";

interface ContactDialogProps {
  report: Report | null;
  onClose: () => void;
}

export function ContactDialog({ report, onClose }: ContactDialogProps) {
  async function copy(email: string) {
    try {
      await navigator.clipboard.writeText(email);
      toast.success("Email copied");
    } catch {
      toast.error("Could not copy. Select the email and copy it manually.");
    }
  }

  return (
    <Dialog open={report !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-[calc(100vw-2rem)] gap-5 rounded-xl sm:max-w-sm [&>button:last-child]:hidden">
        {report && (
          <>
            <DialogHeader>
              <DialogTitle className="text-2xl font-medium text-primary">Contact owner</DialogTitle>
              <DialogDescription className="text-base">
                Email the student who reported “{report.itemName}”.
              </DialogDescription>
            </DialogHeader>
            <div className="flex items-center gap-3 rounded-lg border border-input bg-muted px-3 py-3">
              <Mail className="size-5 shrink-0 text-primary" strokeWidth={1.75} aria-hidden />
              <span className="min-w-0 select-all break-all text-base text-foreground">
                {report.ownerEmail}
              </span>
            </div>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                className={primaryButton}
                onClick={() => void copy(report.ownerEmail)}
              >
                <Copy className="size-5" strokeWidth={1.75} aria-hidden />
                Copy Email
              </button>
              <button
                type="button"
                className={`${outlineButton} h-[52px] w-full text-base`}
                onClick={onClose}
              >
                Close
              </button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
