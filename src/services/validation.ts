import { PERSONAL_EMAIL_PROVIDERS, UNIVERSITY_EMAIL_DOMAINS } from "@/config/app";
import type { NewReportInput } from "@/models/report";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Returns an error message, or null when the address is an accepted university email. */
export function validateUniversityEmail(
  raw: string,
  allowedDomains: readonly string[] = UNIVERSITY_EMAIL_DOMAINS,
): string | null {
  const email = raw.trim().toLowerCase();
  if (!email) return "University email is required.";
  if (email.length > 255 || !EMAIL_PATTERN.test(email)) return "Enter a valid email address.";

  const domain = email.slice(email.lastIndexOf("@") + 1);
  const provider = domain.split(".")[0] ?? "";
  if (PERSONAL_EMAIL_PROVIDERS.includes(provider)) {
    return "Personal emails (Gmail, Yahoo, Outlook…) are not accepted. Use your university email.";
  }
  if (
    allowedDomains.length > 0 &&
    !allowedDomains.some((d) => domain === d || domain.endsWith(`.${d}`))
  ) {
    return `Use your university email ending in @${allowedDomains[0] ?? ""}.`;
  }
  return null;
}

export function validatePassword(raw: string): string | null {
  return raw.length === 0 ? "Password is required." : null;
}

/** Passwords chosen at registration. */
export function validateNewPassword(raw: string): string | null {
  if (raw.length === 0) return "Password is required.";
  return raw.length < 6 ? "Use at least 6 characters." : null;
}

export type ReportField = "itemName" | "description" | "location" | "lostDate";
export type ReportErrors = Partial<Record<ReportField, string>>;

/** `today` is the current local calendar day as yyyy-MM-dd. */
export function validateReport(input: NewReportInput, today: string): ReportErrors {
  const errors: ReportErrors = {};
  const name = input.itemName.trim();
  const description = input.description.trim();
  const location = input.location.trim();

  if (!name) errors.itemName = "Item name is required.";
  else if (name.length > 60) errors.itemName = "Keep the item name under 60 characters.";

  if (!description) errors.description = "Description is required.";
  else if (description.length > 300)
    errors.description = "Keep the description under 300 characters.";

  if (!location) errors.location = "Location is required.";
  else if (location.length > 80) errors.location = "Keep the location under 80 characters.";

  if (!input.lostDate) errors.lostDate = "Lost date is required.";
  else if (!/^\d{4}-\d{2}-\d{2}$/.test(input.lostDate)) errors.lostDate = "Enter a valid date.";
  else if (input.lostDate > today) errors.lostDate = "The lost date cannot be in the future.";

  return errors;
}
