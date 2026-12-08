import { describe, expect, it } from "vitest";

import type { Report } from "@/models/report";
import { isExpired, visibleReports } from "@/services/reportLifecycle";
import { searchReports } from "@/services/search";
import {
  validateNewPassword,
  validateReport,
  validateUniversityEmail,
} from "@/services/validation";

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

function report(over: Partial<Report> = {}): Report {
  return {
    id: "1",
    itemName: "Black Laptop",
    description: "d",
    location: "Library",
    lostDate: "2026-12-01",
    imageUrl: null,
    status: "lost",
    ownerId: "u1",
    ownerEmail: "a@asu.edu.jo",
    createdAt: 0,
    foundAt: null,
    ...over,
  };
}

describe("university email", () => {
  it("rejects empty and malformed addresses", () => {
    expect(validateUniversityEmail("  ")).not.toBeNull();
    expect(validateUniversityEmail("student@")).not.toBeNull();
    expect(validateUniversityEmail("student.asu.edu.jo")).not.toBeNull();
  });

  it.each(["a@gmail.com", "a@yahoo.com", "a@yahoo.co.uk", "a@outlook.com", "A@Hotmail.com"])(
    "rejects personal provider %s",
    (email) => {
      expect(validateUniversityEmail(email)).toMatch(/personal/i);
      expect(validateUniversityEmail(email, [])).toMatch(/personal/i);
    },
  );

  it("accepts only the configured university domain and its sub-domains", () => {
    expect(validateUniversityEmail("s@asu.edu.jo", ["asu.edu.jo"])).toBeNull();
    expect(validateUniversityEmail("S@Students.asu.edu.jo ", ["asu.edu.jo"])).toBeNull();
    expect(validateUniversityEmail("s@other.edu", ["asu.edu.jo"])).not.toBeNull();
    expect(validateUniversityEmail("s@fakeasu.edu.jo", ["asu.edu.jo"])).not.toBeNull();
  });
});

describe("new password", () => {
  it("needs at least 6 characters", () => {
    expect(validateNewPassword("")).not.toBeNull();
    expect(validateNewPassword("12345")).not.toBeNull();
    expect(validateNewPassword("123456")).toBeNull();
  });
});

describe("report lifecycle", () => {
  it("expires a Lost report 5 days after publication", () => {
    expect(isExpired(report(), 5 * DAY - 1)).toBe(false);
    expect(isExpired(report(), 5 * DAY)).toBe(true);
  });

  it("expires a Found report 24 hours after it was marked found", () => {
    const found = report({ status: "found", foundAt: 2 * DAY });
    expect(isExpired(found, 3 * DAY - 1)).toBe(false);
    expect(isExpired(found, 3 * DAY)).toBe(true);
  });

  it("hides expired reports and sorts the rest newest first", () => {
    const list = [
      report({ id: "old", createdAt: 0 }),
      report({ id: "a", createdAt: 3 * DAY }),
      report({ id: "b", createdAt: 4 * DAY }),
    ];
    expect(visibleReports(list, 5 * DAY + HOUR).map((r) => r.id)).toEqual(["b", "a"]);
  });
});

describe("search", () => {
  const list = [
    report({ id: "1" }),
    report({ id: "2", itemName: "Wallet", description: "laptop sleeve" }),
  ];

  it("matches item names partially and case-insensitively", () => {
    expect(searchReports(list, "LAP").map((r) => r.id)).toEqual(["1"]);
    expect(searchReports(list, " wall ").map((r) => r.id)).toEqual(["2"]);
  });

  it("returns everything for an empty query and nothing for no match", () => {
    expect(searchReports(list, "")).toHaveLength(2);
    expect(searchReports(list, "umbrella")).toHaveLength(0);
  });
});

describe("report form", () => {
  const valid = {
    itemName: "Keys",
    description: "Two keys",
    location: "Parking",
    lostDate: "2026-12-06",
  };

  it("requires name, description, location and date", () => {
    const errors = validateReport(
      { itemName: " ", description: "", location: "", lostDate: "" },
      "2026-12-06",
    );
    expect(Object.keys(errors).sort()).toEqual(
      ["description", "itemName", "lostDate", "location"].sort(),
    );
  });

  it("accepts today and rejects a future lost date", () => {
    expect(validateReport(valid, "2026-12-06")).toEqual({});
    expect(
      validateReport({ ...valid, lostDate: "2026-12-07" }, "2026-12-06").lostDate,
    ).toBeDefined();
  });
});
