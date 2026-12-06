import { format, parseISO } from "date-fns";
import { CalendarDays, FileText, ImageOff, MapPin } from "lucide-react";

import { outlineButton } from "@/components/styles";
import type { Report } from "@/models/report";

interface ItemCardProps {
  report: Report;
  /** Load the photo right away (cards visible when the page opens). */
  priority?: boolean;
  onContact?: (report: Report) => void;
  onMarkFound?: (report: Report) => void;
}

function formatLostDate(value: string) {
  const date = parseISO(value);
  return Number.isNaN(date.getTime()) ? value : format(date, "MMM d, yyyy");
}

export function ItemCard({ report, priority = false, onContact, onMarkFound }: ItemCardProps) {
  const lost = report.status === "lost";

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-xl bg-card shadow-card ring-1 ring-border/50">
      <div className="aspect-[5/4] w-full bg-muted">
        {report.imageUrl ? (
          <img
            src={report.imageUrl}
            alt={report.itemName}
            width={800}
            height={640}
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "auto"}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-muted-foreground">
            <ImageOff className="size-8" strokeWidth={1.5} aria-hidden />
            <span className="text-xs">No image</span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <h3 className="truncate text-xl font-medium text-foreground">{report.itemName}</h3>
        <dl className="flex flex-col gap-2 text-base text-foreground">
          <div className="flex items-start gap-2">
            <dt className="sr-only">Description</dt>
            <FileText
              className="mt-0.5 size-5 shrink-0 text-primary"
              strokeWidth={1.75}
              aria-hidden
            />
            <dd className="min-w-0 break-words">{report.description}</dd>
          </div>
          <div className="flex items-start gap-2">
            <dt className="sr-only">Lost location</dt>
            <MapPin
              className="mt-0.5 size-5 shrink-0 text-primary"
              strokeWidth={1.75}
              aria-hidden
            />
            <dd className="min-w-0 break-words">{report.location}</dd>
          </div>
          <div className="flex items-start gap-2">
            <dt className="sr-only">Lost date</dt>
            <CalendarDays
              className="mt-0.5 size-5 shrink-0 text-primary"
              strokeWidth={1.75}
              aria-hidden
            />
            <dd>{formatLostDate(report.lostDate)}</dd>
          </div>
        </dl>

        <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
          <span
            className={
              lost
                ? "inline-flex h-10 items-center rounded-full bg-lost px-4 text-sm font-medium text-lost-foreground"
                : "inline-flex h-10 items-center rounded-full bg-found px-4 text-sm font-medium text-found-foreground"
            }
          >
            {lost ? "Lost" : "Found"}
          </span>
          {lost && onContact && (
            <button type="button" className={outlineButton} onClick={() => onContact(report)}>
              Contact
            </button>
          )}
          {lost && onMarkFound && (
            <button type="button" className={outlineButton} onClick={() => onMarkFound(report)}>
              Mark as Found
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

export function ItemGrid({ children }: { children: React.ReactNode }) {
  // Six-column grid: a card spans 6, 3 or 2 columns as the screen widens.
  return <ul className="grid grid-cols-6 gap-4 sm:gap-6">{children}</ul>;
}

export function ItemGridCell({ children }: { children: React.ReactNode }) {
  return <li className="col-span-6 sm:col-span-3 lg:col-span-2">{children}</li>;
}
