"use client";

import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { Search, X } from "lucide-react";
import type { TicketFilters } from "@/types";

const STATUS_OPTIONS = [
  { value: "all", label: "All Statuses" },
  { value: "open", label: "Open" },
  { value: "in_progress", label: "In Progress" },
  { value: "waiting", label: "Waiting" },
  { value: "resolved", label: "Resolved" },
  { value: "closed", label: "Closed" },
];

const PRIORITY_OPTIONS = [
  { value: "all", label: "All Priorities" },
  { value: "urgent", label: "Urgent" },
  { value: "high", label: "High" },
  { value: "normal", label: "Normal" },
  { value: "low", label: "Low" },
];

const CATEGORY_OPTIONS = [
  { value: "all", label: "All Categories" },
  { value: "pos", label: "POS System" },
  { value: "hardware", label: "Hardware" },
  { value: "software", label: "Software" },
  { value: "network", label: "Network" },
  { value: "access", label: "Access / Login" },
  { value: "printer", label: "Printer" },
  { value: "phone", label: "Phone" },
  { value: "other", label: "Other" },
];

interface TicketFiltersProps {
  filters: TicketFilters;
  onChange: (filters: TicketFilters) => void;
}

export function TicketFiltersBar({ filters, onChange }: TicketFiltersProps) {
  function update(patch: Partial<TicketFilters>) {
    onChange({ ...filters, ...patch });
  }

  function clearAll() {
    onChange({
      status: "all",
      priority: "all",
      category: "all",
      assignee_id: "all",
      store_location: "",
      search: "",
      unread_only: false,
      stale_only: false,
    });
  }

  const hasActiveFilters =
    filters.status !== "all" ||
    filters.priority !== "all" ||
    filters.category !== "all" ||
    filters.store_location !== "" ||
    filters.search !== "" ||
    filters.unread_only ||
    filters.stale_only;

  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="min-w-[200px] flex-1">
        <Input
          placeholder="Search subject, requester…"
          value={filters.search}
          onChange={(e) => update({ search: e.target.value })}
          leftIcon={<Search className="h-4 w-4" />}
        />
      </div>

      <Select
        options={STATUS_OPTIONS}
        value={filters.status}
        onChange={(e) =>
          update({ status: e.target.value as TicketFilters["status"] })
        }
        className="w-40"
      />

      <Select
        options={PRIORITY_OPTIONS}
        value={filters.priority}
        onChange={(e) =>
          update({ priority: e.target.value as TicketFilters["priority"] })
        }
        className="w-36"
      />

      <Select
        options={CATEGORY_OPTIONS}
        value={filters.category}
        onChange={(e) =>
          update({ category: e.target.value as TicketFilters["category"] })
        }
        className="w-44"
      />

      <Input
        placeholder="Filter by store…"
        value={filters.store_location}
        onChange={(e) => update({ store_location: e.target.value })}
        className="w-40"
      />

      <div className="flex items-center gap-3">
        <label className="flex cursor-pointer items-center gap-1.5 text-sm text-gray-600">
          <input
            type="checkbox"
            checked={filters.unread_only}
            onChange={(e) => update({ unread_only: e.target.checked })}
            className="rounded border-gray-300 text-brand-600 focus:ring-brand-500"
          />
          Unread
        </label>

        <label className="flex cursor-pointer items-center gap-1.5 text-sm text-gray-600">
          <input
            type="checkbox"
            checked={filters.stale_only}
            onChange={(e) => update({ stale_only: e.target.checked })}
            className="rounded border-gray-300 text-brand-600 focus:ring-brand-500"
          />
          Stale (48h+)
        </label>
      </div>

      {hasActiveFilters && (
        <Button variant="ghost" size="sm" onClick={clearAll}>
          <X className="h-4 w-4" />
          Clear
        </Button>
      )}
    </div>
  );
}
