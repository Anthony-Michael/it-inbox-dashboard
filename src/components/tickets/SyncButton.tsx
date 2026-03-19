"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface SyncButtonProps {
  onSync?: (result: { tickets_created: number; tickets_updated: number }) => void;
}

export function SyncButton({ onSync }: SyncButtonProps) {
  const [syncing, setSyncing] = useState(false);
  const [lastResult, setLastResult] = useState<string | null>(null);

  async function handleSync() {
    setSyncing(true);
    setLastResult(null);
    try {
      const res = await fetch("/api/gmail/sync", { method: "POST" });
      const json = await res.json();
      if (json.error) {
        setLastResult(`Error: ${json.error}`);
      } else {
        const { tickets_created, tickets_updated } = json.data;
        setLastResult(`+${tickets_created} new, ${tickets_updated} updated`);
        onSync?.({ tickets_created, tickets_updated });
      }
    } catch {
      setLastResult("Sync failed");
    } finally {
      setSyncing(false);
    }
  }

  return (
    <div className="flex items-center gap-3">
      {lastResult && (
        <span className="text-xs text-gray-500">{lastResult}</span>
      )}
      <Button
        variant="secondary"
        size="sm"
        onClick={handleSync}
        disabled={syncing}
      >
        <RefreshCw className={cn("h-4 w-4", syncing && "animate-spin")} />
        {syncing ? "Syncing…" : "Sync Gmail"}
      </Button>
    </div>
  );
}
