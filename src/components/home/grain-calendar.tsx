"use client";

import { useEffect, useMemo, useState } from "react";
import {
  addDays,
  formatWeekdayShort,
  formatWeekMonthHeadingPt,
  parseDateKey,
  startOfWeekMonday,
  stripTime,
  toDateKey,
} from "@/lib/dates";
import { twMerge } from "tailwind-merge";

export type GrainCalendarProps = {
  selectedKey: string;
  onSelectKey: (key: string) => void;
  className?: string;
};

/** Diferença em dias entre duas datas (calendário local). */
function dayDiffDays(a: Date, b: Date): number {
  const u = stripTime(a).getTime();
  const v = stripTime(b).getTime();
  return Math.round((u - v) / 86_400_000);
}

/** Âncora da faixa de 7 dias: hoje no meio (±3) se a seleção estiver perto; senão centra na seleção. */
function computeStripAnchor(selectedKey: string): Date {
  const today = stripTime(new Date());
  const sel = parseDateKey(selectedKey) ?? today;
  const d = dayDiffDays(sel, today);
  if (d >= -3 && d <= 3) return today;
  return stripTime(sel);
}

export function GrainCalendar({
  selectedKey,
  onSelectKey,
  className,
}: GrainCalendarProps) {
  const todayKey = useMemo(() => toDateKey(new Date()), []);

  const [anchorDate, setAnchorDate] = useState(() =>
    computeStripAnchor(selectedKey)
  );

  useEffect(() => {
    setAnchorDate(computeStripAnchor(selectedKey));
  }, [selectedKey]);

  const monthHeading = useMemo(() => {
    const rangeStart = addDays(anchorDate, -3);
    return formatWeekMonthHeadingPt(startOfWeekMonday(rangeStart));
  }, [anchorDate]);

  const days = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(anchorDate, i - 3)),
    [anchorDate]
  );

  function goPrevDay() {
    const d = parseDateKey(selectedKey) ?? stripTime(new Date());
    onSelectKey(toDateKey(addDays(stripTime(d), -1)));
  }

  function goNextDay() {
    const d = parseDateKey(selectedKey) ?? stripTime(new Date());
    onSelectKey(toDateKey(addDays(stripTime(d), 1)));
  }

  function goToday() {
    const t = stripTime(new Date());
    setAnchorDate(t);
    onSelectKey(toDateKey(t));
  }

  return (
    <div className={twMerge("space-y-3", className)}>
      <div className="flex items-stretch justify-center gap-2 sm:gap-3">
        <button
          type="button"
          aria-label="Dia anterior"
          onClick={goPrevDay}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-lg leading-none text-foreground transition-colors hover:bg-muted"
        >
          ‹
        </button>
        <p
          className="flex min-h-11 min-w-0 flex-1 items-center justify-center text-center text-base font-semibold tracking-tight text-foreground"
          aria-live="polite"
        >
          {monthHeading}
        </p>
        <button
          type="button"
          aria-label="Dia seguinte"
          onClick={goNextDay}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-lg leading-none text-foreground transition-colors hover:bg-muted"
        >
          ›
        </button>
      </div>

      <div
        className="grid w-full grid-cols-7 gap-1.5 sm:gap-2"
        role="list"
        aria-label="Dias da semana"
      >
        {days.map((d) => {
          const key = toDateKey(d);
          const isSelected = key === selectedKey;
          const isToday = key === todayKey;
          return (
            <button
              key={key}
              type="button"
              role="listitem"
              onClick={() => onSelectKey(key)}
              className={twMerge(
                "flex min-h-14 w-full min-w-0 flex-col items-center justify-center rounded-xl border px-1 py-2 text-center transition-colors sm:px-2",
                isSelected
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-foreground enabled:hover:bg-muted",
                isToday && !isSelected && "ring-2 ring-primary/30"
              )}
            >
              <span className="text-[0.65rem] font-medium uppercase opacity-80">
                {formatWeekdayShort(d)}
              </span>
              <span className="text-lg font-semibold tabular-nums">
                {d.getDate()}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex justify-center">
        <button
          type="button"
          onClick={goToday}
          className="h-11 rounded-lg border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors enabled:hover:bg-muted"
        >
          Hoje
        </button>
      </div>
    </div>
  );
}
