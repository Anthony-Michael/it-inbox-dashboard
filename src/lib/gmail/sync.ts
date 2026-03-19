import { createClient } from "@/lib/supabase/server";
import { fetchITThreadIds, fetchThread } from "@/lib/gmail/client";
import {
  parseEmailName,
  parseEmailAddress,
  guessStoreLocation,
  IT_EMAIL,
} from "@/lib/utils";
import type { SyncResponse, GmailMessage } from "@/types";

/**
 * Main sync entry point. Fetches threads from Gmail and upserts tickets +
 * cached thread data into Supabase. Safe to call repeatedly — uses
 * gmail_thread_id as the deduplication key.
 */
export async function syncGmailThreads(
  accessToken: string
): Promise<SyncResponse> {
  const supabase = createClient();

  // Create a sync log entry
  const { data: logRow } = await supabase
    .from("sync_logs")
    .insert({ status: "running" })
    .select("id")
    .single();
  const logId: string = logRow?.id ?? "";

  let threadsFound = 0;
  let ticketsCreated = 0;
  let ticketsUpdated = 0;

  try {
    const threadIds = await fetchITThreadIds(accessToken);
    threadsFound = threadIds.length;

    for (const threadId of threadIds) {
      const messages = await fetchThread(accessToken, threadId);
      if (!messages.length) continue;

      const { created, updated } = await upsertTicketFromThread(
        threadId,
        messages
      );
      if (created) ticketsCreated++;
      if (updated) ticketsUpdated++;
    }

    await supabase
      .from("sync_logs")
      .update({
        status: "success",
        completed_at: new Date().toISOString(),
        threads_found: threadsFound,
        tickets_created: ticketsCreated,
        tickets_updated: ticketsUpdated,
      })
      .eq("id", logId);
  } catch (err) {
    await supabase
      .from("sync_logs")
      .update({
        status: "error",
        completed_at: new Date().toISOString(),
        error_message: err instanceof Error ? err.message : String(err),
      })
      .eq("id", logId);
    throw err;
  }

  return {
    threads_found: threadsFound,
    tickets_created: ticketsCreated,
    tickets_updated: ticketsUpdated,
    log_id: logId,
  };
}

// ─── Internal ─────────────────────────────────────────────────────────────────

async function upsertTicketFromThread(
  threadId: string,
  messages: GmailMessage[]
): Promise<{ created: boolean; updated: boolean }> {
  const supabase = createClient();

  // Sort oldest → newest
  const sorted = [...messages].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );
  const first = sorted[0];
  const latest = sorted[sorted.length - 1];

  // Determine requester: the first person who emailed the IT inbox
  const requesterRaw =
    parseEmailAddress(first.from) === IT_EMAIL
      ? first.to[0] ?? first.from
      : first.from;

  const requesterEmail = parseEmailAddress(requesterRaw);
  const requesterName = parseEmailName(requesterRaw);

  // Collect all unique participants
  const allEmails = new Set<string>();
  for (const msg of sorted) {
    allEmails.add(parseEmailAddress(msg.from));
    msg.to.forEach((t) => allEmails.add(t));
    msg.cc.forEach((c) => allEmails.add(c));
  }
  const participants = Array.from(allEmails).filter(Boolean);

  const hasUnread = messages.some((m) => m.labels.includes("UNREAD"));
  const storeLocation = guessStoreLocation(first.subject, participants);

  // Check if ticket already exists
  const { data: existing } = await supabase
    .from("tickets")
    .select("id, message_count")
    .eq("gmail_thread_id", threadId)
    .single();

  let ticketId: string;
  let created = false;
  let updated = false;

  if (existing) {
    // Update only fields that can change from new messages
    await supabase
      .from("tickets")
      .update({
        snippet: latest.snippet,
        unread: hasUnread,
        message_count: messages.length,
        last_message_at: latest.date,
        last_synced_at: new Date().toISOString(),
        participants,
        ...(storeLocation ? { store_location: storeLocation } : {}),
      })
      .eq("id", existing.id);

    ticketId = existing.id;
    updated = existing.message_count !== messages.length;
  } else {
    const { data: newTicket } = await supabase
      .from("tickets")
      .insert({
        gmail_thread_id: threadId,
        subject: first.subject || "(No Subject)",
        requester_email: requesterEmail,
        requester_name: requesterName || null,
        participants,
        status: "open",
        priority: "normal",
        snippet: latest.snippet,
        unread: hasUnread,
        message_count: messages.length,
        last_message_at: latest.date,
        last_synced_at: new Date().toISOString(),
        store_location: storeLocation,
      })
      .select("id")
      .single();

    ticketId = newTicket?.id ?? "";
    created = true;
  }

  // Upsert the thread cache
  await supabase.from("gmail_threads_cache").upsert(
    {
      gmail_thread_id: threadId,
      ticket_id: ticketId,
      messages: messages as unknown as Record<string, unknown>[],
      raw_subject: first.subject,
      synced_at: new Date().toISOString(),
    },
    { onConflict: "gmail_thread_id" }
  );

  return { created, updated };
}
