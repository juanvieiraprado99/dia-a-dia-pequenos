"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { signOutAction } from "@/app/actions/auth";
import {
  createFamilyAction,
  requestJoinFamilyAction,
  type OnboardingState,
} from "@/app/actions/onboarding";
import { FamilyKinshipSelect } from "@/components/familia/family-kinship-select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function CreateFamilySubmit() {
  const { pending } = useFormStatus();
  return (
    <Button className="w-full" disabled={pending} type="submit">
      {pending ? "Criando..." : "Criar família"}
    </Button>
  );
}

function JoinFamilySubmit() {
  const { pending } = useFormStatus();
  return (
    <Button className="w-full" disabled={pending} type="submit" variant="outline">
      {pending ? "Enviando..." : "Pedir para entrar"}
    </Button>
  );
}

export default function OnboardingForms() {
  const [createState, createAction] = useActionState<
    OnboardingState,
    FormData
  >(createFamilyAction, undefined);

  const [joinState, joinAction] = useActionState<OnboardingState, FormData>(
    requestJoinFamilyAction,
    undefined
  );

  return (
    <div className="mx-auto w-full max-w-md space-y-10">
      <section className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div>
          <h2 className="text-lg font-medium text-zinc-900 dark:text-zinc-50">
            Criar nova família
          </h2>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Você vira administrador e recebe um código para convidar outros
            adultos.
          </p>
        </div>
        <form action={createAction} className="space-y-3">
          <Input
            name="familyName"
            placeholder="Nome da família (ex: Família Silva)"
            required
            type="text"
          />
          <div className="space-y-1">
            <label
              htmlFor="create-familyKinship"
              className="text-xs font-medium text-zinc-600 dark:text-zinc-400"
            >
              Quem és na família?
            </label>
            <FamilyKinshipSelect
              id="create-familyKinship"
              name="familyKinship"
              required
            />
          </div>
          {createState?.error && (
            <p className="text-center text-sm text-red-500">{createState.error}</p>
          )}
          <CreateFamilySubmit />
        </form>
      </section>

      <section className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div>
          <h2 className="text-lg font-medium text-zinc-900 dark:text-zinc-50">
            Entrar em família existente
          </h2>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Digite o código que o administrador da família compartilhou. Um
            pedido será enviado para aprovação.
          </p>
        </div>
        <form action={joinAction} className="space-y-3">
          <Input
            name="familyCode"
            placeholder="Código da família"
            required
            type="text"
            className="font-mono uppercase tracking-wider"
          />
          <div className="space-y-1">
            <label
              htmlFor="join-requestedKinship"
              className="text-xs font-medium text-zinc-600 dark:text-zinc-400"
            >
              Quando entrares, qual é o teu papel?
            </label>
            <FamilyKinshipSelect
              id="join-requestedKinship"
              name="requestedKinship"
              required
            />
          </div>
          {joinState?.error && (
            <p className="text-center text-sm text-red-500">{joinState.error}</p>
          )}
          {joinState?.success && (
            <p className="text-center text-sm text-emerald-600 dark:text-emerald-400">
              {joinState.success}
            </p>
          )}
          <JoinFamilySubmit />
        </form>
      </section>

      <form action={signOutAction} className="flex justify-center">
        <Button type="submit" variant="ghost" className="text-zinc-500">
          Sair da conta
        </Button>
      </form>
    </div>
  );
}
