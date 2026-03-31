"use client";

import { BottomNav } from "@/components/layout/bottom-nav";
import { DesktopSidebar } from "@/components/layout/desktop-sidebar";
import { AppHeader, type AppHeaderProps } from "@/components/layout/app-header";
import {
  WarningFab,
  type WarningChildOption,
} from "@/components/layout/warning-fab";

export type ProtectedAppShellProps = AppHeaderProps & {
  familyName: string;
  children: React.ReactNode;
  warningChildren: WarningChildOption[];
  userName: string | null;
  userEmail: string | null;
};

export function ProtectedAppShell({
  children,
  familyName,
  isAdmin,
  pendingRequests,
  warningChildren,
  userName,
  userEmail,
}: ProtectedAppShellProps) {
  return (
    <div className="flex h-full min-h-0 w-full flex-1 overflow-hidden bg-background">
      <DesktopSidebar familyName={familyName} />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <AppHeader
          isAdmin={isAdmin}
          pendingRequests={pendingRequests}
          userName={userName}
          userEmail={userEmail}
        />
        <main className="mx-auto min-h-0 w-full max-w-lg flex-1 overflow-y-auto px-4 pb-24 pt-4 lg:max-w-3xl lg:pb-6">
          {children}
        </main>
        <BottomNav />
        <WarningFab childrenOptions={warningChildren} />
      </div>
    </div>
  );
}
