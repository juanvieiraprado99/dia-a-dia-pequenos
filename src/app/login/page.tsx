"use client";

import { useActionState } from "react";
import { loginAction } from "@/app/actions/auth";
import { APP_DISPLAY_NAME } from "@/lib/app-name";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { useFormStatus } from "react-dom";
import { ThemeToggle } from "@/components/theme-toggle";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button className="w-full" disabled={pending} type="submit">
      {pending ? "Entrando..." : "Entrar na Família"}
    </Button>
  );
}

export default function LoginPage() {
  const [state, formAction] = useActionState(loginAction, undefined);

  return (
    <div className="relative flex min-h-0 flex-1 flex-col overflow-y-auto bg-muted/40">
      <div className="absolute top-[max(1rem,env(safe-area-inset-top))] right-4 z-10">
        <ThemeToggle />
      </div>
      <div className="flex min-h-min flex-1 flex-col items-center justify-center p-4">
      <Card className="w-full max-w-sm shadow-sm">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-semibold tracking-tight">
            {APP_DISPLAY_NAME}
          </CardTitle>
          <CardDescription>
            Entre na sua conta para gerenciar as tarefas da casa.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form action={formAction} className="space-y-4">
            <div className="space-y-2">
              <Input
                name="email"
                placeholder="Seu e-mail"
                type="email"
                required
              />
              <Input
                name="password"
                placeholder="Sua senha"
                type="password"
                required
              />
            </div>

            {state?.error && (
              <p className="text-center text-sm text-destructive" role="alert">
                {state.error}
              </p>
            )}

            <SubmitButton />
          </form>
        </CardContent>

        <CardFooter className="flex flex-col border-0 bg-transparent pt-0">
          <p className="text-center text-sm text-muted-foreground">
            Não tem uma conta?{" "}
            <Link
              href="/signup"
              className="font-medium text-foreground underline-offset-4 hover:underline"
            >
              Criar agora
            </Link>
          </p>
        </CardFooter>
      </Card>
      </div>
    </div>
  );
}
