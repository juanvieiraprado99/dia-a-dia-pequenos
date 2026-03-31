"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { User, Lock, Loader2, CheckCircle2 } from "lucide-react";
import { updateProfileAction, updatePasswordAction } from "@/app/actions/profile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type Tab = "profile" | "account";

export function SettingsForm({
  initialName,
  initialEmail,
}: {
  initialName: string | null;
  initialEmail: string | null;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTab = (searchParams.get("tab") as Tab) || "profile";

  const [activeTab, setActiveTab] = useState<Tab>(initialTab);

  useEffect(() => {
    const tab = searchParams.get("tab") as Tab;
    if (tab && (tab === "profile" || tab === "account")) {
      setActiveTab(tab);
    }
  }, [searchParams]);

  const handleTabChange = (tab: Tab) => {
    setActiveTab(tab);
    router.replace(`/settings?tab=${tab}`, { scroll: false });
  };

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="flex gap-1 border-b border-border" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "profile"}
          aria-controls="tabpanel-profile"
          id="tab-profile"
          onClick={() => handleTabChange("profile")}
          className={cn(
            "flex items-center gap-2 px-4 py-2 text-sm font-medium transition-colors",
            "border-b-2 -mb-px",
            activeTab === "profile"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground enabled:hover:text-foreground"
          )}
        >
          <User className="size-4" aria-hidden />
          Perfil
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "account"}
          aria-controls="tabpanel-account"
          id="tab-account"
          onClick={() => handleTabChange("account")}
          className={cn(
            "flex items-center gap-2 px-4 py-2 text-sm font-medium transition-colors",
            "border-b-2 -mb-px",
            activeTab === "account"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground enabled:hover:text-foreground"
          )}
        >
          <Lock className="size-4" aria-hidden />
          Conta
        </button>
      </div>

      {/* Profile Tab */}
      <div
        role="tabpanel"
        id="tabpanel-profile"
        aria-labelledby="tab-profile"
        hidden={activeTab !== "profile"}
      >
        {activeTab === "profile" && (
          <ProfileForm initialName={initialName} initialEmail={initialEmail} />
        )}
      </div>

      {/* Account Tab */}
      <div
        role="tabpanel"
        id="tabpanel-account"
        aria-labelledby="tab-account"
        hidden={activeTab !== "account"}
      >
        {activeTab === "account" && <PasswordForm />}
      </div>
    </div>
  );
}

function ProfileForm({
  initialName,
  initialEmail,
}: {
  initialName: string | null;
  initialEmail: string | null;
}) {
  const [state, formAction, isPending] = useActionState(
    updateProfileAction,
    undefined
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Informações do Perfil</CardTitle>
        <CardDescription>
          Atualize suas informações pessoais
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-4">
          {state?.error && (
            <div
              className="rounded-md bg-destructive/10 p-3 text-sm text-destructive"
              role="alert"
            >
              {state.error}
            </div>
          )}
          {state?.success && (
            <div
              className="flex items-center gap-2 rounded-md bg-green-500/10 p-3 text-sm text-green-600 dark:text-green-400"
              role="status"
            >
              <CheckCircle2 className="size-4" aria-hidden />
              {state.success}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="name">Nome</Label>
            <Input
              id="name"
              name="name"
              type="text"
              required
              defaultValue={initialName ?? ""}
              placeholder="Seu nome completo"
              disabled={isPending}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">E-mail</Label>
            <Input
              id="email"
              name="email"
              type="email"
              required
              defaultValue={initialEmail ?? ""}
              placeholder="seu@email.com"
              disabled={isPending}
            />
          </div>

          <Button type="submit" disabled={isPending} className="w-full">
            {isPending ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" aria-hidden />
                Salvando...
              </>
            ) : (
              "Salvar alterações"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

function PasswordForm() {
  const [state, formAction, isPending] = useActionState(
    updatePasswordAction,
    undefined
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Alterar Senha</CardTitle>
        <CardDescription>
          Atualize sua senha de acesso à conta
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-4">
          {state?.error && (
            <div
              className="rounded-md bg-destructive/10 p-3 text-sm text-destructive"
              role="alert"
            >
              {state.error}
            </div>
          )}
          {state?.success && (
            <div
              className="flex items-center gap-2 rounded-md bg-green-500/10 p-3 text-sm text-green-600 dark:text-green-400"
              role="status"
            >
              <CheckCircle2 className="size-4" aria-hidden />
              {state.success}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="currentPassword">Senha atual</Label>
            <Input
              id="currentPassword"
              name="currentPassword"
              type="password"
              required
              placeholder="••••••••"
              disabled={isPending}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="newPassword">Nova senha</Label>
            <Input
              id="newPassword"
              name="newPassword"
              type="password"
              required
              placeholder="••••••••"
              disabled={isPending}
            />
            <p className="text-xs text-muted-foreground">
              Mínimo de 6 caracteres
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirmar nova senha</Label>
            <Input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              required
              placeholder="••••••••"
              disabled={isPending}
            />
          </div>

          <Button type="submit" disabled={isPending} className="w-full">
            {isPending ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" aria-hidden />
                Alterando...
              </>
            ) : (
              "Alterar senha"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
