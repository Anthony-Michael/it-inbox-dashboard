// ─── Enums / Union Types ─────────────────────────────────────────────────────

export type TicketStatus =
  | "open"
  | "in_progress"
  | "waiting"
  | "resolved"
  | "closed";

export type TicketPriority = "low" | "normal" | "high" | "urgent";

export type TicketCategory =
  | "hardware"
  | "software"
  | "network"
  | "access"
  | "printer"
  | "phone"
  | "pos"
  | "other";

// ─── Domain Models ────────────────────────────────────────────────────────────

export interface AppUser {
  id: string;
  email: string;
  name: string | null;
  avatar_url: string | null;
  created_at: string;
}

export interface Ticket {
  id: string;
  gmail_thread_id: string;
  subject: string;
  requester_email: string;
  requester_name: string | null;
  /** All email addresses involved in the thread */
  participants: string[];
  status: TicketStatus;
  priority: TicketPriority;
  category: TicketCategory | null;
  assignee_id: string | null;
  assignee?: AppUser;
  /** e.g. "Calgary – Sunridge" parsed from email or manually set */
  store_location: string | null;
  /** Latest message snippet from Gmail */
  snippet: string | null;
  unread: boolean;
  message_count: number;
  last_message_at: string;
  last_synced_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface TicketNote {
  id: string;
  ticket_id: string;
  author_id: string;
  author?: AppUser;
  content: string;
  created_at: string;
  updated_at: string;
}

// ─── Gmail Models ─────────────────────────────────────────────────────────────

export interface GmailMessage {
  id: string;
  thread_id: string;
  from: string;
  to: string[];
  cc: string[];
  subject: string;
  snippet: string;
  body_text: string | null;
  body_html: string | null;
  date: string;
  labels: string[];
}

export interface GmailThreadCache {
  id: string;
  gmail_thread_id: string;
  ticket_id: string;
  messages: GmailMessage[];
  raw_subject: string;
  synced_at: string;
}

// ─── Sync Logs ────────────────────────────────────────────────────────────────

export interface SyncLog {
  id: string;
  started_at: string;
  completed_at: string | null;
  status: "running" | "success" | "error";
  threads_found: number;
  tickets_created: number;
  tickets_updated: number;
  error_message: string | null;
}

// ─── Filters & UI State ───────────────────────────────────────────────────────

export interface TicketFilters {
  status: TicketStatus | "all";
  priority: TicketPriority | "all";
  category: TicketCategory | "all";
  assignee_id: string | "all";
  store_location: string;
  search: string;
  unread_only: boolean;
  stale_only: boolean;
}

// ─── API Response Shapes ──────────────────────────────────────────────────────

export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
}

export interface SyncResponse {
  threads_found: number;
  tickets_created: number;
  tickets_updated: number;
  log_id: string;
}

// ─── NextAuth Session Extension ───────────────────────────────────────────────

declare module "next-auth" {
  interface Session {
    accessToken?: string;
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    accessToken?: string;
    refreshToken?: string;
    expiresAt?: number;
  }
}
