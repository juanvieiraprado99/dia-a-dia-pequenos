"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useSyncExternalStore } from "react";
import { ChevronsLeft, ChevronsRight } from "lucide-react";
import { appNavItems } from "@/components/layout/app-nav-items";
import { APP_SHORT_NAME } from "@/lib/app-name";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "criancar-sidebar-collapsed";

const sidebarListeners = new Set<() => void>();

function subscribeSidebar(onStore: () => void) {
  sidebarListeners.add(onStore);
  if (typeof window === "undefined") {
    return () => {
      sidebarListeners.delete(onStore);
    };
  }
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY || e.key === null) onStore();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    sidebarListeners.delete(onStore);
    window.removeEventListener("storage", onStorage);
  };
}

function emitSidebar() {
  sidebarListeners.forEach((l) => l());
}

function getCollapsedSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(STORAGE_KEY) === "1";
}

export type DesktopSidebarProps = {
  familyName: string;
};

export function DesktopSidebar({ familyName }: DesktopSidebarProps) {
  const pathname = usePathname();
  const collapsed = useSyncExternalStore(
    subscribeSidebar,
    getCollapsedSnapshot,
    () => false
  );

  const toggle = useCallback(() => {
    const next = !getCollapsedSnapshot();
    try {
      localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
    } catch {
      /* ignore */
    }
    emitSidebar();
  }, []);

  return (
    <aside
      className={cn(
        "hidden h-full shrink-0 flex-col border-r border-border bg-card transition-[width] duration-200 ease-out motion-reduce:transition-none lg:flex",
        collapsed ? "w-17" : "w-56"
      )}
      aria-label="Navegação principal"
    >
      <div
        className={cn(
          "border-b border-border pt-[max(1rem,env(safe-area-inset-top))]",
          collapsed ? "px-2 py-3" : "px-4 py-4"
        )}
      >
        {collapsed ? (
          <div
            className="flex h-9 items-center justify-center rounded-lg bg-muted/60 text-sm font-bold text-foreground"
            aria-hidden
          >
            C
          </div>
        ) : (
          <>
            <p className="truncate text-xs font-medium text-muted-foreground">
              {familyName}
            </p>
            <p className="truncate text-sm font-semibold text-foreground">
              {APP_SHORT_NAME}
            </p>
          </>
        )}
      </div>

      <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto overflow-x-hidden p-2">
        {appNavItems.map(({ href, label, Icon }) => {
          const active =
            pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              title={collapsed ? label : undefined}
              aria-label={label}
              className={cn(
                "flex items-center rounded-lg text-sm font-medium transition-colors",
                collapsed
                  ? "justify-center px-2 py-2.5"
                  : "gap-3 px-3 py-2.5",
                active
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <Icon
                className={cn("size-5 shrink-0", active && "stroke-[2.5]")}
                aria-hidden
              />
              <span className={cn("truncate", collapsed && "sr-only")}>
                {label}
              </span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border p-2">
        <button
          type="button"
          onClick={toggle}
          className={cn(
            "flex w-full items-center rounded-lg py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
            collapsed ? "justify-center px-2" : "justify-center gap-2 px-3"
          )}
          aria-expanded={!collapsed}
          aria-label={collapsed ? "Expandir menu lateral" : undefined}
        >
          {collapsed ? (
            <ChevronsRight className="size-5 shrink-0" aria-hidden />
          ) : (
            <>
              <ChevronsLeft className="size-5 shrink-0" aria-hidden />
              <span>Recolher</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
