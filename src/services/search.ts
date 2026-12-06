import type { Report } from "@/models/report";

/**
 * A matcher decides whether a report fits a query. The app ships with item-name
 * matching only. A later semantic (AI) matcher can implement the same signature
 * using name, description, location and image, and be passed to `searchReports`.
 */
export type ReportMatcher = (report: Report, query: string) => boolean;

export const itemNameMatcher: ReportMatcher = (report, query) =>
  report.itemName.toLowerCase().includes(query.toLowerCase());

export function searchReports(
  reports: readonly Report[],
  query: string,
  matcher: ReportMatcher = itemNameMatcher,
): Report[] {
  const q = query.trim();
  if (!q) return [...reports];
  return reports.filter((r) => matcher(r, q));
}
