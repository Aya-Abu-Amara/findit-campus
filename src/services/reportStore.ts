import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import type { NewReportInput, Report } from "@/models/report";

/**
 * Student reports live in the Lovable Cloud `reports` table and their photos in
 * the private `report-images` storage bucket. Access rules (who may read, add
 * and change) are enforced by the database, not here.
 */
const IMAGE_BUCKET = "report-images";
const IMAGE_URL_TTL_SECONDS = 60 * 60;

export function toReport(row: Tables<"reports">, imageUrl: string | null): Report {
  return {
    id: row.id,
    itemName: row.item_name,
    description: row.description,
    location: row.location,
    lostDate: row.lost_date,
    imageUrl,
    status: row.status === "found" ? "found" : "lost",
    ownerId: row.user_id,
    ownerEmail: row.owner_email,
    createdAt: Date.parse(row.created_at),
    foundAt: row.found_at ? Date.parse(row.found_at) : null,
  };
}

/** Every report the signed-in student may see; the database leaves out expired ones. */
export async function fetchReports(): Promise<Report[]> {
  const { data: rows, error } = await supabase
    .from("reports")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);

  const paths = rows.flatMap((r) => (r.image_path ? [r.image_path] : []));
  const urls = new Map<string, string>();
  if (paths.length > 0) {
    const { data: signed } = await supabase.storage
      .from(IMAGE_BUCKET)
      .createSignedUrls(paths, IMAGE_URL_TTL_SECONDS);
    for (const entry of signed ?? []) {
      if (entry.path && entry.signedUrl) urls.set(entry.path, entry.signedUrl);
    }
  }
  return rows.map((r) => toReport(r, r.image_path ? (urls.get(r.image_path) ?? null) : null));
}

export const reportsQueryOptions = queryOptions({
  queryKey: ["reports"],
  queryFn: fetchReports,
  // Photo links last an hour; refresh well before that.
  staleTime: 60_000,
  refetchInterval: 10 * 60_000,
});

/** Publishes a Lost report for the signed-in student, uploading the photo first. */
export async function addReport(
  input: NewReportInput,
  image: Blob | null,
  ownerId: string,
): Promise<void> {
  let imagePath: string | null = null;
  if (image) {
    imagePath = `${ownerId}/${crypto.randomUUID()}.jpg`;
    const { error } = await supabase.storage
      .from(IMAGE_BUCKET)
      .upload(imagePath, image, { contentType: "image/jpeg" });
    if (error) throw new Error(error.message);
  }

  const { error } = await supabase.from("reports").insert({
    item_name: input.itemName.trim(),
    description: input.description.trim(),
    location: input.location.trim(),
    lost_date: input.lostDate,
    image_path: imagePath,
  });
  if (error) {
    if (imagePath) await supabase.storage.from(IMAGE_BUCKET).remove([imagePath]);
    throw new Error(error.message);
  }
}

/** Marks a Lost report as Found. The database only lets the owner do this. */
export async function markReportFound(id: string): Promise<boolean> {
  const { data, error } = await supabase
    .from("reports")
    .update({ status: "found" })
    .eq("id", id)
    .eq("status", "lost")
    .select("id");
  if (error) throw new Error(error.message);
  return data.length > 0;
}
