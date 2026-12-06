import { FOUND_REPORT_TTL_MS, LOST_REPORT_TTL_MS } from "@/config/app";
import type { Report } from "@/models/report";

/** Moment (epoch ms) from which the report is no longer shown anywhere. */
export function expiresAt(report: Report): number {
  if (report.status === "found" && report.foundAt !== null) {
    return report.foundAt + FOUND_REPORT_TTL_MS;
  }
  return report.createdAt + LOST_REPORT_TTL_MS;
}

export function isExpired(report: Report, now: number): boolean {
  return now >= expiresAt(report);
}

/** Reports still alive at `now`, newest first. */
export function visibleReports(reports: readonly Report[], now: number): Report[] {
  return reports.filter((r) => !isExpired(r, now)).sort((a, b) => b.createdAt - a.createdAt);
}
