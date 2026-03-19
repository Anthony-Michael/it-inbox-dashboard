import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { getMockTickets } from "@/lib/mock/data";

const MOCK_MODE = process.env.NEXT_PUBLIC_MOCK_MODE === "true";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (MOCK_MODE) {
    return NextResponse.json({ data: getMockTickets(), error: null });
  }

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const priority = searchParams.get("priority");
  const storeLocation = searchParams.get("store_location");
  const search = searchParams.get("search");
  const unreadOnly = searchParams.get("unread_only") === "true";
  const staleOnly = searchParams.get("stale_only") === "true";

  const supabase = createClient();

  let query = supabase
    .from("tickets")
    .select("*, assignee:users(id, email, name, avatar_url)")
    .order("last_message_at", { ascending: false });

  if (status && status !== "all") query = query.eq("status", status);
  if (priority && priority !== "all") query = query.eq("priority", priority);
  if (storeLocation) query = query.ilike("store_location", `%${storeLocation}%`);
  if (unreadOnly) query = query.eq("unread", true);
  if (staleOnly) {
    const staleThreshold = new Date(Date.now() - 48 * 3_600_000).toISOString();
    query = query.lte("last_message_at", staleThreshold);
  }
  if (search) {
    query = query.or(
      `subject.ilike.%${search}%,requester_email.ilike.%${search}%,requester_name.ilike.%${search}%`
    );
  }

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ data: null, error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data, error: null });
}
