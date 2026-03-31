"use client";

import { Popover } from "@base-ui/react/popover";
import { Settings, LogOut, User } from "lucide-react";
import { signOutAction } from "@/app/actions/auth";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

export type UserMenuProps = {
  userName: string | null;
  userEmail: string | null;
};

function getInitials(name: string | null): string {
  if (!name) return "?";
  const parts = name.trim().split(" ");
  if (parts.length === 1) {
    return parts[0].charAt(0).toUpperCase();
  }
  return (
    parts[0].charAt(0).toUpperCase() +
    parts[parts.length - 1].charAt(0).toUpperCase()
  );
}

const userMenuPopover = Popover.createHandle();

export function UserMenu({ userName, userEmail }: UserMenuProps) {
  const initials = getInitials(userName);

  return (
    <>
      <Popover.Trigger
        handle={userMenuPopover}
        className={cn(
          "flex items-center gap-2 rounded-full transition-colors",
          "focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2",
          "enabled:hover:opacity-80 disabled:pointer-events-none"
        )}
        aria-label="Menu do usuário"
      >
        <Avatar size="sm">
          <AvatarFallback className="bg-primary text-primary-foreground text-xs font-medium">
            {initials}
          </AvatarFallback>
        </Avatar>
      </Popover.Trigger>

      <Popover.Root handle={userMenuPopover}>
        <Popover.Portal>
          <Popover.Positioner sideOffset={8} className="z-50">
            <Popover.Popup
              className={cn(
                "min-w-[200px] rounded-lg border border-border bg-card p-1 shadow-lg",
                "origin-[var(--transform-origin)] transition-transform",
                "data-[ending-style]:scale-95 data-[ending-style]:opacity-0",
                "data-[starting-style]:scale-95 data-[starting-style]:opacity-0"
              )}
            >
              <div className="px-3 py-2 border-b border-border">
                <p className="text-sm font-medium text-foreground truncate">
                  {userName || "Usuário"}
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {userEmail || ""}
                </p>
              </div>

              <div className="py-1">
                <a
                  href="/settings"
                  className={cn(
                    "flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm",
                    "text-foreground transition-colors",
                    "focus-visible:bg-accent focus-visible:outline-none",
                    "enabled:hover:bg-accent enabled:hover:text-accent-foreground"
                  )}
                >
                  <User className="size-4" aria-hidden />
                  <span>Perfil</span>
                </a>

                <a
                  href="/settings?tab=account"
                  className={cn(
                    "flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm",
                    "text-foreground transition-colors",
                    "focus-visible:bg-accent focus-visible:outline-none",
                    "enabled:hover:bg-accent enabled:hover:text-accent-foreground"
                  )}
                >
                  <Settings className="size-4" aria-hidden />
                  <span>Configurações</span>
                </a>
              </div>

              <div className="border-t border-border py-1">
                <form action={signOutAction}>
                  <button
                    type="submit"
                    className={cn(
                      "flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm",
                      "text-destructive transition-colors",
                      "focus-visible:bg-destructive/10 focus-visible:outline-none",
                      "enabled:hover:bg-destructive/10"
                    )}
                  >
                    <LogOut className="size-4" aria-hidden />
                    <span>Sair</span>
                  </button>
                </form>
              </div>
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
    </>
  );
}
