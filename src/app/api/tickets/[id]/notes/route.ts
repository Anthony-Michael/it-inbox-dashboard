import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { getMockNotes } from "@/lib/mock/data";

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
    return NextResponse.json({ data: getMockNotes(params.id), error: null });
  }

  const supabase = createClient();
  const { data, error } = await supabase
    .from("ticket_notes")
    .select("*, author:users(id, email, name, avatar_url)")
    .eq("ticket_id", params.id)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ data: null, error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data, error: null });
}

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { content } = await req.json();
  if (!content?.trim()) {
    return NextResponse.json({ error: "Note content is required" }, { status: 400 });
  }

  if (MOCK_MODE) {
    const note = {
      id: `note-${Date.now()}`,
      ticket_id: params.id,
      author_id: "user-1",
      content: content.trim(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    return NextResponse.json({ data: note, error: null });
  }

  const supabase = createClient();

  // Look up local user record by email
  const { data: user } = await supabase
    .from("users")
    .select("id")
    .eq("email", session.user.email!)
    .single();

  const { data, error } = await supabase
    .from("ticket_notes")
    .insert({
      ticket_id: params.id,
      author_id: user?.id ?? null,
      content: content.trim(),
    })
    .select("*, author:users(id, email, name, avatar_url)")
    .single();

  if (error) {
    return NextResponse.json({ data: null, error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data, error: null });
}
