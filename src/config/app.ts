/**
 * App-wide settings. Change values here, not in pages or components.
 */
export const APP_NAME = "FindIt Campus";
export const APP_SLOGAN = "Lost Something? Find It Together.";

/**
 * Email endings accepted as a university email. Sub-domains are accepted too
 * (e.g. "students.asu.edu.jo"). Leave the list empty to accept any address
 * that is not a personal provider.
 */
export const UNIVERSITY_EMAIL_DOMAINS: readonly string[] = ["asu.edu.jo"];

/** First label of the email domain for providers that are never accepted. */
export const PERSONAL_EMAIL_PROVIDERS: readonly string[] = [
  "gmail",
  "googlemail",
  "yahoo",
  "ymail",
  "outlook",
  "hotmail",
  "live",
  "msn",
  "icloud",
  "aol",
  "proton",
  "protonmail",
  "gmx",
  "yandex",
  "zoho",
];

const HOUR = 60 * 60 * 1000;
/** A Lost report disappears this long after it was published. */
export const LOST_REPORT_TTL_MS = 5 * 24 * HOUR;
/** A Found report disappears this long after it was marked as found. */
export const FOUND_REPORT_TTL_MS = 24 * HOUR;
