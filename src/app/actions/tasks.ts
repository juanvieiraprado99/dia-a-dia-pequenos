"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { dayOfWeekFromDateKey } from "@/lib/dates";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export type CreateTasksState = { error?: string } | undefined;

async function requireFamilyId(): Promise<
  { familyId: string } | { error: string }
> {
  const session = await auth();
  if (!session?.user?.id) return { error: "Não autenticado" };
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { familyId: true },
  });
  if (!user?.familyId) return { error: "Sem família" };
  return { familyId: user.familyId };
}

export async function createTasksAction(
  _prev: CreateTasksState,
  formData: FormData
): Promise<CreateTasksState> {
  const gate = await requireFamilyId();
  if ("error" in gate) return { error: gate.error };

  const childId = formData.get("childId") as string;
  const title = (formData.get("title") as string)?.trim();
  const pointsRaw = formData.get("pointsValue") as string;
  const pointsValue = Number.parseInt(pointsRaw, 10);
  const days = formData.getAll("days").map((v) => Number.parseInt(String(v), 10));

  if (!childId) return { error: "Escolha uma criança" };
  if (!title || title.length < 2) return { error: "Nome da tarefa inválido" };
  if (!Number.isFinite(pointsValue) || pointsValue < 1 || pointsValue > 999) {
    return { error: "Pontos devem ser entre 1 e 999" };
  }

  const uniqueDays = [...new Set(days)].filter(
    (d) => Number.isInteger(d) && d >= 0 && d <= 6
  );
  if (uniqueDays.length === 0) {
    return { error: "Selecione pelo menos um dia da semana" };
  }

  const child = await prisma.child.findFirst({
    where: { id: childId, familyId: gate.familyId },
    select: { id: true },
  });
  if (!child) return { error: "Criança não encontrada" };

  await prisma.task.createMany({
    data: uniqueDays.map((dayOfWeek) => ({
      childId,
      title,
      pointsValue,
      dayOfWeek,
    })),
  });

  revalidatePath("/home");
  revalidatePath("/tasks/new");
  redirect("/home");
}

export async function completeTaskForDateAction(
  formData: FormData
): Promise<void> {
  const gate = await requireFamilyId();
  if ("error" in gate) return;

  const taskId = formData.get("taskId") as string;
  const dateKey = formData.get("dateKey") as string;

  if (!taskId || !/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return;

  const dow = dayOfWeekFromDateKey(dateKey);
  if (dow === null) return;

  const task = await prisma.task.findUnique({
    where: { id: taskId },
    include: { child: { select: { id: true, familyId: true, name: true } } },
  });

  if (!task || task.child.familyId !== gate.familyId) return;
  if (task.dayOfWeek !== dow) return;

  const existing = await prisma.taskCompletion.findUnique({
    where: { taskId_dateKey: { taskId, dateKey } },
  });
  if (existing) return;

  const reason = `Tarefa concluída (${dateKey}): ${task.title}`;

  try {
    await prisma.$transaction([
      prisma.taskCompletion.create({
        data: { taskId, dateKey },
      }),
      prisma.child.update({
        where: { id: task.childId },
        data: { points: { increment: task.pointsValue } },
      }),
      prisma.pointLog.create({
        data: {
          childId: task.childId,
          amount: task.pointsValue,
          reason,
        },
      }),
    ]);
  } catch {
    return;
  }

  revalidatePath("/home");
  revalidatePath("/children");
}
