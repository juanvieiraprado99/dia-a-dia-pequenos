"use server";

import { auth } from "@/lib/auth";
import {
  assertKinshipAvailableForUserUpdate,
  parseFamilyKinship,
} from "@/lib/family-kinship";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export type UpdateKinshipState = { error?: string; ok?: true } | undefined;

export async function updateFamilyKinshipAction(
  _prev: UpdateKinshipState,
  formData: FormData
): Promise<UpdateKinshipState> {
  const session = await auth();
  if (!session?.user?.id) return { error: "Não autenticado" };

  const kinship = parseFamilyKinship(formData.get("familyKinship"));
  if (!kinship) return { error: "Escolhe um papel válido" };

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, familyId: true },
  });
  if (!user?.familyId) return { error: "Sem família" };

  let slotError: string | undefined;
  try {
    await prisma.$transaction(async (tx) => {
      const slot = await assertKinshipAvailableForUserUpdate(
        tx,
        user.familyId!,
        kinship,
        user.id
      );
      if ("error" in slot) {
        slotError = slot.error;
        return;
      }
      await tx.user.update({
        where: { id: user.id },
        data: { familyKinship: kinship },
      });
    });
  } catch {
    return { error: "Não foi possível atualizar" };
  }

  if (slotError) return { error: slotError };

  revalidatePath("/familia");
  revalidatePath("/", "layout");
  return { ok: true };
}
