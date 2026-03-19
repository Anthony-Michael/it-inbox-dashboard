"use client";

import { useState, useEffect, useCallback } from "react";
import type { Ticket, TicketFilters } from "@/types";

const DEFAULT_FILTERS: TicketFilters = {
  status: "all",
  priority: "all",
  category: "all",
  assignee_id: "all",
  store_location: "",
  search: "",
  unread_only: false,
  stale_only: false,
};

export function useTickets() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<TicketFilters>(DEFAULT_FILTERS);

  const fetchTickets = useCallback(async () => {
    setLoading(true);
    setError(null);

    const params = new URLSearchParams();
    if (filters.status !== "all") params.set("status", filters.status);
    if (filters.priority !== "all") params.set("priority", filters.priority);
    if (filters.category !== "all") params.set("category", filters.category);
    if (filters.store_location) params.set("store_location", filters.store_location);
    if (filters.search) params.set("search", filters.search);
    if (filters.unread_only) params.set("unread_only", "true");
    if (filters.stale_only) params.set("stale_only", "true");

    try {
      const res = await fetch(`/api/tickets?${params.toString()}`);
      const json = await res.json();
      if (json.error) {
        setError(json.error);
      } else {
        setTickets(json.data ?? []);
      }
    } catch {
      setError("Failed to load tickets");
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  return {
    tickets,
    loading,
    error,
    filters,
    setFilters,
    refresh: fetchTickets,
  };
}
