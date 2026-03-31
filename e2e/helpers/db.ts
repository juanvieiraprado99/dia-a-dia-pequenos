import type { PrismaClient } from "../../generated/prisma/client";
import { createPrismaClient } from "../../src/lib/prisma";

let prisma: PrismaClient | null = null;

function getClient(): PrismaClient {
  if (!prisma) {
    prisma = createPrismaClient();
  }
  return prisma;
}

/** Código curto da família do utilizador (para fluxo de convite). Requer DATABASE_URL. */
export async function getFamilyCodeByUserEmail(
  email: string
): Promise<string | null> {
  const user = await getClient().user.findUnique({
    where: { email },
    select: { family: { select: { code: true } } },
  });
  return user?.family?.code ?? null;
}

export async function disconnectPrisma(): Promise<void> {
  if (prisma) {
    await prisma.$disconnect();
    prisma = null;
  }
}
