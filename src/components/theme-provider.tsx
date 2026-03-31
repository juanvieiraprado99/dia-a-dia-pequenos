"use client";

import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";

const STORAGE_KEY = "theme";

type Theme = "light" | "dark" | "system";

type ThemeContextValue = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  resolvedTheme: "light" | "dark";
  themes: readonly Theme[];
};

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function getSystemTheme(): "light" | "dark" {
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function getStoredTheme(): Theme {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === "light" || raw === "dark" || raw === "system") return raw;
  } catch {
    /* ignore */
  }
  return "system";
}

/** Snapshot encodes resolved system preference so `prefers-color-scheme` updates re-render. */
function getSnapshot(): string {
  const t = getStoredTheme();
  if (t === "system") return `system|${getSystemTheme()}`;
  return `${t}|${t}`;
}

function getServerSnapshot(): string {
  return "system|light";
}

function subscribe(onStoreChange: () => void) {
  listeners.add(onStoreChange);
  if (typeof window === "undefined") {
    return () => {
      listeners.delete(onStoreChange);
    };
  }
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY || e.key === null) onStoreChange();
  };
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  const onMq = () => onStoreChange();
  window.addEventListener("storage", onStorage);
  mq.addEventListener("change", onMq);
  return () => {
    listeners.delete(onStoreChange);
    window.removeEventListener("storage", onStorage);
    mq.removeEventListener("change", onMq);
  };
}

function parseSnap(snap: string): { theme: Theme; resolved: "light" | "dark" } {
  const pipe = snap.indexOf("|");
  if (pipe === -1) return { theme: "system", resolved: "light" };
  const theme = snap.slice(0, pipe) as Theme;
  const resolved = snap.slice(pipe + 1) as "light" | "dark";
  if (resolved !== "light" && resolved !== "dark") {
    return { theme: "system", resolved: "light" };
  }
  return { theme, resolved };
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const snap = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const { theme, resolved } = useMemo(() => parseSnap(snap), [snap]);

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", resolved === "dark");
    root.style.colorScheme = resolved;
  }, [resolved]);

  const setTheme = useCallback((next: Theme) => {
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* ignore */
    }
    emit();
  }, []);

  const value = useMemo(
    () => ({
      theme,
      setTheme,
      resolvedTheme: resolved,
      themes: ["light", "dark", "system"] as const,
    }),
    [theme, resolved, setTheme]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return ctx;
}
