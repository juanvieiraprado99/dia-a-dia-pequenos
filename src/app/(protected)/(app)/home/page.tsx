import { Suspense } from "react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { HomeView } from "@/components/home/home-view";
import {
  dayOfWeekFromDateKey,
  getDaysInMonth,
  parseDateKey,
  startOfMonth,
  toDateKey,
} from "@/lib/dates";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ d?: string; c?: string }>;
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const familyId = session.user.familyId;
  if (!familyId) redirect("/familia");

  const { d, c } = await searchParams;
  const dateKey = d && parseDateKey(d) ? d : toDateKey(new Date());
  const selectedDate = parseDateKey(dateKey) ?? new Date();

  const childrenOptions = await prisma.child.findMany({
    where: { familyId },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  const childIds = new Set(childrenOptions.map((ch) => ch.id));
  const filterChild =
    typeof c === "string" && c !== "all" && childIds.has(c) ? c : null;

  const monthStart = startOfMonth(selectedDate);
  const monthEnd = new Date(monthStart);
  monthEnd.setMonth(monthEnd.getMonth() + 1);
  monthEnd.setDate(0);
  const monthStartKey = toDateKey(monthStart);
  const monthEndKey = toDateKey(monthEnd);

  const allTasks = await prisma.task.findMany({
    where: {
      child: { familyId },
      ...(filterChild ? { childId: filterChild } : {}),
    },
    select: { id: true, dayOfWeek: true },
  });

  const completions = await prisma.taskCompletion.findMany({
    where: {
      task: { child: { familyId } },
      dateKey: { gte: monthStartKey, lte: monthEndKey },
      ...(filterChild ? { task: { childId: filterChild } } : {}),
    },
    select: { taskId: true, dateKey: true },
  });

  const occurrences = await prisma.pointLog.findMany({
    where: {
      childId: { in: [...childIds] },
      amount: { lt: 0 },
      createdAt: { gte: monthStart, lte: monthEnd },
      ...(filterChild ? { childId: filterChild } : {}),
    },
    select: { createdAt: true },
  });

  const occurrenceDates = new Set(occurrences.map((o) => toDateKey(o.createdAt)));
  const completionMap = new Map<string, Set<string>>();
  for (const c of completions) {
    if (!completionMap.has(c.dateKey)) {
      completionMap.set(c.dateKey, new Set());
    }
    completionMap.get(c.dateKey)!.add(c.taskId);
  }

  const taskDays = new Map<number, Set<string>>();
  for (const task of allTasks) {
    if (!taskDays.has(task.dayOfWeek)) {
      taskDays.set(task.dayOfWeek, new Set());
    }
    taskDays.get(task.dayOfWeek)!.add(task.id);
  }

  const monthDays = getDaysInMonth(selectedDate);
  const daysStatus = monthDays.map((day) => {
    const key = toDateKey(day);
    const dow = day.getDay();
    const tasksForDay = taskDays.get(dow) ?? new Set();
    const completedForDay = completionMap.get(key) ?? new Set();
    const hasPendingTasks = tasksForDay.size > 0 && completedForDay.size < tasksForDay.size;
    const allTasksCompleted = tasksForDay.size > 0 && completedForDay.size === tasksForDay.size;
    const hasOccurrences = occurrenceDates.has(key);

    return {
      dateKey: key,
      hasPendingTasks,
      allTasksCompleted,
      hasOccurrences,
    };
  });

  const dow = dayOfWeekFromDateKey(dateKey) ?? 0;

  const tasksRaw = await prisma.task.findMany({
    where: {
      child: { familyId },
      dayOfWeek: dow,
      ...(filterChild ? { childId: filterChild } : {}),
    },
    include: {
      child: { select: { id: true, name: true } },
      completions: { where: { dateKey } },
    },
    orderBy: [{ child: { name: "asc" } }, { title: "asc" }],
  });

  const tasks = tasksRaw.map((t) => ({
    id: t.id,
    title: t.title,
    pointsValue: t.pointsValue,
    childId: t.child.id,
    childName: t.child.name,
    completed: t.completions.length > 0,
  }));

  const userGreeting = session?.user?.name
    ? `Olá, ${session.user.name}`
    : `Olá, ${session?.user?.email ?? "família"}`;

  return (
    <Suspense
      fallback={
        <div className="py-8 text-center text-sm text-muted-foreground">
          A carregar…
        </div>
      }
    >
      <HomeView
        initialDateKey={dateKey}
        userGreeting={userGreeting}
        childrenOptions={childrenOptions}
        tasks={tasks}
        daysStatus={daysStatus}
      />
    </Suspense>
  );
}
