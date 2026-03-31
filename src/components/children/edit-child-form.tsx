"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import {
  updateChildAction,
  type UpdateChildState,
} from "@/app/actions/children";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button className="w-full sm:w-auto" disabled={pending} type="submit">
      {pending ? "A guardar…" : "Guardar alterações"}
    </Button>
  );
}

export type EditChildFormProps = {
  childId: string;
  defaultName: string;
  defaultAge: number;
  defaultAvatarUrl: string | null;
};

export function EditChildForm({
  childId,
  defaultName,
  defaultAge,
  defaultAvatarUrl,
}: EditChildFormProps) {
  const [state, formAction] = useActionState<UpdateChildState, FormData>(
    updateChildAction,
    undefined
  );

  return (
    <section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
      <h2 className="text-base font-semibold text-foreground">Dados da criança</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        A foto pode ser um URL público (https) para uma imagem.
      </p>
      <form action={formAction} className="mt-4 space-y-3">
        <input name="childId" type="hidden" value={childId} />
        <div className="space-y-2">
          <Label htmlFor="edit-child-name">Nome</Label>
          <Input
            id="edit-child-name"
            name="name"
            defaultValue={defaultName}
            required
            minLength={2}
            autoComplete="name"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="edit-child-age">Idade (anos)</Label>
          <Input
            id="edit-child-age"
            name="age"
            type="number"
            min={0}
            max={18}
            step={1}
            required
            defaultValue={defaultAge}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="edit-child-avatar">URL da foto (opcional)</Label>
          <Input
            id="edit-child-avatar"
            name="avatarUrl"
            type="url"
            inputMode="url"
            placeholder="https://…"
            defaultValue={defaultAvatarUrl ?? ""}
          />
        </div>
        {state?.error && (
          <p className="text-sm text-destructive" role="alert">
            {state.error}
          </p>
        )}
        {state?.ok && (
          <p className="text-sm text-muted-foreground">Alterações guardadas.</p>
        )}
        <SubmitButton />
      </form>
    </section>
  );
}
