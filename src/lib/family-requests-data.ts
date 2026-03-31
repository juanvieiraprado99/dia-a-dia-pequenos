import type { FamilyKinship } from "../../generated/prisma/client";
import { prisma } from "@/lib/prisma";

export type PendingRequestRow = {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  requestedKinship: FamilyKinship | null;
};

export async function getPendingFamilyRequests(
  familyId: string
): Promise<PendingRequestRow[]> {
  const rows = await prisma.familyRequest.findMany({
    where: { familyId, status: "pending" },
    include: {
      user: { select: { name: true, email: true } },
    },
    orderBy: { createdAt: "asc" },
  });
  return rows.map((r) => ({
    id: r.id,
    name: r.user.name ?? r.user.email ?? "Adulto",
    email: r.user.email,
    createdAt: r.createdAt.toISOString(),
    requestedKinship: r.requestedKinship,
  }));
}
