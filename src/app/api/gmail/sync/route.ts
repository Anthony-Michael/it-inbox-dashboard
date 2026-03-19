import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { syncGmailThreads } from "@/lib/gmail/sync";

const MOCK_MODE = process.env.NEXT_PUBLIC_MOCK_MODE === "true";

export async function POST() {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (MOCK_MODE) {
    // Simulate a sync in mock mode
    return NextResponse.json({
      data: {
        threads_found: 7,
        tickets_created: 0,
        tickets_updated: 2,
        log_id: "mock-log-1",
      },
      error: null,
    });
  }

  if (!session.accessToken) {
    return NextResponse.json(
      { error: "No Gmail access token. Please sign out and sign in again." },
      { status: 403 }
    );
  }

  try {
    const result = await syncGmailThreads(session.accessToken);
    return NextResponse.json({ data: result, error: null });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Sync failed";
    return NextResponse.json({ data: null, error: message }, { status: 500 });
  }
}
