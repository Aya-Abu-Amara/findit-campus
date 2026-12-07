import { createFileRoute } from "@tanstack/react-router";
import { fallback, zodValidator } from "@tanstack/zod-adapter";
import { Search, SearchX } from "lucide-react";
import { useState } from "react";
import { z } from "zod";

import { ContactDialog } from "@/components/ContactDialog";
import { EmptyState } from "@/components/EmptyState";
import { ItemCard, ItemGrid, ItemGridCell } from "@/components/ItemCard";
import { fieldInput } from "@/components/styles";
import { useReports } from "@/hooks/use-reports";
import type { Report } from "@/models/report";
import { searchReports } from "@/services/search";

const searchSchema = z.object({ q: fallback(z.string(), "").optional() });

export const Route = createFileRoute("/_authenticated/items")({
  validateSearch: zodValidator(searchSchema),
  head: () => ({
    meta: [
      { title: "All Items — FindIt Campus" },
      { name: "description", content: "Browse and search lost-item reports from across campus." },
      { property: "og:title", content: "All Items — FindIt Campus" },
      {
        property: "og:description",
        content: "Browse and search lost-item reports from across campus.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AllItemsPage,
});

function AllItemsPage() {
  const { q } = Route.useSearch();
  const navigate = Route.useNavigate();
  const reports = useReports();
  const [query, setQuery] = useState(q ?? "");
  const [contact, setContact] = useState<Report | null>(null);

  const results = searchReports(reports, query);

  function onSearch(value: string) {
    setQuery(value);
    void navigate({ to: ".", search: value.trim() ? { q: value } : { q: undefined }, replace: true });
  }

  return (
    <>
      <h1 className="sr-only">All Items</h1>
      <div className="relative max-w-3xl">
        <label htmlFor="item-search" className="sr-only">
          Search by item name
        </label>
        <Search
          className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-foreground"
          strokeWidth={2}
          aria-hidden
        />
        <input
          id="item-search"
          type="search"
          value={query}
          maxLength={60}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="Search by item name..."
          className={`${fieldInput} h-12 pl-12`}
        />
      </div>

      <section aria-label="Reports" className="mt-6 sm:mt-8">
        {results.length === 0 ? (
          query.trim() ? (
            <EmptyState
              icon={SearchX}
              title="No matching items"
              message={`No reports match “${query.trim()}”. Check the spelling or try a shorter name.`}
            />
          ) : (
            <EmptyState
              icon={Search}
              title="No reports right now"
              message="Nothing has been reported lost in the last few days."
            />
          )
        ) : (
          <ItemGrid>
            {results.map((report, index) => (
              <ItemGridCell key={report.id}>
                <ItemCard report={report} priority={index < 3} onContact={setContact} />
              </ItemGridCell>
            ))}
          </ItemGrid>
        )}
      </section>

      <ContactDialog report={contact} onClose={() => setContact(null)} />
    </>
  );
}
