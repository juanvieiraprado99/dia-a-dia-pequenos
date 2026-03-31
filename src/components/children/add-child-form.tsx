"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { addChildAction } from "@/app/actions/children";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button className="w-full sm:w-auto" disabled={pending} type="submit">
      {pending ? "A adicionar…" : "Adicionar filho"}
    </Button>
  );
}

export type AddChildFormProps = {
  /** Alterar após sucesso para limpar o formulário (ex.: `children.length`). */
  formKey: number;
};

export function AddChildForm({ formKey }: AddChildFormProps) {
  const [state, formAction] = useActionState(addChildAction, undefined);

  return (
    <section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
      <h2 className="text-base font-semibold text-foreground">
        Adicionar filho
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        O avatar usa automaticamente as iniciais do nome.
      </p>
      <form key={formKey} action={formAction} className="mt-4 space-y-3">
        <div className="space-y-2">
          <Label htmlFor="child-name">Nome</Label>
          <Input
            id="child-name"
            name="name"
            placeholder="Ex.: Maria Silva"
            required
            minLength={2}
            autoComplete="name"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="child-age">Idade (anos)</Label>
          <Input
            id="child-age"
            name="age"
            type="number"
            min={0}
            max={18}
            step={1}
            required
            placeholder="0"
          />
        </div>
        {state?.error && (
          <p className="text-sm text-destructive" role="alert">
            {state.error}
          </p>
        )}
        <SubmitButton />
      </form>
    </section>
  );
}
