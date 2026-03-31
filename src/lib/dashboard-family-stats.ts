import { prisma } from "@/lib/prisma";
import {
  addDays,
  parseDateKey,
  startOfWeekMonday,
  toDateKey,
} from "@/lib/dates";

/** Normaliza `?semana=YYYY-MM-DD` à segunda-feira local dessa semana; senão data actual. */
export function weekAnchorFromSearchParam(semana: string | undefined): Date {
  if (!semana?.trim()) return new Date();
  const parsed = parseDateKey(semana.trim());
  if (!parsed) return new Date();
  return startOfWeekMonday(parsed);
}

export type FamilyDashboardWeekRow = {
  id: string;
  name: string;
  points: number;
  weeklyCompletions: number;
  weeklyWarnings: number;
};

/** Início (inclusivo) e fim (exclusivo) da semana local: segunda 00:00 → segunda seguinte 00:00. */
export function localWeekBounds(now = new Date()): {
  weekStart: Date;
  weekEndExclusive: Date;
  dateKeys: string[];
} {
  const monday = startOfWeekMonday(now);
  const weekStart = new Date(
    monday.getFullYear(),
    monday.getMonth(),
    monday.getDate(),
    0,
    0,
    0,
    0,
  );
  const nextMonday = addDays(monday, 7);
  const weekEndExclusive = new Date(
    nextMonday.getFullYear(),
    nextMonday.getMonth(),
    nextMonday.getDate(),
    0,
    0,
    0,
    0,
  );
  const dateKeys = Array.from({ length: 7 }, (_, i) =>
    toDateKey(addDays(monday, i)),
  );
  return { weekStart, weekEndExclusive, dateKeys };
}

export async function getFamilyDashboardWeekRows(
  familyId: string,
  weekAnchor: Date = new Date(),
): Promise<FamilyDashboardWeekRow[]> {
  const children = await prisma.child.findMany({
    where: { familyId },
    orderBy: [{ points: "desc" }, { name: "asc" }],
    select: { id: true, name: true, points: true },
  });

  if (children.length === 0) return [];

  const childIds = children.map((c) => c.id);
  const { weekStart, weekEndExclusive, dateKeys } = localWeekBounds(weekAnchor);

  const [completions, warningLogs] = await Promise.all([
    prisma.taskCompletion.findMany({
      where: {
        dateKey: { in: dateKeys },
        task: { childId: { in: childIds } },
      },
      select: { task: { select: { childId: true } } },
    }),
    prisma.pointLog.findMany({
      where: {
        childId: { in: childIds },
        createdAt: { gte: weekStart, lt: weekEndExclusive },
        reason: { startsWith: "Advertência" },
      },
      select: { childId: true },
    }),
  ]);

  const completionCounts = new Map<string, number>();
  for (const row of completions) {
    const cid = row.task.childId;
    completionCounts.set(cid, (completionCounts.get(cid) ?? 0) + 1);
  }

  const warningCounts = new Map<string, number>();
  for (const row of warningLogs) {
    warningCounts.set(
      row.childId,
      (warningCounts.get(row.childId) ?? 0) + 1,
    );
  }

  return children.map((c) => ({
    id: c.id,
    name: c.name,
    points: c.points,
    weeklyCompletions: completionCounts.get(c.id) ?? 0,
    weeklyWarnings: warningCounts.get(c.id) ?? 0,
  }));
}
