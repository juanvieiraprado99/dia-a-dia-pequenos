"use client";

import { DayTaskList, type HomeTaskRow } from "@/components/home/day-task-list";
import {
  MonthCalendar,
  type DayStatus,
} from "@/components/home/month-calendar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatLongDatePt, parseDateKey } from "@/lib/dates";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo, useTransition } from "react";

export type HomeChildOption = { id: string; name: string };

export type HomeViewProps = {
  initialDateKey: string;
  userGreeting: string;
  childrenOptions: HomeChildOption[];
  tasks: HomeTaskRow[];
  daysStatus: DayStatus[];
};

export function HomeView({
  initialDateKey,
  userGreeting,
  childrenOptions,
  tasks,
  daysStatus,
}: HomeViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  const selectedKey = useMemo(() => {
    const q = searchParams.get("d");
    if (q && parseDateKey(q)) return q;
    return initialDateKey;
  }, [searchParams, initialDateKey]);

  const selectedChild = useMemo(() => {
    const c = searchParams.get("c");
    if (!c || c === "all") return "all";
    if (childrenOptions.some((ch) => ch.id === c)) return c;
    return "all";
  }, [searchParams, childrenOptions]);

  const patchSearch = useCallback(
    (patch: Record<string, string | null>) => {
      startTransition(() => {
        const next = new URLSearchParams(searchParams.toString());
        for (const [k, v] of Object.entries(patch)) {
          if (v === null || v === "") next.delete(k);
          else next.set(k, v);
        }
        if (!next.has("d")) next.set("d", selectedKey);
        const nextQs = next.toString();
        if (nextQs === searchParams.toString()) return;
        router.replace(`/home?${nextQs}`, { scroll: false });
      });
    },
    [router, searchParams, selectedKey],
  );

  const onSelectKey = useCallback(
    (key: string) => {
      patchSearch({ d: key });
    },
    [patchSearch],
  );

  const onChildChange = useCallback(
    (value: string) => {
      if (value === "all") patchSearch({ c: null });
      else patchSearch({ c: value });
    },
    [patchSearch],
  );

  const selectedDate =
    parseDateKey(selectedKey) ?? parseDateKey(initialDateKey) ?? new Date();

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-sm text-muted-foreground">{userGreeting}</p>
          <h2 className="text-lg font-semibold text-foreground">
            {formatLongDatePt(selectedDate)}
          </h2>
        </div>
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link href="/tasks/new" />}
        >
          Nova tarefa
        </Button>
      </header>

      {childrenOptions.length > 0 && (
        <div className="space-y-2">
          <Label htmlFor="home-child-filter">Criança</Label>
          <Select
            value={selectedChild}
            onValueChange={(v) => onChildChange(v ?? "all")}
          >
            <SelectTrigger id="home-child-filter" className="w-full min-w-0">
              <SelectValue placeholder="Filtrar por criança">
                {(value: string | null) => {
                  if (value == null || value === "all") {
                    return "Todas as crianças";
                  }
                  const child = childrenOptions.find((ch) => ch.id === value);
                  return child?.name ?? "Filtrar por criança";
                }}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas as crianças</SelectItem>
              {childrenOptions.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <Card className="shadow-sm">
        <CardContent className="pt-6">
          <MonthCalendar
            selectedKey={selectedKey}
            onSelectKey={onSelectKey}
            daysStatus={daysStatus}
          />
          <div className="mt-6 border-t border-border pt-4">
            <h3 className="mb-3 text-sm font-semibold text-foreground">
              Tarefas do dia
            </h3>
            <DayTaskList tasks={tasks} dateKey={selectedKey} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
