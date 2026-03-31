"use client";

import type { FamilyDashboardWeekRow } from "@/lib/dashboard-family-stats";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  addDays,
  parseDateKey,
  startOfWeekMonday,
  toDateKey,
} from "@/lib/dates";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export type FamilyWeekChartProps = {
  rows: FamilyDashboardWeekRow[];
  weekMondayKey: string;
};

type TooltipPayload = {
  payload?: FamilyDashboardWeekRow;
};

function WeekTooltip({
  active,
  label,
  payload,
}: {
  active?: boolean;
  label?: string;
  payload?: TooltipPayload[];
}) {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload;
  if (!row) return null;

  const warnText =
    row.weeklyWarnings === 0
      ? "Nenhuma advertência"
      : row.weeklyWarnings === 1
        ? "1 advertência"
        : `${row.weeklyWarnings} advertências`;

  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 text-sm text-card-foreground shadow-md">
      <p className="font-medium text-foreground">{label}</p>
      <ul className="mt-1 space-y-0.5 text-muted-foreground">
        <li>Tarefas (período): {row.weeklyCompletions}</li>
        <li>Pontos (total): {row.points}</li>
        <li>Ocorrências (advertências no período): {warnText}</li>
      </ul>
    </div>
  );
}

const xAxisProps = {
  dataKey: "name" as const,
  tick: { fill: "var(--muted-foreground)", fontSize: 12 },
  tickLine: false,
  axisLine: { stroke: "var(--border)" },
  interval: 0 as const,
  tickFormatter: (v: string) => (v.length > 14 ? `${v.slice(0, 12)}…` : v),
};

function WeekFilterBar({ weekMondayKey }: { weekMondayKey: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const navigateToWeek = (mondayKey: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("semana", mondayKey);
    router.push(`${pathname}?${params.toString()}`);
  };

  const monday = parseDateKey(weekMondayKey);
  const prevKey =
    monday != null ? toDateKey(addDays(monday, -7)) : weekMondayKey;
  const nextKey =
    monday != null ? toDateKey(addDays(monday, 7)) : weekMondayKey;
  const thisWeekKey = toDateKey(startOfWeekMonday(new Date()));
  const isThisWeek = weekMondayKey === thisWeekKey;

  return (
    <div
      className="flex flex-col gap-3 rounded-xl border border-border bg-muted/20 p-3 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between"
      role="group"
      aria-label="Filtrar semana dos gráficos"
    >
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          aria-label="Semana anterior"
          onClick={() => navigateToWeek(prevKey)}
        >
          <ChevronLeft className="size-4" aria-hidden />
          Anterior
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          aria-label="Semana seguinte"
          onClick={() => navigateToWeek(nextKey)}
        >
          Seguinte
          <ChevronRight className="size-4" aria-hidden />
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          aria-label="Ir para a semana actual"
          disabled={isThisWeek}
          onClick={() => navigateToWeek(thisWeekKey)}
        >
          Esta semana
        </Button>
      </div>
      <div className="flex min-w-48 max-w-full flex-col gap-1.5 sm:w-auto">
        <Label htmlFor="dashboard-semana-input" className="text-muted-foreground">
          Início da semana (segunda)
        </Label>
        <Input
          id="dashboard-semana-input"
          type="date"
          className="w-full sm:w-44"
          value={weekMondayKey}
          onChange={(e) => {
            const v = e.target.value;
            const d = parseDateKey(v);
            if (!d) return;
            navigateToWeek(toDateKey(startOfWeekMonday(d)));
          }}
        />
      </div>
    </div>
  );
}

function MetricChart({
  id,
  title,
  dataKey,
  barName,
  fill,
  yLabel,
  rows,
}: {
  id: string;
  title: string;
  dataKey: "weeklyCompletions" | "weeklyWarnings";
  barName: string;
  fill: string;
  yLabel: string;
  rows: FamilyDashboardWeekRow[];
}) {
  return (
    <div className="space-y-2">
      <h3
        id={id}
        className="text-sm font-medium text-foreground"
      >
        {title}
      </h3>
      <div className="h-[min(16rem,40vh)] w-full min-h-[200px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={rows}
            margin={{ top: 8, right: 8, left: 0, bottom: 8 }}
            barCategoryGap="18%"
          >
            <CartesianGrid stroke="var(--border)" strokeDasharray="4 4" />
            <XAxis {...xAxisProps} />
            <YAxis
              tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
              tickLine={false}
              axisLine={{ stroke: "var(--border)" }}
              allowDecimals={false}
              label={{
                value: yLabel,
                angle: -90,
                position: "insideLeft",
                fill: "var(--muted-foreground)",
                fontSize: 11,
              }}
            />
            <Tooltip content={<WeekTooltip />} cursor={{ fill: "var(--muted)" }} />
            <Bar
              dataKey={dataKey}
              name={barName}
              fill={fill}
              radius={[4, 4, 0, 0]}
              maxBarSize={48}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function FamilyWeekChart({ rows, weekMondayKey }: FamilyWeekChartProps) {
  if (rows.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-border bg-muted/30 px-4 py-8 text-center text-sm text-muted-foreground">
        Adicione crianças em Filhos para ver o resumo da semana.
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <WeekFilterBar weekMondayKey={weekMondayKey} />

      <div className="space-y-8">
        <MetricChart
          id="chart-tarefas-heading"
          title="Tarefas concluídas no período por filho"
          dataKey="weeklyCompletions"
          barName="Tarefas no período"
          fill="var(--chart-1)"
          yLabel="Tarefas"
          rows={rows}
        />

        <MetricChart
          id="chart-ocorrencias-heading"
          title="Ocorrências (advertências) no período por filho"
          dataKey="weeklyWarnings"
          barName="Advertências no período"
          fill="var(--destructive)"
          yLabel="Quantidade"
          rows={rows}
        />

        <p className="text-xs text-muted-foreground">
          Período = segunda a domingo da semana seleccionada. Ocorrências contam
          apenas advertências registadas nesse intervalo. Passe o rato sobre cada
          barra para ver o resumo completo.
        </p>

        <table className="sr-only">
          <caption>Resumo do período por filho</caption>
          <thead>
            <tr>
              <th scope="col">Nome</th>
              <th scope="col">Tarefas no período</th>
              <th scope="col">Ocorrências (advertências) no período</th>
              <th scope="col">Pontos (total)</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{r.name}</td>
                <td>{r.weeklyCompletions}</td>
                <td>{r.weeklyWarnings}</td>
                <td>{r.points}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
