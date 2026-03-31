"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import { createTasksAction } from "@/app/actions/tasks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type ChildOption = { id: string; name: string };

const WEEK_DAYS: { value: number; label: string }[] = [
  { value: 0, label: "Dom" },
  { value: 1, label: "Seg" },
  { value: 2, label: "Ter" },
  { value: 3, label: "Qua" },
  { value: 4, label: "Qui" },
  { value: 5, label: "Sex" },
  { value: 6, label: "Sáb" },
];

function SubmitButton({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button className="w-full" disabled={disabled || pending} type="submit">
      {pending ? "A criar…" : "Criar tarefa(s)"}
    </Button>
  );
}

export type NewTaskFormProps = {
  childrenOptions: ChildOption[];
};

export function NewTaskForm({ childrenOptions }: NewTaskFormProps) {
  const [state, formAction] = useActionState(createTasksAction, undefined);
  const noKids = childrenOptions.length === 0;

  return (
    <div className="space-y-6">
      {noKids ? (
        <p className="rounded-xl border border-dashed border-border bg-muted/30 p-4 text-sm text-muted-foreground">
          Adicione primeiro uma criança em{" "}
          <Link href="/children" className="font-medium text-foreground underline">
            Filhos
          </Link>
          .
        </p>
      ) : null}

      <form action={formAction} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="task-child">Criança</Label>
          <Select
            name="childId"
            required
            disabled={noKids}
            defaultValue={null}
          >
            <SelectTrigger id="task-child" className="w-full">
              <SelectValue placeholder="Selecionar…" />
            </SelectTrigger>
            <SelectContent>
              {childrenOptions.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="task-title">Nome da tarefa</Label>
          <Input
            id="task-title"
            name="title"
            placeholder="Ex.: Arrumar o quarto"
            required
            minLength={2}
            disabled={noKids}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="task-points">Pontos</Label>
          <Input
            id="task-points"
            name="pointsValue"
            type="number"
            min={1}
            max={999}
            step={1}
            required
            defaultValue={10}
            disabled={noKids}
          />
        </div>

        <fieldset className="space-y-2" disabled={noKids}>
          <legend className="text-sm font-medium">Dias da semana</legend>
          <p className="text-xs text-muted-foreground">
            Será criada uma entrada por dia selecionado (rotina semanal).
          </p>
          <div className="flex flex-wrap gap-2">
            {WEEK_DAYS.map(({ value, label }) => (
              <label
                key={value}
                className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm has-[:checked]:border-primary has-[:checked]:bg-primary/10"
              >
                <input
                  type="checkbox"
                  name="days"
                  value={String(value)}
                  className="size-4 rounded border-input"
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>

        {state?.error && (
          <p className="text-sm text-destructive" role="alert">
            {state.error}
          </p>
        )}

        <SubmitButton disabled={noKids} />
      </form>
    </div>
  );
}
