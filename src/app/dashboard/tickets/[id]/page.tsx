"use client";

import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  MapPin,
  Clock,
  User,
  Users,
  MessageSquare,
  RefreshCw,
} from "lucide-react";
import { useTicket } from "@/hooks/useTicket";
import { Header } from "@/components/layout/Header";
import { TicketStatusBadge } from "@/components/tickets/TicketStatusBadge";
import { TicketPriorityBadge } from "@/components/tickets/TicketPriorityBadge";
import { ThreadHistory } from "@/components/tickets/ThreadHistory";
import { NotesEditor } from "@/components/tickets/NotesEditor";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { FullPageSpinner } from "@/components/ui/Spinner";
import {
  timeAgo,
  STATUS_LABELS,
  PRIORITY_LABELS,
  CATEGORY_LABELS,
  isStale,
} from "@/lib/utils";
import type { TicketStatus, TicketPriority, TicketCategory } from "@/types";

const STATUS_OPTIONS: { value: TicketStatus | ""; label: string }[] = [
  { value: "open", label: STATUS_LABELS.open },
  { value: "in_progress", label: STATUS_LABELS.in_progress },
  { value: "waiting", label: STATUS_LABELS.waiting },
  { value: "resolved", label: STATUS_LABELS.resolved },
  { value: "closed", label: STATUS_LABELS.closed },
];

const PRIORITY_OPTIONS: { value: TicketPriority | ""; label: string }[] = [
  { value: "low", label: PRIORITY_LABELS.low },
  { value: "normal", label: PRIORITY_LABELS.normal },
  { value: "high", label: PRIORITY_LABELS.high },
  { value: "urgent", label: PRIORITY_LABELS.urgent },
];

const CATEGORY_OPTIONS = [
  { value: "", label: "Uncategorized" },
  ...Object.entries(CATEGORY_LABELS).map(([v, l]) => ({ value: v, label: l })),
];

export default function TicketDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { ticket, thread, notes, loading, error, updateTicket, addNote } =
    useTicket(id);

  if (loading) return <FullPageSpinner />;

  if (error || !ticket) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center">
          <p className="text-sm text-red-600">{error ?? "Ticket not found"}</p>
          <Button
            variant="ghost"
            size="sm"
            className="mt-2"
            onClick={() => router.push("/dashboard")}
          >
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  const stale = isStale(ticket.last_message_at);

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <Header title="Ticket Detail" />

      <div className="flex-1 overflow-y-auto px-6 py-5">
        {/* Back link */}
        <button
          onClick={() => router.back()}
          className="mb-4 flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to tickets
        </button>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* ── Left / Main column ─────────────────────────────────── */}
          <div className="space-y-5 lg:col-span-2">
            {/* Subject & meta */}
            <Card>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <h2 className="text-base font-semibold text-gray-900 leading-snug">
                    {ticket.subject}
                  </h2>
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
                    <span className="flex items-center gap-1">
                      <User className="h-3.5 w-3.5" />
                      {ticket.requester_name
                        ? `${ticket.requester_name} (${ticket.requester_email})`
                        : ticket.requester_email}
                    </span>

                    {ticket.store_location && (
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" />
                        {ticket.store_location}
                      </span>
                    )}

                    <span className="flex items-center gap-1">
                      <MessageSquare className="h-3.5 w-3.5" />
                      {ticket.message_count}{" "}
                      {ticket.message_count === 1 ? "message" : "messages"}
                    </span>

                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {timeAgo(ticket.last_message_at)}
                      {stale && (
                        <span className="ml-1 font-medium text-amber-600">
                          · Stale
                        </span>
                      )}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-1.5">
                  <TicketStatusBadge status={ticket.status} />
                  <TicketPriorityBadge priority={ticket.priority} />
                </div>
              </div>

              {/* Participants */}
              {ticket.participants.length > 0 && (
                <div className="mt-3 border-t border-gray-100 pt-3">
                  <div className="flex items-center gap-1.5 text-xs text-gray-500">
                    <Users className="h-3.5 w-3.5" />
                    <span className="font-medium">Participants:</span>
                    {ticket.participants.join(", ")}
                  </div>
                </div>
              )}
            </Card>

            {/* Email thread history */}
            <Card padding="none">
              <div className="border-b border-gray-100 px-5 py-3">
                <h3 className="text-sm font-semibold text-gray-700">
                  Email Thread
                </h3>
              </div>
              <div className="p-4">
                <ThreadHistory
                  messages={thread?.messages ?? []}
                />
              </div>
            </Card>

            {/* Internal notes */}
            <Card>
              <CardHeader>
                <CardTitle>Internal Notes</CardTitle>
                <span className="text-xs text-gray-400">
                  Only visible to IT team
                </span>
              </CardHeader>
              <NotesEditor
                ticketId={ticket.id}
                notes={notes}
                onNoteAdded={addNote}
              />
            </Card>
          </div>

          {/* ── Right / Sidebar column ──────────────────────────────── */}
          <div className="space-y-4">
            {/* Status & Priority controls */}
            <Card>
              <CardHeader>
                <CardTitle>Ticket Details</CardTitle>
              </CardHeader>

              <div className="space-y-4">
                <Select
                  label="Status"
                  options={STATUS_OPTIONS.map((o) => ({
                    value: o.value,
                    label: o.label,
                  }))}
                  value={ticket.status}
                  onChange={(e) =>
                    updateTicket({ status: e.target.value as TicketStatus })
                  }
                />

                <Select
                  label="Priority"
                  options={PRIORITY_OPTIONS.map((o) => ({
                    value: o.value,
                    label: o.label,
                  }))}
                  value={ticket.priority}
                  onChange={(e) =>
                    updateTicket({ priority: e.target.value as TicketPriority })
                  }
                />

                <Select
                  label="Category"
                  options={CATEGORY_OPTIONS}
                  value={ticket.category ?? ""}
                  onChange={(e) =>
                    updateTicket({
                      category: (e.target.value as TicketCategory) || null,
                    })
                  }
                />
              </div>
            </Card>

            {/* Mark as read */}
            {ticket.unread && (
              <Button
                variant="secondary"
                size="sm"
                className="w-full"
                onClick={() => updateTicket({ unread: false })}
              >
                Mark as read
              </Button>
            )}

            {/* Sync info */}
            <Card padding="sm">
              <p className="text-xs font-medium text-gray-500">Gmail thread</p>
              <p className="mt-1 break-all font-mono text-xs text-gray-400">
                {ticket.gmail_thread_id}
              </p>
              {ticket.last_synced_at && (
                <p className="mt-2 text-xs text-gray-400">
                  <RefreshCw className="mr-1 inline h-3 w-3" />
                  Synced {timeAgo(ticket.last_synced_at)}
                </p>
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
