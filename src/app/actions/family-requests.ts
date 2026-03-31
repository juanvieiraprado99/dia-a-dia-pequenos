"use server";

import { auth } from "@/lib/auth";
import { assertKinshipAvailableOnApprove } from "@/lib/family-kinship";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

async function requireAdminForFamily(
  familyId: string
): Promise<{ ok: true; userId: string } | { error: string }> {
  const session = await auth();
  if (!session?.user?.id) return { error: "Não autenticado" };
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { familyId: true, role: true },
  });
  if (!user?.familyId || user.familyId !== familyId || user.role !== "admin") {
    return { error: "Sem permissão" };
  }
  return { ok: true, userId: session.user.id };
}

export async function approveFamilyRequest(formData: FormData) {
  const requestId = formData.get("requestId") as string;
  if (!requestId) return { error: "Pedido inválido" };

  const req = await prisma.familyRequest.findUnique({
    where: { id: requestId },
    include: { user: { select: { id: true, familyId: true } } },
  });
  if (!req || req.status !== "pending") {
    return { error: "Pedido não encontrado ou já tratado" };
  }

  const kinshipToApply = req.requestedKinship;
  if (!kinshipToApply) {
    return {
      error:
        "Este pedido não tem papel na família definido. A pessoa deve enviar um novo pedido.",
    };
  }

  const gate = await requireAdminForFamily(req.familyId);
  if ("error" in gate) return { error: gate.error };

  if (req.user.familyId) {
    return { error: "Este utilizador já pertence a uma família" };
  }

  let approveError: string | undefined;
  try {
    await prisma.$transaction(async (tx) => {
      const slot = await assertKinshipAvailableOnApprove(
        tx,
        req.familyId,
        kinshipToApply
      );
      if ("error" in slot) {
        approveError = slot.error;
        return;
      }
      await tx.familyRequest.update({
        where: { id: requestId },
        data: { status: "approved" },
      });
      await tx.user.update({
        where: { id: req.userId },
        data: {
          familyId: req.familyId,
          role: "parent",
          familyKinship: kinshipToApply,
        },
      });
    });
  } catch {
    return { error: "Não foi possível aprovar" };
  }

  if (approveError) return { error: approveError };

  revalidatePath("/", "layout");
  return { ok: true as const };
}

export async function rejectFamilyRequest(formData: FormData) {
  const requestId = formData.get("requestId") as string;
  if (!requestId) return { error: "Pedido inválido" };

  const req = await prisma.familyRequest.findUnique({
    where: { id: requestId },
  });
  if (!req || req.status !== "pending") {
    return { error: "Pedido não encontrado ou já tratado" };
  }

  const gate = await requireAdminForFamily(req.familyId);
  if ("error" in gate) return { error: gate.error };

  await prisma.familyRequest.update({
    where: { id: requestId },
    data: { status: "rejected" },
  });

  revalidatePath("/", "layout");
  return { ok: true as const };
}
