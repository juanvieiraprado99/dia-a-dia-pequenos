"use client";

import { useMemo, useState } from "react";
import {
  formatMonthYearPt,
  parseDateKey,
  startOfMonth,
  stripTime,
  toDateKey,
} from "@/lib/dates";
import { twMerge } from "tailwind-merge";

export type DayStatus = {
  dateKey: string;
  hasPendingTasks: boolean;
  allTasksCompleted: boolean;
  hasOccurrences: boolean;
};

export type MonthCalendarProps = {
  selectedKey: string;
  onSelectKey: (key: string) => void;
  daysStatus: DayStatus[];
  className?: string;
};

const WEEKDAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

export function MonthCalendar({
  selectedKey,
  onSelectKey,
  daysStatus,
  className,
}: MonthCalendarProps) {
  const todayKey = useMemo(() => toDateKey(new Date()), []);

  const selectedDate = parseDateKey(selectedKey) ?? new Date();
  const [viewDate, setViewDate] = useState(() => startOfMonth(selectedDate));

  const monthTitle = useMemo(() => formatMonthYearPt(viewDate), [viewDate]);

  const calendarDays = useMemo(() => {
    const start = startOfMonth(viewDate);
    const firstDayOfWeek = start.getDay();
    const days: (Date | null)[] = [];

    for (let i = 0; i < firstDayOfWeek; i++) {
      days.push(null);
    }

    const monthStart = startOfMonth(viewDate);
    const monthEnd = new Date(monthStart);
    monthEnd.setMonth(monthEnd.getMonth() + 1);
    monthEnd.setDate(0);

    const current = new Date(monthStart);
    while (current <= monthEnd) {
      days.push(stripTime(new Date(current)));
      current.setDate(current.getDate() + 1);
    }

    return days;
  }, [viewDate]);

  const daysMap = useMemo(() => {
    const map = new Map<string, DayStatus>();
    for (const status of daysStatus) {
      map.set(status.dateKey, status);
    }
    return map;
  }, [daysStatus]);

  function goPrevMonth() {
    const next = new Date(viewDate);
    next.setMonth(next.getMonth() - 1);
    setViewDate(startOfMonth(next));
  }

  function goNextMonth() {
    const next = new Date(viewDate);
    next.setMonth(next.getMonth() + 1);
    setViewDate(startOfMonth(next));
  }

  function goToday() {
    const now = new Date();
    setViewDate(startOfMonth(now));
    onSelectKey(toDateKey(now));
  }

  return (
    <div className={twMerge("space-y-4", className)}>
      <div className="flex items-center justify-between">
        <button
          type="button"
          aria-label="Mês anterior"
          onClick={goPrevMonth}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-lg leading-none text-foreground transition-colors hover:bg-muted"
        >
          ‹
        </button>
        <p className="text-base font-semibold text-foreground">{monthTitle}</p>
        <button
          type="button"
          aria-label="Próximo mês"
          onClick={goNextMonth}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-lg leading-none text-foreground transition-colors hover:bg-muted"
        >
          ›
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1">
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            className="flex h-8 items-center justify-center text-xs font-medium uppercase text-muted-foreground"
          >
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {calendarDays.map((day, idx) => {
          if (!day) {
            return <div key={`empty-${idx}`} className="h-12" />;
          }

          const key = toDateKey(day);
          const isSelected = key === selectedKey;
          const isToday = key === todayKey;
          const status = daysMap.get(key);

          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelectKey(key)}
              className={twMerge(
                "relative flex h-12 flex-col items-center justify-center rounded-lg border transition-colors",
                isSelected
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-foreground hover:bg-muted",
                isToday && !isSelected && "ring-2 ring-primary/30"
              )}
            >
              <span
                className={twMerge(
                  "text-sm font-medium",
                  isSelected && "text-primary-foreground"
                )}
              >
                {day.getDate()}
              </span>
              {status && (
                <div className="absolute bottom-1 flex gap-0.5">
                  {status.hasOccurrences && (
                    <span className="h-2 w-2 rounded-full bg-red-500" />
                  )}
                  {status.allTasksCompleted && (
                    <span className="h-2 w-2 rounded-full bg-green-500" />
                  )}
                  {status.hasPendingTasks && (
                    <span className="h-2 w-2 rounded-full bg-orange-500" />
                  )}
                </div>
              )}
            </button>
          );
        })}
      </div>

      <div className="flex justify-center">
        <button
          type="button"
          onClick={goToday}
          className="h-9 rounded-lg border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted"
        >
          Hoje
        </button>
      </div>

      <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground">
        <div className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-orange-500" />
          <span>Pendentes</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-green-500" />
          <span>Concluído</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-red-500" />
          <span>Ocorrência</span>
        </div>
      </div>
    </div>
  );
}