import type { FamilyKinship, Prisma } from "../../generated/prisma/client";

/** Valores do enum Prisma `FamilyKinship` (vínculo na família; distinto de `User.role` admin/parent). */
export const FAMILY_KINSHIP_VALUES = [
  "pai",
  "mae",
  "vo",
  "va",
  "outro",
] as const satisfies readonly FamilyKinship[];

export type FamilyKinshipValue = (typeof FAMILY_KINSHIP_VALUES)[number];

const LABELS_PT: Record<FamilyKinship, string> = {
  pai: "Pai",
  mae: "Mãe",
  vo: "Vô",
  va: "Vó",
  outro: "Outro",
};

export function familyKinshipLabel(k: FamilyKinship): string {
  return LABELS_PT[k];
}

export function parseFamilyKinship(raw: unknown): FamilyKinship | null {
  if (typeof raw !== "string") return null;
  return FAMILY_KINSHIP_VALUES.includes(raw as FamilyKinshipValue)
    ? (raw as FamilyKinship)
    : null;
}

const LIMITED: FamilyKinship[] = ["pai", "mae"];

export function isLimitedKinship(k: FamilyKinship): boolean {
  return LIMITED.includes(k);
}

type Tx = Prisma.TransactionClient;

/** Membros já na família com o mesmo vínculo (exclui um utilizador, p.ex. em atualização). */
export async function countFamilyMembersWithKinship(
  tx: Tx,
  familyId: string,
  kinship: FamilyKinship,
  excludeUserId?: string
): Promise<number> {
  return tx.user.count({
    where: {
      familyId,
      familyKinship: kinship,
      ...(excludeUserId ? { id: { not: excludeUserId } } : {}),
    },
  });
}

/** Pedidos pendentes com o mesmo vínculo pedido. */
export async function countPendingRequestsWithKinship(
  tx: Tx,
  familyId: string,
  kinship: FamilyKinship
): Promise<number> {
  if (!isLimitedKinship(kinship)) return 0;
  return tx.familyRequest.count({
    where: {
      familyId,
      status: "pending",
      requestedKinship: kinship,
    },
  });
}

/** Antes de criar um pedido de entrada: lugar livre para pai/mãe? */
export async function assertKinshipAvailableForJoinRequest(
  tx: Tx,
  familyId: string,
  kinship: FamilyKinship
): Promise<{ ok: true } | { error: string }> {
  if (!isLimitedKinship(kinship)) return { ok: true };
  const members = await countFamilyMembersWithKinship(tx, familyId, kinship);
  if (members > 0) {
    return {
      error:
        kinship === "pai"
          ? "Já existe um pai nesta família."
          : "Já existe uma mãe nesta família.",
    };
  }
  const pending = await countPendingRequestsWithKinship(tx, familyId, kinship);
  if (pending > 0) {
    return {
      error:
        kinship === "pai"
          ? "Já há um pedido pendente para o papel de pai nesta família."
          : "Já há um pedido pendente para o papel de mãe nesta família.",
    };
  }
  return { ok: true };
}

/** Ao aprovar: só conta quem já é membro (pedidos pendentes não impedem a aprovação). */
export async function assertKinshipAvailableOnApprove(
  tx: Tx,
  familyId: string,
  kinship: FamilyKinship
): Promise<{ ok: true } | { error: string }> {
  if (!isLimitedKinship(kinship)) return { ok: true };
  const members = await countFamilyMembersWithKinship(tx, familyId, kinship);
  if (members > 0) {
    return {
      error:
        kinship === "pai"
          ? "Já existe um pai nesta família. Recusa o pedido ou peça outro vínculo."
          : "Já existe uma mãe nesta família. Recusa o pedido ou peça outro vínculo.",
    };
  }
  return { ok: true };
}

/** Utilizador já na família a mudar de vínculo. */
export async function assertKinshipAvailableForUserUpdate(
  tx: Tx,
  familyId: string,
  kinship: FamilyKinship,
  userId: string
): Promise<{ ok: true } | { error: string }> {
  if (!isLimitedKinship(kinship)) return { ok: true };
  const members = await countFamilyMembersWithKinship(
    tx,
    familyId,
    kinship,
    userId
  );
  if (members > 0) {
    return {
      error:
        kinship === "pai"
          ? "Já existe um pai nesta família."
          : "Já existe uma mãe nesta família.",
    };
  }
  const pending = await countPendingRequestsWithKinship(tx, familyId, kinship);
  if (pending > 0) {
    return {
      error:
        kinship === "pai"
          ? "Há um pedido pendente para o papel de pai; aguarde ou peça ao administrador para recusar."
          : "Há um pedido pendente para o papel de mãe; aguarde ou peça ao administrador para recusar.",
    };
  }
  return { ok: true };
}
