"use client";

import Image from "next/image";
import { useSession } from "next-auth/react";
import { SyncButton } from "@/components/tickets/SyncButton";

interface HeaderProps {
  title: string;
  onSync?: () => void;
  showSync?: boolean;
}

export function Header({ title, onSync, showSync = false }: HeaderProps) {
  const { data: session } = useSession();

  return (
    <header className="flex h-16 items-center justify-between border-b border-gray-200 bg-white px-6">
      <h1 className="text-lg font-semibold text-gray-900">{title}</h1>

      <div className="flex items-center gap-4">
        {showSync && <SyncButton onSync={onSync} />}

        {session?.user && (
          <div className="flex items-center gap-2">
            {session.user.image ? (
              <Image
                src={session.user.image}
                alt={session.user.name ?? "User"}
                width={32}
                height={32}
                className="rounded-full"
              />
            ) : (
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">
                {(session.user.name ?? session.user.email ?? "U")
                  .charAt(0)
                  .toUpperCase()}
              </div>
            )}
            <span className="hidden text-sm text-gray-700 sm:block">
              {session.user.name ?? session.user.email}
            </span>
          </div>
        )}
      </div>
    </header>
  );
}
