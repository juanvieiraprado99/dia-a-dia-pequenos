"use server";

import { auth } from "@/lib/auth";
import {
  assertKinshipAvailableForJoinRequest,
  parseFamilyKinship,
} from "@/lib/family-kinship";
import { prisma } from "@/lib/prisma";
import { Prisma } from "../../../generated/prisma/client";
import { customAlphabet } from "nanoid";
import { redirect } from "next/navigation";

const familyCode = customAlphabet("23456789ABCDEFGHJKLMNPQRSTUVWXYZ", 8);

export type OnboardingState = { error?: string; success?: string } | undefined;

async function requireUserWithoutFamily() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, familyId: true },
  });
  if (!user) redirect("/login");
  if (user.familyId) redirect("/home");
  return user.id;
}

export async function createFamilyAction(
  _prev: OnboardingState,
  formData: FormData
): Promise<OnboardingState> {
  const userId = await requireUserWithoutFamily();
  const name = (formData.get("familyName") as string)?.trim();
  if (!name) return { error: "Informe o nome da família" };

  const kinship = parseFamilyKinship(formData.get("familyKinship"));
  if (!kinship) return { error: "Escolhe o teu papel na família" };

  let code = familyCode();
  let created = false;
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      await prisma.$transaction(async (tx) => {
        const family = await tx.family.create({
          data: { name, code },
        });
        await tx.user.update({
          where: { id: userId },
          data: {
            familyId: family.id,
            role: "admin",
            familyKinship: kinship,
          },
        });
      });
      created = true;
      break;
    } catch (e) {
      if (
        e instanceof Prisma.PrismaClientKnownRequestError &&
        e.code === "P2002"
      ) {
        code = familyCode();
        continue;
      }
      throw e;
    }
  }
  if (created) redirect("/home");
  return { error: "Não foi possível gerar um código único. Tente novamente." };
}

export async function requestJoinFamilyAction(
  _prev: OnboardingState,
  formData: FormData
): Promise<OnboardingState> {
  const userId = await requireUserWithoutFamily();
  const raw = (formData.get("familyCode") as string)?.trim().toUpperCase();
  if (!raw) return { error: "Informe o código da família" };

  const kinship = parseFamilyKinship(formData.get("requestedKinship"));
  if (!kinship) return { error: "Escolhe o teu papel na família" };

  const family = await prisma.family.findUnique({
    where: { code: raw },
    select: { id: true, name: true },
  });
  if (!family) return { error: "Código não encontrado. Confira com quem criou a família." };

  const existing = await prisma.familyRequest.findFirst({
    where: {
      familyId: family.id,
      userId,
      status: "pending",
    },
  });
  if (existing) {
    return {
      success: `Você já tem um pedido pendente para a família "${family.name}". Aguarde a aprovação.`,
    };
  }

  let slotError: string | undefined;
  await prisma.$transaction(async (tx) => {
    const slot = await assertKinshipAvailableForJoinRequest(
      tx,
      family.id,
      kinship
    );
    if ("error" in slot) {
      slotError = slot.error;
      return;
    }
    await tx.familyRequest.create({
      data: {
        familyId: family.id,
        userId,
        status: "pending",
        requestedKinship: kinship,
      },
    });
  });

  if (slotError) return { error: slotError };

  return {
    success: `Pedido enviado para "${family.name}". Quando o administrador aprovar, você poderá acessar o app.`,
  };
}
