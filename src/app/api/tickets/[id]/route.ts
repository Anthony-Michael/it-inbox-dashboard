import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { getMockTicket, getMockThreadCache } from "@/lib/mock/data";

const MOCK_MODE = process.env.NEXT_PUBLIC_MOCK_MODE === "true";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (MOCK_MODE) {
    const ticket = getMockTicket(params.id);
    if (!ticket) {
      return NextResponse.json({ data: null, error: "Not found" }, { status: 404 });
    }
    const cache = getMockThreadCache(params.id);
    return NextResponse.json({ data: { ticket, thread: cache ?? null }, error: null });
  }

  const supabase = createClient();

  const [ticketRes, cacheRes] = await Promise.all([
    supabase
      .from("tickets")
      .select("*, assignee:users(id, email, name, avatar_url)")
      .eq("id", params.id)
      .single(),
    supabase
      .from("gmail_threads_cache")
      .select("*")
      .eq("ticket_id", params.id)
      .single(),
  ]);

  if (ticketRes.error || !ticketRes.data) {
    return NextResponse.json(
      { data: null, error: ticketRes.error?.message ?? "Not found" },
      { status: 404 }
    );
  }

  return NextResponse.json({
    data: { ticket: ticketRes.data, thread: cacheRes.data ?? null },
    error: null,
  });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();

  // Whitelist of fields that can be updated via this endpoint
  const allowedFields = [
    "status",
    "priority",
    "category",
    "assignee_id",
    "store_location",
    "unread",
  ] as const;

  const updates: Record<string, unknown> = {};
  for (const field of allowedFields) {
    if (field in body) {
      updates[field] = body[field];
    }
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: "No valid fields to update" }, { status: 400 });
  }

  if (MOCK_MODE) {
    return NextResponse.json({ data: { id: params.id, ...updates }, error: null });
  }

  const supabase = createClient();
  const { data, error } = await supabase
    .from("tickets")
    .update(updates)
    .eq("id", params.id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ data: null, error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data, error: null });
}
