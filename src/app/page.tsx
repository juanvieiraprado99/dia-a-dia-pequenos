import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { APP_DISPLAY_NAME } from "@/lib/app-name";
import { cn } from "@/lib/utils";

const btnPrimary =
  "inline-flex min-h-11 w-full items-center justify-center rounded-lg border border-transparent bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 sm:w-auto";

const btnOutline =
  "inline-flex min-h-11 w-full items-center justify-center rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:border-input dark:bg-input/30 dark:hover:bg-input/50 sm:w-auto";

export default function Home() {
  return (
    <main className="relative flex min-h-0 flex-1 flex-col overflow-y-auto bg-background text-center">
      <div className="absolute top-[max(1rem,env(safe-area-inset-top))] right-4 z-10">
        <ThemeToggle />
      </div>
      <div className="flex min-h-min flex-1 flex-col items-center justify-center gap-8 px-4 py-12">
      <div className="max-w-md space-y-4">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">
          {APP_DISPLAY_NAME}
        </h1>
        <p className="text-base text-muted-foreground">
          Rotina, tarefas e recompensas em família. Entra na tua conta ou cria
          uma nova para começar.
        </p>
      </div>
      <div className="flex w-full max-w-xs flex-col gap-3 sm:flex-row sm:justify-center">
        <Link href="/login" className={cn(btnPrimary)}>
          Entrar
        </Link>
        <Link href="/signup" className={cn(btnOutline)}>
          Criar conta
        </Link>
      </div>
      </div>
    </main>
  );
}
