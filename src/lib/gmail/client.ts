import { google } from "googleapis";
import type { GmailMessage } from "@/types";
import { IT_EMAIL, parseEmailAddress } from "@/lib/utils";

/** Build an authenticated Gmail client using the user's OAuth access token */
export function getGmailClient(accessToken: string) {
  const auth = new google.auth.OAuth2();
  auth.setCredentials({ access_token: accessToken });
  return google.gmail({ version: "v1", auth });
}

/** Fetch all thread IDs that involve the IT support inbox */
export async function fetchITThreadIds(
  accessToken: string,
  maxResults = 100
): Promise<string[]> {
  const gmail = getGmailClient(accessToken);

  // Search for threads where IT email appears in to:, cc:, or from:
  const query = `(to:${IT_EMAIL} OR cc:${IT_EMAIL} OR from:${IT_EMAIL})`;

  const res = await gmail.users.threads.list({
    userId: "me",
    q: query,
    maxResults,
  });

  return (res.data.threads ?? []).map((t) => t.id!).filter(Boolean);
}

/** Fetch the full thread (all messages) for a given thread ID */
export async function fetchThread(
  accessToken: string,
  threadId: string
): Promise<GmailMessage[]> {
  const gmail = getGmailClient(accessToken);

  const res = await gmail.users.threads.get({
    userId: "me",
    id: threadId,
    format: "full",
  });

  const messages = res.data.messages ?? [];
  return messages.map((msg) => parseGmailMessage(msg));
}

// ─── Internal helpers ─────────────────────────────────────────────────────────

function getHeader(
  headers: { name?: string | null; value?: string | null }[],
  name: string
): string {
  return (
    headers.find((h) => h.name?.toLowerCase() === name.toLowerCase())?.value ??
    ""
  );
}

function decodeBase64(data: string): string {
  try {
    return Buffer.from(data.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf-8");
  } catch {
    return "";
  }
}

function extractBody(
  payload: NonNullable<(typeof google.gmail_v1.Schema$Message)["payload"]>
): { text: string | null; html: string | null } {
  let text: string | null = null;
  let html: string | null = null;

  function walk(
    part: NonNullable<typeof payload>
  ): void {
    if (!part) return;
    const mime = part.mimeType ?? "";
    const data = part.body?.data;

    if (mime === "text/plain" && data && !text) {
      text = decodeBase64(data);
    } else if (mime === "text/html" && data && !html) {
      html = decodeBase64(data);
    }

    (part.parts ?? []).forEach(walk);
  }

  walk(payload);
  return { text, html };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function parseGmailMessage(msg: any): GmailMessage {
  const headers: { name?: string | null; value?: string | null }[] =
    msg.payload?.headers ?? [];

  const fromRaw = getHeader(headers, "From");
  const toRaw = getHeader(headers, "To");
  const ccRaw = getHeader(headers, "Cc");
  const subject = getHeader(headers, "Subject");
  const dateRaw = getHeader(headers, "Date");

  const toAddresses = toRaw
    ? toRaw.split(",").map((s) => parseEmailAddress(s.trim()))
    : [];
  const ccAddresses = ccRaw
    ? ccRaw.split(",").map((s) => parseEmailAddress(s.trim()))
    : [];

  const { text, html } = extractBody(msg.payload ?? {});

  return {
    id: msg.id ?? "",
    thread_id: msg.threadId ?? "",
    from: fromRaw,
    to: toAddresses,
    cc: ccAddresses,
    subject,
    snippet: msg.snippet ?? "",
    body_text: text,
    body_html: html,
    date: dateRaw ? new Date(dateRaw).toISOString() : new Date().toISOString(),
    labels: msg.labelIds ?? [],
  };
}
