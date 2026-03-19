"use client";

import { useState, useEffect, useCallback } from "react";
import type { Ticket, TicketNote, GmailThreadCache } from "@/types";

export function useTicket(id: string) {
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [thread, setThread] = useState<GmailThreadCache | null>(null);
  const [notes, setNotes] = useState<TicketNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [ticketRes, notesRes] = await Promise.all([
        fetch(`/api/tickets/${id}`),
        fetch(`/api/tickets/${id}/notes`),
      ]);

      const ticketJson = await ticketRes.json();
      const notesJson = await notesRes.json();

      if (ticketJson.error) {
        setError(ticketJson.error);
      } else {
        setTicket(ticketJson.data.ticket);
        setThread(ticketJson.data.thread);
      }

      if (!notesJson.error) {
        setNotes(notesJson.data ?? []);
      }
    } catch {
      setError("Failed to load ticket");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  async function updateTicket(patch: Partial<Ticket>) {
    const res = await fetch(`/api/tickets/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const json = await res.json();
    if (!json.error && ticket) {
      setTicket({ ...ticket, ...json.data });
    }
    return json;
  }

  function addNote(note: TicketNote) {
    setNotes((prev) => [note, ...prev]);
  }

  return {
    ticket,
    thread,
    notes,
    loading,
    error,
    updateTicket,
    addNote,
    refresh: fetchData,
  };
}
