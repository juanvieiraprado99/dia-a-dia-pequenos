"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export type CreateRewardState = { error?: string } | undefined;
export type RedeemRewardState = { error?: string } | undefined;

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

export async function createRewardAction(
  _prev: CreateRewardState,
  formData: FormData
): Promise<CreateRewardState> {
  const gate = await requireFamilyId();
  if ("error" in gate) return { error: gate.error };

  const title = (formData.get("title") as string)?.trim();
  const costRaw = formData.get("cost") as string;
  const cost = Number.parseInt(costRaw, 10);

  if (!title || title.length < 2) {
    return { error: "Nome da recompensa inválido" };
  }
  if (!Number.isFinite(cost) || cost < 1 || cost > 9999) {
    return { error: "Custo deve ser entre 1 e 9999 pontos" };
  }

  await prisma.reward.create({
    data: {
      familyId: gate.familyId,
      title,
      cost,
    },
  });

  revalidatePath("/rewards");
  return undefined;
}

export async function redeemRewardAction(
  _prev: RedeemRewardState,
  formData: FormData
): Promise<RedeemRewardState> {
  const gate = await requireFamilyId();
  if ("error" in gate) return { error: gate.error };

  const rewardId = formData.get("rewardId") as string;
  const childId = formData.get("childId") as string;
  if (!rewardId || !childId) {
    return { error: "Dados em falta" };
  }

  const reward = await prisma.reward.findFirst({
    where: { id: rewardId, familyId: gate.familyId },
    select: { id: true, title: true, cost: true },
  });
  if (!reward) return { error: "Recompensa não encontrada" };

  const child = await prisma.child.findFirst({
    where: { id: childId, familyId: gate.familyId },
    select: { id: true, name: true, points: true },
  });
  if (!child) return { error: "Criança não encontrada" };

  if (child.points < reward.cost) {
    return {
      error: `${child.name} não tem pontos suficientes (${child.points} < ${reward.cost}).`,
    };
  }

  const reason = `Resgate: ${reward.title}`;

  try {
    await prisma.$transaction([
      prisma.child.update({
        where: { id: child.id },
        data: { points: { decrement: reward.cost } },
      }),
      prisma.pointLog.create({
        data: {
          childId: child.id,
          amount: -reward.cost,
          reason,
        },
      }),
    ]);
  } catch {
    return { error: "Não foi possível concluir o resgate. Tente de novo." };
  }

  revalidatePath("/rewards");
  revalidatePath("/children");
  revalidatePath("/home");
  return undefined;
}
