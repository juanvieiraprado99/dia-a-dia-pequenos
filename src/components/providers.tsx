"use client";

import type { ReactNode } from "react";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        {children}
        <Toaster />
      </div>
    </ThemeProvider>
  );
}
