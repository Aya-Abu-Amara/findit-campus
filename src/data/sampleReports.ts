import { format } from "date-fns";

import { UNIVERSITY_EMAIL_DOMAINS } from "@/config/app";
import type { Report } from "@/models/report";
import bottle from "@/assets/item-bottle.jpg.asset.json";
import headphones from "@/assets/item-headphones.jpg.asset.json";
import keys from "@/assets/item-keys.jpg.asset.json";
import laptop from "@/assets/item-laptop.jpg.asset.json";
import wallet from "@/assets/item-wallet.jpg.asset.json";

const HOUR = 60 * 60 * 1000;
const domain = `students.${UNIVERSITY_EMAIL_DOMAINS[0] ?? "university.edu"}`;

interface Sample {
  id: string;
  itemName: string;
  description: string;
  location: string;
  imageUrl: string | null;
  owner: string;
  hoursAgo: number;
  foundHoursAgo?: number;
}

// Fictional demonstration data only: no real students, items or addresses.
const samples: Sample[] = [
  {
    id: "demo-laptop",
    itemName: "Laptop",
    description: "Black laptop",
    location: "Library",
    imageUrl: laptop.url,
    owner: "omar.khalil",
    hoursAgo: 5,
  },
  {
    id: "demo-wallet",
    itemName: "Wallet",
    description: "Brown leather wallet",
    location: "IT cafeteria",
    imageUrl: wallet.url,
    owner: "lina.haddad",
    hoursAgo: 26,
  },
  {
    id: "demo-headphones",
    itemName: "Headphones",
    description: "White headphones",
    location: "Faculty of Dentistry",
    imageUrl: headphones.url,
    owner: "sara.nasser",
    hoursAgo: 50,
    foundHoursAgo: 4,
  },
  {
    id: "demo-id-card",
    itemName: "Student ID card",
    description: "ID card on a blue lanyard",
    location: "University entrance",
    imageUrl: null,
    owner: "yousef.saleh",
    hoursAgo: 60,
  },
  {
    id: "demo-keys",
    itemName: "Keys",
    description: "Three keys with a black fob",
    location: "Parking area",
    imageUrl: keys.url,
    owner: "rami.aziz",
    hoursAgo: 74,
  },
  {
    id: "demo-bottle",
    itemName: "Water bottle",
    description: "Teal metal water bottle",
    location: "Sports facilities",
    imageUrl: bottle.url,
    owner: "noor.hamdan",
    hoursAgo: 98,
  },
];

let cached: Report[] | undefined;

/**
 * Demo reports, dated relative to the moment the app opens so the demonstration
 * never runs empty. They are not saved; real reports will come from the backend.
 */
export function getSampleReports(): Report[] {
  if (!cached) {
    const base = Date.now();
    cached = samples.map((s) => {
      const createdAt = base - s.hoursAgo * HOUR;
      const found = s.foundHoursAgo !== undefined;
      return {
        id: s.id,
        itemName: s.itemName,
        description: s.description,
        location: s.location,
        lostDate: format(createdAt, "yyyy-MM-dd"),
        imageUrl: s.imageUrl,
        status: found ? "found" : "lost",
        ownerId: "",
        ownerEmail: `${s.owner}@${domain}`,
        createdAt,
        foundAt: found ? base - (s.foundHoursAgo ?? 0) * HOUR : null,
      } satisfies Report;
    });
  }
  return cached;
}
