import type { NewReportInput, Report } from "@/models/report";
import { isExpired } from "@/services/reportLifecycle";

/**
 * Where student-created reports are kept. The demo uses this browser's local
 * storage; the backend stage swaps in a Lovable Cloud implementation of the
 * same interface, where `purgeExpired` becomes a permanent database delete.
 */
export interface ReportRepository {
  load(): Report[];
  save(reports: Report[]): void;
}

const STORAGE_KEY = "findit.reports.v1";

function isReport(value: unknown): value is Report {
  if (!value || typeof value !== "object") return false;
  const r = value as Record<string, unknown>;
  return (
    typeof r["id"] === "string" &&
    typeof r["itemName"] === "string" &&
    typeof r["description"] === "string" &&
    typeof r["location"] === "string" &&
    typeof r["lostDate"] === "string" &&
    typeof r["ownerEmail"] === "string" &&
    typeof r["createdAt"] === "number" &&
    (r["status"] === "lost" || r["status"] === "found") &&
    (r["imageUrl"] === null || typeof r["imageUrl"] === "string") &&
    (r["foundAt"] === null || typeof r["foundAt"] === "number")
  );
}

export const localStorageReportRepository: ReportRepository = {
  load() {
    try {
      const parsed: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
      return Array.isArray(parsed) ? parsed.filter(isReport) : [];
    } catch {
      return [];
    }
  },
  save(reports) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
  },
};

const repository: ReportRepository = localStorageReportRepository;
const EMPTY: Report[] = [];
let cached: Report[] | undefined;
const listeners = new Set<() => void>();

function commit(next: Report[]) {
  repository.save(next); // throws when storage is full; callers report it
  cached = next;
  listeners.forEach((l) => l());
}

export function subscribeReports(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getStoredReports(): Report[] {
  if (cached === undefined) {
    const loaded = repository.load();
    const alive = purgeExpired(loaded, Date.now());
    cached = alive;
    if (alive.length !== loaded.length) {
      try {
        repository.save(alive);
      } catch {
        // purge is retried on next load
      }
    }
  }
  return cached;
}

export function getServerReports(): Report[] {
  return EMPTY;
}

/** Drops expired reports for good. */
export function purgeExpired(reports: readonly Report[], now: number): Report[] {
  return reports.filter((r) => !isExpired(r, now));
}

export function addReport(input: NewReportInput, ownerEmail: string): Report {
  const report: Report = {
    id: crypto.randomUUID(),
    itemName: input.itemName.trim(),
    description: input.description.trim(),
    location: input.location.trim(),
    lostDate: input.lostDate,
    imageUrl: input.imageUrl,
    status: "lost",
    ownerEmail,
    createdAt: Date.now(),
    foundAt: null,
  };
  commit([...getStoredReports(), report]);
  return report;
}

/** Only the owner can mark a Lost report as Found; the recovery time is recorded. */
export function markReportFound(id: string, ownerEmail: string): boolean {
  let changed = false;
  const next = getStoredReports().map((r) => {
    if (r.id !== id || r.ownerEmail !== ownerEmail || r.status !== "lost") return r;
    changed = true;
    return { ...r, status: "found" as const, foundAt: Date.now() };
  });
  if (changed) commit(next);
  return changed;
}
