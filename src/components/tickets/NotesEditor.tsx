"use client";

import { useState } from "react";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { timeAgo } from "@/lib/utils";
import type { TicketNote } from "@/types";

interface NotesEditorProps {
  ticketId: string;
  notes: TicketNote[];
  onNoteAdded: (note: TicketNote) => void;
}

export function NotesEditor({ ticketId, notes, onNoteAdded }: NotesEditorProps) {
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;

    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch(`/api/tickets/${ticketId}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      const json = await res.json();
      if (json.error) {
        setError(json.error);
      } else {
        setContent("");
        onNoteAdded(json.data);
      }
    } catch {
      setError("Failed to save note");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-4">
      {/* Existing notes */}
      {notes.length > 0 ? (
        <div className="space-y-3">
          {notes.map((note) => (
            <div key={note.id} className="rounded-lg bg-amber-50 px-4 py-3 ring-1 ring-amber-100">
              <div className="flex items-center justify-between text-xs text-amber-700">
                <span className="font-medium">
                  {note.author?.name ?? note.author?.email ?? "IT Team"}
                </span>
                <span>{timeAgo(note.created_at)}</span>
              </div>
              <p className="mt-1 text-sm text-gray-800">{note.content}</p>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-gray-400 italic">No internal notes yet.</p>
      )}

      {/* Add note form */}
      <form onSubmit={handleSubmit} className="space-y-2">
        <Textarea
          placeholder="Add an internal note (only visible to IT team)…"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={3}
          disabled={submitting}
        />
        {error && <p className="text-xs text-red-600">{error}</p>}
        <div className="flex justify-end">
          <Button
            type="submit"
            size="sm"
            loading={submitting}
            disabled={!content.trim()}
          >
            Add Note
          </Button>
        </div>
      </form>
    </div>
  );
}
