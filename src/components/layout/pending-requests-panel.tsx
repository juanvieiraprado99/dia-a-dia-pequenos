"use client";

import Link from "next/link";
import { Bell } from "lucide-react";
import type { PendingRequestRow } from "@/lib/family-requests-data";

export type { PendingRequestRow } from "@/lib/family-requests-data";

export type PendingRequestsPanelProps = {
  isAdmin: boolean;
  initialRequests: PendingRequestRow[];
};

export function PendingRequestsPanel({
  isAdmin,
  initialRequests,
}: PendingRequestsPanelProps) {
  const count = initialRequests.length;

  if (!isAdmin) return null;

  return (
    <Link
      href="/notifications"
      className="relative flex h-11 min-w-11 items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:bg-muted"
      aria-label={
        count > 0
          ? `Notificações, ${count} pedido(s) pendente(s)`
          : "Notificações"
      }
    >
      <Bell className="size-5" aria-hidden />
      {count > 0 && (
        <span
          className="absolute top-1.5 right-1.5 size-2.5 shrink-0 rounded-full bg-amber-400 ring-2 ring-card"
          aria-hidden
        />
      )}
    </Link>
  );
}
