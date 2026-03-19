"use client";

import Link from "next/link";
import { Clock, MessageSquare, MapPin, AlertTriangle } from "lucide-react";
import { TicketStatusBadge } from "./TicketStatusBadge";
import { TicketPriorityBadge } from "./TicketPriorityBadge";
import { cn, timeAgo, isStale, truncate, parseEmailName } from "@/lib/utils";
import type { Ticket } from "@/types";

interface TicketRowProps {
  ticket: Ticket;
}

export function TicketRow({ ticket }: TicketRowProps) {
  const stale = isStale(ticket.last_message_at);

  return (
    <Link
      href={`/dashboard/tickets/${ticket.id}`}
      className={cn(
        "group flex items-start gap-4 border-b border-gray-100 px-4 py-4 transition-colors hover:bg-gray-50 last:border-b-0",
        ticket.unread && "bg-blue-50/40 hover:bg-blue-50/60"
      )}
    >
      {/* Unread dot */}
      <div className="flex w-2 flex-shrink-0 items-center justify-center pt-1.5">
        {ticket.unread && (
          <span className="h-2 w-2 rounded-full bg-brand-500" title="Unread" />
        )}
      </div>

      {/* Main content */}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-start gap-2">
          <span
            className={cn(
              "truncate text-sm font-medium text-gray-900",
              ticket.unread && "font-semibold"
            )}
          >
            {ticket.subject}
          </span>

          {stale && (
            <span
              className="inline-flex items-center gap-0.5 rounded-full bg-amber-50 px-1.5 py-0.5 text-xs font-medium text-amber-700 ring-1 ring-amber-200"
              title="No activity in 48+ hours"
            >
              <AlertTriangle className="h-3 w-3" />
              Stale
            </span>
          )}
        </div>

        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500">
          <span className="font-medium text-gray-700">
            {ticket.requester_name
              ? parseEmailName(ticket.requester_name)
              : ticket.requester_email}
          </span>

          {ticket.store_location && (
            <span className="flex items-center gap-0.5">
              <MapPin className="h-3 w-3" />
              {ticket.store_location}
            </span>
          )}

          <span className="flex items-center gap-0.5">
            <MessageSquare className="h-3 w-3" />
            {ticket.message_count}
          </span>

          <span className="flex items-center gap-0.5">
            <Clock className="h-3 w-3" />
            {timeAgo(ticket.last_message_at)}
          </span>
        </div>

        {ticket.snippet && (
          <p className="mt-1 text-xs text-gray-400">
            {truncate(ticket.snippet, 120)}
          </p>
        )}
      </div>

      {/* Badges */}
      <div className="flex flex-shrink-0 flex-col items-end gap-1.5">
        <TicketStatusBadge status={ticket.status} />
        <TicketPriorityBadge priority={ticket.priority} />
      </div>
    </Link>
  );
}
