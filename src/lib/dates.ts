/** Noon UTC-safe local calendar day */
export function stripTime(d: Date): Date {
  const x = new Date(d);
  x.setHours(12, 0, 0, 0);
  return x;
}

export function toDateKey(d: Date): string {
  const x = stripTime(d);
  const y = x.getFullYear();
  const m = String(x.getMonth() + 1).padStart(2, "0");
  const day = String(x.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function parseDateKey(key: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) return null;
  const [y, m, d] = key.split("-").map(Number);
  const dt = new Date(y, m - 1, d, 12, 0, 0, 0);
  if (
    dt.getFullYear() !== y ||
    dt.getMonth() !== m - 1 ||
    dt.getDate() !== d
  ) {
    return null;
  }
  return dt;
}

/** Monday = start of week */
export function startOfWeekMonday(d: Date): Date {
  const x = stripTime(d);
  const day = x.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  x.setDate(x.getDate() + diff);
  return x;
}

export function addDays(d: Date, n: number): Date {
  const x = stripTime(d);
  x.setDate(x.getDate() + n);
  return x;
}

const weekdayFmt = new Intl.DateTimeFormat("pt-BR", { weekday: "short" });
const longFmt = new Intl.DateTimeFormat("pt-BR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

export function formatWeekdayShort(d: Date): string {
  return weekdayFmt.format(d).replace(".", "");
}

export function formatLongDatePt(d: Date): string {
  return longFmt.format(d);
}

const monthLongYearFmt = new Intl.DateTimeFormat("pt-BR", {
  month: "long",
  year: "numeric",
});
const monthLongFmt = new Intl.DateTimeFormat("pt-BR", { month: "long" });

/** Título para a semana visível (ex.: "fevereiro de 2025" ou "janeiro – fevereiro de 2025"). */
export function formatWeekMonthHeadingPt(weekStartMonday: Date): string {
  const start = stripTime(weekStartMonday);
  const end = addDays(start, 6);
  const sameMonth =
    start.getMonth() === end.getMonth() &&
    start.getFullYear() === end.getFullYear();
  if (sameMonth) {
    return monthLongYearFmt.format(start);
  }
  const sameYear = start.getFullYear() === end.getFullYear();
  if (sameYear) {
    return `${monthLongFmt.format(start)} – ${monthLongFmt.format(end)} de ${start.getFullYear()}`;
  }
  return `${monthLongYearFmt.format(start)} – ${monthLongYearFmt.format(end)}`;
}

/** 0 = domingo … 6 = sábado (alinhado ao campo `dayOfWeek` no Prisma). */
export function dayOfWeekFromDateKey(key: string): number | null {
  const d = parseDateKey(key);
  if (!d) return null;
  return d.getDay();
}

export function startOfMonth(d: Date): Date {
  const x = stripTime(d);
  x.setDate(1);
  return x;
}

export function endOfMonth(d: Date): Date {
  const x = stripTime(d);
  x.setMonth(x.getMonth() + 1);
  x.setDate(0);
  return x;
}

export function getDaysInMonth(d: Date): Date[] {
  const start = startOfMonth(d);
  const end = endOfMonth(d);
  const days: Date[] = [];
  const current = stripTime(start);
  while (current <= end) {
    days.push(stripTime(current));
    current.setDate(current.getDate() + 1);
  }
  return days;
}

const monthYearFmt = new Intl.DateTimeFormat("pt-BR", {
  month: "long",
  year: "numeric",
});

export function formatMonthYearPt(d: Date): string {
  return monthYearFmt.format(d);
}
