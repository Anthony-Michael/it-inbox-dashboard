import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { formatDistanceToNow, parseISO, differenceInHours } from "date-fns";
import type { TicketStatus, TicketPriority, TicketCategory } from "@/types";

// ─── Tailwind class merging ───────────────────────────────────────────────────

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ─── Date helpers ─────────────────────────────────────────────────────────────

export function timeAgo(dateString: string): string {
  try {
    return formatDistanceToNow(parseISO(dateString), { addSuffix: true });
  } catch {
    return "unknown";
  }
}

export function isStale(lastMessageAt: string, thresholdHours = 48): boolean {
  try {
    const diff = differenceInHours(new Date(), parseISO(lastMessageAt));
    return diff >= thresholdHours;
  } catch {
    return false;
  }
}

// ─── Label helpers ────────────────────────────────────────────────────────────

export const STATUS_LABELS: Record<TicketStatus, string> = {
  open: "Open",
  in_progress: "In Progress",
  waiting: "Waiting",
  resolved: "Resolved",
  closed: "Closed",
};

export const PRIORITY_LABELS: Record<TicketPriority, string> = {
  low: "Low",
  normal: "Normal",
  high: "High",
  urgent: "Urgent",
};

export const CATEGORY_LABELS: Record<TicketCategory, string> = {
  hardware: "Hardware",
  software: "Software",
  network: "Network",
  access: "Access / Login",
  printer: "Printer",
  phone: "Phone",
  pos: "POS System",
  other: "Other",
};

// ─── Color helpers ────────────────────────────────────────────────────────────

export const STATUS_COLORS: Record<TicketStatus, string> = {
  open: "bg-blue-100 text-blue-800 ring-blue-200",
  in_progress: "bg-amber-100 text-amber-800 ring-amber-200",
  waiting: "bg-purple-100 text-purple-800 ring-purple-200",
  resolved: "bg-green-100 text-green-800 ring-green-200",
  closed: "bg-gray-100 text-gray-600 ring-gray-200",
};

export const PRIORITY_COLORS: Record<TicketPriority, string> = {
  low: "bg-gray-100 text-gray-600 ring-gray-200",
  normal: "bg-sky-100 text-sky-800 ring-sky-200",
  high: "bg-orange-100 text-orange-800 ring-orange-200",
  urgent: "bg-red-100 text-red-800 ring-red-200",
};

// ─── Email parsing ────────────────────────────────────────────────────────────

/** Extract display name from "Name <email@example.com>" format */
export function parseEmailName(raw: string): string {
  const match = raw.match(/^(.+?)\s*<[^>]+>/);
  if (match) return match[1].trim().replace(/^"|"$/g, "");
  return raw.trim();
}

export function parseEmailAddress(raw: string): string {
  const match = raw.match(/<([^>]+)>/);
  if (match) return match[1].trim();
  return raw.trim();
}

/** Best-effort guess at which store a ticket is from, based on subject/sender */
export function guessStoreLocation(
  subject: string,
  participants: string[]
): string | null {
  const text = [subject, ...participants].join(" ").toLowerCase();
  const stores = [
    "sunridge",
    "marlborough",
    "coventry",
    "shawnessy",
    "country hills",
    "westbrook",
    "beacon hill",
    "dalhousie",
    "saddletowne",
    "forest lawn",
    "marda loop",
    "kensington",
    "chinook",
  ];
  for (const store of stores) {
    if (text.includes(store)) {
      return store.replace(/\b\w/g, (c) => c.toUpperCase());
    }
  }
  return null;
}

// ─── Misc ─────────────────────────────────────────────────────────────────────

export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength - 1) + "…";
}

export const IT_EMAIL = "itsupport@inspiredcannabis.ca";
