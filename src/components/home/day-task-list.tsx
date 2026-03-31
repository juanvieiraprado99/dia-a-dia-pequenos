"use client";

import { useFormStatus } from "react-dom";
import { completeTaskForDateAction } from "@/app/actions/tasks";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";

export type HomeTaskRow = {
  id: string;
  title: string;
  pointsValue: number;
  childId: string;
  childName: string;
  completed: boolean;
};

function CompleteTaskButton({ points }: { points: number }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} size="sm">
      {pending ? "A registar…" : `Concluir (+${points})`}
    </Button>
  );
}

export type DayTaskListProps = {
  tasks: HomeTaskRow[];
  dateKey: string;
};

export function DayTaskList({ tasks, dateKey }: DayTaskListProps) {
  if (tasks.length === 0) {
    return (
      <p className="py-6 text-center text-sm text-muted-foreground">
        Sem tarefas para este dia.
        <br />
        <span className="mt-1 inline-block">
          Adicione em <strong>Nova tarefa</strong>.
        </span>
      </p>
    );
  }

  return (
    <ul className="space-y-2" aria-label="Tarefas do dia">
      {tasks.map((t) => (
        <li
          key={t.id}
          className="flex flex-col gap-2 rounded-xl border border-border bg-background p-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="min-w-0 flex-1">
            <p className="font-medium text-foreground">{t.title}</p>
            <p className="text-sm text-muted-foreground">
              {t.childName} · {t.pointsValue}{" "}
              {t.pointsValue === 1 ? "ponto" : "pontos"}
            </p>
          </div>
          {t.completed ? (
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-600 dark:text-emerald-400">
              <Check className="size-4 shrink-0" aria-hidden />
              Concluída
            </span>
          ) : (
            <form action={completeTaskForDateAction} className="shrink-0">
              <input type="hidden" name="taskId" value={t.id} />
              <input type="hidden" name="dateKey" value={dateKey} />
              <CompleteTaskButton points={t.pointsValue} />
            </form>
          )}
        </li>
      ))}
    </ul>
  );
}
