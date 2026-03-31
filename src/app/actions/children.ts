"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export type AddChildState = { error?: string } | undefined;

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

export async function addChildAction(
  _prev: AddChildState,
  formData: FormData
): Promise<AddChildState> {
  const gate = await requireFamilyId();
  if ("error" in gate) return { error: gate.error };

  const name = (formData.get("name") as string)?.trim();
  const ageRaw = formData.get("age") as string;
  const age = Number.parseInt(ageRaw, 10);

  if (!name || name.length < 2) {
    return { error: "Nome deve ter pelo menos 2 caracteres" };
  }
  if (!Number.isFinite(age) || age < 0 || age > 18) {
    return { error: "Idade deve ser entre 0 e 18 anos" };
  }

  await prisma.child.create({
    data: {
      familyId: gate.familyId,
      name,
      age,
    },
  });

  revalidatePath("/children");
  return undefined;
}

export type UpdateChildState = { error?: string; ok?: true } | undefined;

function parseAvatarUrl(raw: string | undefined): string | null | "invalid" {
  const s = raw?.trim() ?? "";
  if (!s) return null;
  try {
    const u = new URL(s);
    if (u.protocol !== "http:" && u.protocol !== "https:") return "invalid";
    return u.href;
  } catch {
    return "invalid";
  }
}

export async function updateChildAction(
  _prev: UpdateChildState,
  formData: FormData
): Promise<UpdateChildState> {
  const gate = await requireFamilyId();
  if ("error" in gate) return { error: gate.error };

  const childId = formData.get("childId") as string;
  const name = (formData.get("name") as string)?.trim();
  const ageRaw = formData.get("age") as string;
  const age = Number.parseInt(ageRaw, 10);
  const avatarRaw = formData.get("avatarUrl") as string | null;

  if (!childId) return { error: "Criança em falta" };
  if (!name || name.length < 2) {
    return { error: "Nome deve ter pelo menos 2 caracteres" };
  }
  if (!Number.isFinite(age) || age < 0 || age > 18) {
    return { error: "Idade deve ser entre 0 e 18 anos" };
  }

  const avatarParsed = parseAvatarUrl(avatarRaw ?? undefined);
  if (avatarParsed === "invalid") {
    return { error: "URL da foto inválida (use http ou https)" };
  }

  const child = await prisma.child.findFirst({
    where: { id: childId, familyId: gate.familyId },
    select: { id: true },
  });
  if (!child) return { error: "Criança não encontrada" };

  await prisma.child.update({
    where: { id: child.id },
    data: {
      name,
      age,
      avatarUrl: avatarParsed,
    },
  });

  revalidatePath("/children");
  revalidatePath(`/children/${child.id}`);
  return { ok: true };
}
