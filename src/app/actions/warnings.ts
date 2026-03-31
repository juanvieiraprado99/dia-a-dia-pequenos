"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export type ApplyWarningState =
  | { error?: string; ok?: never }
  | { ok: true; error?: never }
  | undefined;

const SEVERITIES = new Set([5, 20, 100]);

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

export async function applyWarningAction(
  _prev: ApplyWarningState,
  formData: FormData
): Promise<ApplyWarningState> {
  const gate = await requireFamilyId();
  if ("error" in gate) return { error: gate.error };

  const childId = formData.get("childId") as string;
  const reason = (formData.get("reason") as string)?.trim();
  const severityRaw = formData.get("severity") as string;
  const severity = Number.parseInt(severityRaw, 10);

  if (!childId) return { error: "Escolha uma criança" };
  if (!reason || reason.length < 3) {
    return { error: "Descreva o motivo (mínimo 3 caracteres)" };
  }
  if (!Number.isFinite(severity) || !SEVERITIES.has(severity)) {
    return { error: "Gravidade inválida" };
  }

  const child = await prisma.child.findFirst({
    where: { id: childId, familyId: gate.familyId },
    select: { id: true, name: true, points: true },
  });
  if (!child) return { error: "Criança não encontrada" };

  if (child.points <= 0) {
    return { error: `${child.name} já está com zero pontos.` };
  }

  const deducted = Math.min(severity, child.points);
  const logReason = `Advertência (-${severity} pts): ${reason}`;

  try {
    await prisma.$transaction([
      prisma.child.update({
        where: { id: child.id },
        data: { points: { decrement: deducted } },
      }),
      prisma.pointLog.create({
        data: {
          childId: child.id,
          amount: -deducted,
          reason: logReason,
        },
      }),
    ]);
  } catch {
    return { error: "Não foi possível registar a advertência." };
  }

  revalidatePath("/dashboard");
  revalidatePath("/children");
  revalidatePath("/home");
  revalidatePath("/rewards");
  return { ok: true };
}
