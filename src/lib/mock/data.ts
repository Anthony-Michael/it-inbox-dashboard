/**
 * Mock data for development/testing without a live Gmail connection.
 * Enable by setting NEXT_PUBLIC_MOCK_MODE=true in .env.local
 */
import type { Ticket, TicketNote, GmailThreadCache, GmailMessage } from "@/types";

const now = new Date();
const hoursAgo = (h: number) => new Date(now.getTime() - h * 3_600_000).toISOString();
const daysAgo = (d: number) => hoursAgo(d * 24);

// ─── Mock Users ───────────────────────────────────────────────────────────────

export const MOCK_USERS = [
  { id: "user-1", email: "anthony@inspiredcannabis.ca", name: "Anthony IT", avatar_url: null, created_at: daysAgo(30) },
];

// ─── Mock Tickets ─────────────────────────────────────────────────────────────

export const MOCK_TICKETS: Ticket[] = [
  {
    id: "ticket-1",
    gmail_thread_id: "thread-001",
    subject: "POS system keeps crashing at Sunridge",
    requester_email: "manager.sunridge@inspiredcannabis.ca",
    requester_name: "Sarah M.",
    participants: ["manager.sunridge@inspiredcannabis.ca", "itsupport@inspiredcannabis.ca"],
    status: "open",
    priority: "urgent",
    category: "pos",
    assignee_id: null,
    store_location: "Sunridge",
    snippet: "Hi, the POS has been freezing every 20 minutes since this morning. We've restarted it twice already...",
    unread: true,
    message_count: 3,
    last_message_at: hoursAgo(1),
    last_synced_at: hoursAgo(0.5),
    created_at: hoursAgo(3),
    updated_at: hoursAgo(1),
  },
  {
    id: "ticket-2",
    gmail_thread_id: "thread-002",
    subject: "New employee needs system access - Marlborough",
    requester_email: "manager.marlborough@inspiredcannabis.ca",
    requester_name: "Derek P.",
    participants: ["manager.marlborough@inspiredcannabis.ca", "itsupport@inspiredcannabis.ca", "hr@inspiredcannabis.ca"],
    status: "in_progress",
    priority: "normal",
    category: "access",
    assignee_id: "user-1",
    store_location: "Marlborough",
    snippet: "We have a new team member starting Monday. They'll need access to the POS and inventory system...",
    unread: false,
    message_count: 2,
    last_message_at: hoursAgo(5),
    last_synced_at: hoursAgo(1),
    created_at: hoursAgo(6),
    updated_at: hoursAgo(5),
  },
  {
    id: "ticket-3",
    gmail_thread_id: "thread-003",
    subject: "Receipt printer not working at Coventry Hills",
    requester_email: "manager.coventry@inspiredcannabis.ca",
    requester_name: "Lisa T.",
    participants: ["manager.coventry@inspiredcannabis.ca", "itsupport@inspiredcannabis.ca"],
    status: "waiting",
    priority: "high",
    category: "printer",
    assignee_id: "user-1",
    store_location: "Coventry Hills",
    snippet: "The receipt printer at the main register is showing offline. Customers are waiting for receipts...",
    unread: false,
    message_count: 5,
    last_message_at: hoursAgo(26),
    last_synced_at: hoursAgo(2),
    created_at: daysAgo(2),
    updated_at: hoursAgo(26),
  },
  {
    id: "ticket-4",
    gmail_thread_id: "thread-004",
    subject: "WiFi dropping in back office – Country Hills",
    requester_email: "countryHills@inspiredcannabis.ca",
    requester_name: "Rob K.",
    participants: ["countryHills@inspiredcannabis.ca", "itsupport@inspiredcannabis.ca"],
    status: "open",
    priority: "normal",
    category: "network",
    assignee_id: null,
    store_location: "Country Hills",
    snippet: "Our office WiFi keeps dropping every hour or so. Makes it hard to do end-of-day reports remotely...",
    unread: true,
    message_count: 1,
    last_message_at: hoursAgo(4),
    last_synced_at: hoursAgo(1),
    created_at: hoursAgo(4),
    updated_at: hoursAgo(4),
  },
  {
    id: "ticket-5",
    gmail_thread_id: "thread-005",
    subject: "Laptop screen cracked – need replacement",
    requester_email: "staff.shawnessy@inspiredcannabis.ca",
    requester_name: "Tina W.",
    participants: ["staff.shawnessy@inspiredcannabis.ca", "itsupport@inspiredcannabis.ca"],
    status: "resolved",
    priority: "low",
    category: "hardware",
    assignee_id: "user-1",
    store_location: "Shawnessy",
    snippet: "I accidentally dropped the store laptop. Screen is cracked but still partially usable...",
    unread: false,
    message_count: 4,
    last_message_at: daysAgo(5),
    last_synced_at: daysAgo(4),
    created_at: daysAgo(7),
    updated_at: daysAgo(5),
  },
  {
    id: "ticket-6",
    gmail_thread_id: "thread-006",
    subject: "QuickBooks keeps freezing on month-end",
    requester_email: "finance@inspiredcannabis.ca",
    requester_name: "Amanda L.",
    participants: ["finance@inspiredcannabis.ca", "itsupport@inspiredcannabis.ca"],
    status: "open",
    priority: "high",
    category: "software",
    assignee_id: null,
    store_location: null,
    snippet: "QuickBooks Desktop freezes when generating month-end reports. This is blocking our entire finance close...",
    unread: true,
    message_count: 2,
    last_message_at: hoursAgo(2),
    last_synced_at: hoursAgo(0.5),
    created_at: hoursAgo(8),
    updated_at: hoursAgo(2),
  },
  {
    id: "ticket-7",
    gmail_thread_id: "thread-007",
    subject: "Store phone not receiving calls – Westbrook",
    requester_email: "westbrook@inspiredcannabis.ca",
    requester_name: "James B.",
    participants: ["westbrook@inspiredcannabis.ca", "itsupport@inspiredcannabis.ca"],
    status: "closed",
    priority: "normal",
    category: "phone",
    assignee_id: "user-1",
    store_location: "Westbrook",
    snippet: "Resolved – carrier confirmed outage in area, service restored.",
    unread: false,
    message_count: 6,
    last_message_at: daysAgo(10),
    last_synced_at: daysAgo(9),
    created_at: daysAgo(12),
    updated_at: daysAgo(10),
  },
];

// ─── Mock Notes ───────────────────────────────────────────────────────────────

export const MOCK_NOTES: TicketNote[] = [
  {
    id: "note-1",
    ticket_id: "ticket-1",
    author_id: "user-1",
    author: MOCK_USERS[0],
    content: "Called Sarah – confirmed it's happening only on register 2. Looks like a software conflict. Checking updates.",
    created_at: hoursAgo(2),
    updated_at: hoursAgo(2),
  },
  {
    id: "note-2",
    ticket_id: "ticket-3",
    author_id: "user-1",
    author: MOCK_USERS[0],
    content: "Ordered replacement printer head. ETA 2 business days. Advised store to use paper receipts in the meantime.",
    created_at: hoursAgo(24),
    updated_at: hoursAgo(24),
  },
  {
    id: "note-3",
    ticket_id: "ticket-2",
    author_id: "user-1",
    author: MOCK_USERS[0],
    content: "Account created in POS. Inventory access pending approval from ops.",
    created_at: hoursAgo(4),
    updated_at: hoursAgo(4),
  },
];

// ─── Mock Thread Cache ────────────────────────────────────────────────────────

function mockMessage(
  id: string,
  threadId: string,
  subject: string,
  from: string,
  to: string[],
  body: string,
  date: string
): GmailMessage {
  return {
    id,
    thread_id: threadId,
    from,
    to,
    cc: [],
    subject,
    snippet: body.slice(0, 100),
    body_text: body,
    body_html: null,
    date,
    labels: ["INBOX"],
  };
}

export const MOCK_THREAD_CACHE: Record<string, GmailThreadCache> = {
  "ticket-1": {
    id: "cache-1",
    gmail_thread_id: "thread-001",
    ticket_id: "ticket-1",
    raw_subject: "POS system keeps crashing at Sunridge",
    synced_at: hoursAgo(0.5),
    messages: [
      mockMessage("msg-1a", "thread-001", "POS system keeps crashing at Sunridge", "Sarah M. <manager.sunridge@inspiredcannabis.ca>", ["itsupport@inspiredcannabis.ca"], "Hi, the POS has been freezing every 20 minutes since this morning. We've restarted it twice already but it keeps happening. We're losing sales. Please help ASAP!", hoursAgo(3)),
      mockMessage("msg-1b", "thread-001", "Re: POS system keeps crashing at Sunridge", "IT Support <itsupport@inspiredcannabis.ca>", ["manager.sunridge@inspiredcannabis.ca"], "Hi Sarah, thanks for reaching out. I'll remote in to register 2 now to investigate. Can you tell me what error message you're seeing when it freezes?", hoursAgo(2.5)),
      mockMessage("msg-1c", "thread-001", "Re: POS system keeps crashing at Sunridge", "Sarah M. <manager.sunridge@inspiredcannabis.ca>", ["itsupport@inspiredcannabis.ca"], "It just shows a spinning wheel and then the screen goes black. Sometimes it shows 'Application not responding'. This is happening every 15-20 minutes now.", hoursAgo(1)),
    ],
  },
  "ticket-2": {
    id: "cache-2",
    gmail_thread_id: "thread-002",
    ticket_id: "ticket-2",
    raw_subject: "New employee needs system access - Marlborough",
    synced_at: hoursAgo(1),
    messages: [
      mockMessage("msg-2a", "thread-002", "New employee needs system access - Marlborough", "Derek P. <manager.marlborough@inspiredcannabis.ca>", ["itsupport@inspiredcannabis.ca", "hr@inspiredcannabis.ca"], "Hi IT team, we have a new team member, Chris Park, starting this Monday. They'll need access to the POS system and the online inventory portal. Please create an account when you get a chance. Thanks!", hoursAgo(6)),
      mockMessage("msg-2b", "thread-002", "Re: New employee needs system access - Marlborough", "IT Support <itsupport@inspiredcannabis.ca>", ["manager.marlborough@inspiredcannabis.ca"], "Hi Derek, I've set up the POS account for Chris. Login details have been sent to their personal email. I'm still waiting on ops approval for the inventory portal access — should have that sorted by end of day.", hoursAgo(5)),
    ],
  },
};

// ─── Mock API helpers ─────────────────────────────────────────────────────────

export function getMockTickets(): Ticket[] {
  return [...MOCK_TICKETS];
}

export function getMockTicket(id: string): Ticket | undefined {
  return MOCK_TICKETS.find((t) => t.id === id);
}

export function getMockNotes(ticketId: string): TicketNote[] {
  return MOCK_NOTES.filter((n) => n.ticket_id === ticketId);
}

export function getMockThreadCache(ticketId: string): GmailThreadCache | undefined {
  return MOCK_THREAD_CACHE[ticketId];
}
