"use client";

import { TicketRow } from "./TicketRow";
import { Spinner } from "@/components/ui/Spinner";
import { InboxIcon } from "lucide-react";
import type { Ticket } from "@/types";

interface TicketTableProps {
  tickets: Ticket[];
  loading?: boolean;
}

export function TicketTable({ tickets, loading }: TicketTableProps) {
  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (tickets.length === 0) {
    return (
      <div className="flex min-h-[300px] flex-col items-center justify-center gap-3 text-center">
        <InboxIcon className="h-10 w-10 text-gray-300" />
        <div>
          <p className="text-sm font-medium text-gray-500">No tickets found</p>
          <p className="text-xs text-gray-400">
            Try adjusting your filters or syncing Gmail
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="divide-y divide-gray-100">
      {tickets.map((ticket) => (
        <TicketRow key={ticket.id} ticket={ticket} />
      ))}
    </div>
  );
}
