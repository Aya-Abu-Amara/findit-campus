export type ReportStatus = "lost" | "found";

export interface Report {
  id: string;
  itemName: string;
  description: string;
  location: string;
  /** Calendar day the item was lost, as yyyy-MM-dd. */
  lostDate: string;
  imageUrl: string | null;
  status: ReportStatus;
  /** Account id of the student who published it; empty for sample items. */
  ownerId: string;
  ownerEmail: string;
  /** Publication time, epoch milliseconds. */
  createdAt: number;
  /** Recovery time, epoch milliseconds; null while the item is still lost. */
  foundAt: number | null;
}

export interface NewReportInput {
  itemName: string;
  description: string;
  location: string;
  lostDate: string;
}

export interface AppUser {
  id: string;
  email: string;
}
