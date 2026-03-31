"use client";

import { usePathname } from "next/navigation";
import { PendingRequestsPanel } from "@/components/layout/pending-requests-panel";
import type { PendingRequestRow } from "@/lib/family-requests-data";
import { APP_SHORT_NAME } from "@/lib/app-name";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/ui/user-menu";

const titles: Record<string, string> = {
  "/home": "Início",
  "/familia": "Família",
  "/children": "Filhos",
  "/rewards": "Recompensas",
  "/dashboard": "Painel",
  "/tasks/new": "Nova tarefa",
  "/notifications": "Notificações",
  "/settings": "Configurações",
};

export type AppHeaderProps = {
  isAdmin: boolean;
  pendingRequests: PendingRequestRow[];
  userName: string | null;
  userEmail: string | null;
};

export function AppHeader({
  isAdmin,
  pendingRequests,
  userName,
  userEmail,
}: AppHeaderProps) {
  const pathname = usePathname();
  const title =
    titles[pathname] ??
    (pathname.startsWith("/tasks") ? "Tarefas" : APP_SHORT_NAME);

  return (
    <header className="z-30 flex shrink-0 items-center justify-between gap-3 border-b border-border bg-card/95 px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur-md md:px-6 md:gap-4">
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-lg font-semibold text-foreground">
          {title}
        </h1>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <ThemeToggle />
        <PendingRequestsPanel
          isAdmin={isAdmin}
          initialRequests={pendingRequests}
        />
        <UserMenu userName={userName} userEmail={userEmail} />
      </div>
    </header>
  );
}
