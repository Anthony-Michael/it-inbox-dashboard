"use client";

import { useMemo } from "react";
import { Header } from "@/components/layout/Header";
import { TicketFiltersBar } from "@/components/tickets/TicketFilters";
import { TicketTable } from "@/components/tickets/TicketTable";
import { useTickets } from "@/hooks/useTickets";
import { isStale } from "@/lib/utils";
import type { Ticket } from "@/types";

export default function DashboardPage() {
  const { tickets, loading, error, filters, setFilters, refresh } = useTickets();

  // Counts for the stat bar
  const stats = useMemo(() => {
    const open = tickets.filter((t) => t.status === "open").length;
    const unread = tickets.filter((t) => t.unread).length;
    const stale = tickets.filter(
      (t) => t.status !== "closed" && t.status !== "resolved" && isStale(t.last_message_at)
    ).length;
    const urgent = tickets.filter((t) => t.priority === "urgent").length;
    return { total: tickets.length, open, unread, stale, urgent };
  }, [tickets]);

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <Header
        title="Tickets"
        showSync
        onSync={refresh}
      />

      <div className="flex-1 overflow-y-auto px-6 py-5">
        {/* Stat Bar */}
        <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatCard label="Open" value={stats.open} color="blue" />
          <StatCard label="Unread" value={stats.unread} color="brand" />
          <StatCard label="Stale (48h+)" value={stats.stale} color="amber" />
          <StatCard label="Urgent" value={stats.urgent} color="red" />
        </div>

        {/* Filters */}
        <div className="mb-4">
          <TicketFiltersBar filters={filters} onChange={setFilters} />
        </div>

        {/* Ticket list */}
        <div className="overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-gray-200">
          {/* Table header */}
          <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
            <p className="text-sm font-medium text-gray-700">
              {loading ? "Loading…" : `${tickets.length} ticket${tickets.length !== 1 ? "s" : ""}`}
            </p>
          </div>

          {error ? (
            <div className="px-4 py-8 text-center text-sm text-red-600">
              {error}
            </div>
          ) : (
            <TicketTable tickets={tickets} loading={loading} />
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: "blue" | "brand" | "amber" | "red";
}) {
  const colorMap = {
    blue: "bg-blue-50 text-blue-900 ring-blue-100",
    brand: "bg-brand-50 text-brand-900 ring-brand-100",
    amber: "bg-amber-50 text-amber-900 ring-amber-100",
    red: "bg-red-50 text-red-900 ring-red-100",
  };
  const numColor = {
    blue: "text-blue-600",
    brand: "text-brand-600",
    amber: "text-amber-600",
    red: "text-red-600",
  };

  return (
    <div
      className={`rounded-xl p-4 ring-1 ${colorMap[color]}`}
    >
      <p className={`text-2xl font-bold ${numColor[color]}`}>{value}</p>
      <p className="mt-0.5 text-xs font-medium opacity-75">{label}</p>
    </div>
  );
}
