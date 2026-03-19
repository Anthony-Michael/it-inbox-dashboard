"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, Mail } from "lucide-react";
import { cn, parseEmailName, parseEmailAddress, timeAgo } from "@/lib/utils";
import type { GmailMessage } from "@/types";

interface ThreadHistoryProps {
  messages: GmailMessage[];
}

export function ThreadHistory({ messages }: ThreadHistoryProps) {
  // Show the last message expanded by default, rest collapsed
  const [expanded, setExpanded] = useState<Set<string>>(
    new Set(messages.length > 0 ? [messages[messages.length - 1].id] : [])
  );

  function toggle(id: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  if (!messages.length) {
    return (
      <div className="flex items-center gap-2 text-sm text-gray-400">
        <Mail className="h-4 w-4" />
        No email history available — sync Gmail to load thread.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {messages.map((msg, idx) => {
        const isOpen = expanded.has(msg.id);
        const fromName = parseEmailName(msg.from);
        const fromEmail = parseEmailAddress(msg.from);

        return (
          <div
            key={msg.id}
            className={cn(
              "rounded-lg border bg-white transition-shadow",
              isOpen ? "border-gray-200 shadow-sm" : "border-gray-100"
            )}
          >
            {/* Header row */}
            <button
              onClick={() => toggle(msg.id)}
              className="flex w-full items-center gap-3 px-4 py-3 text-left"
            >
              {/* Avatar initials */}
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-700">
                {fromName.charAt(0).toUpperCase()}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-2">
                  <span className="truncate text-sm font-medium text-gray-900">
                    {fromName}
                  </span>
                  <span className="truncate text-xs text-gray-400">
                    &lt;{fromEmail}&gt;
                  </span>
                </div>
                {!isOpen && (
                  <p className="truncate text-xs text-gray-400">{msg.snippet}</p>
                )}
              </div>

              <div className="flex flex-shrink-0 items-center gap-2">
                <span className="text-xs text-gray-400">
                  {timeAgo(msg.date)}
                </span>
                {isOpen ? (
                  <ChevronUp className="h-4 w-4 text-gray-400" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-gray-400" />
                )}
              </div>
            </button>

            {/* Expanded body */}
            {isOpen && (
              <div className="border-t border-gray-100 px-4 pb-4 pt-3">
                {/* To / CC */}
                <div className="mb-3 space-y-1 text-xs text-gray-500">
                  <div>
                    <span className="font-medium text-gray-700">To: </span>
                    {msg.to.join(", ")}
                  </div>
                  {msg.cc.length > 0 && (
                    <div>
                      <span className="font-medium text-gray-700">CC: </span>
                      {msg.cc.join(", ")}
                    </div>
                  )}
                </div>

                {/* Body */}
                {msg.body_html ? (
                  <div
                    className="prose prose-sm max-w-none text-gray-700"
                    dangerouslySetInnerHTML={{ __html: msg.body_html }}
                  />
                ) : msg.body_text ? (
                  <pre className="whitespace-pre-wrap font-sans text-sm text-gray-700">
                    {msg.body_text}
                  </pre>
                ) : (
                  <p className="text-sm text-gray-400 italic">{msg.snippet}</p>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
