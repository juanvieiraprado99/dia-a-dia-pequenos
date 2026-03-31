"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { createRewardAction } from "@/app/actions/rewards";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button className="w-full sm:w-auto" disabled={pending} type="submit">
      {pending ? "A guardar…" : "Adicionar recompensa"}
    </Button>
  );
}

export type AddRewardFormProps = {
  formKey: number;
};

export function AddRewardForm({ formKey }: AddRewardFormProps) {
  const [state, formAction] = useActionState(createRewardAction, undefined);

  return (
    <section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
      <h2 className="text-base font-semibold text-foreground">
        Nova recompensa
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Defina o nome e quantos pontos a criança precisa para resgatar.
      </p>
      <form key={formKey} action={formAction} className="mt-4 space-y-3">
        <div className="space-y-2">
          <Label htmlFor="reward-title">Nome</Label>
          <Input
            id="reward-title"
            name="title"
            placeholder="Ex.: Sorvete no domingo"
            required
            minLength={2}
            autoComplete="off"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="reward-cost">Custo (pontos)</Label>
          <Input
            id="reward-cost"
            name="cost"
            type="number"
            min={1}
            max={9999}
            step={1}
            required
            defaultValue={50}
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
