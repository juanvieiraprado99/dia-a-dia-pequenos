import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { ProtectedAppShell } from "@/components/layout/protected-app-shell";
import {
  getPendingFamilyRequests,
  type PendingRequestRow,
} from "@/lib/family-requests-data";

export default async function FamiliaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      familyId: true,
      role: true,
      name: true,
      email: true,
      family: { select: { name: true } },
    },
  });

  if (!user) redirect("/login");

  if (!user.familyId) {
    return <>{children}</>;
  }

  const familyName = user.family?.name ?? "Família";

  let pendingRequests: PendingRequestRow[] = [];
  if (user.role === "admin") {
    pendingRequests = await getPendingFamilyRequests(user.familyId);
  }

  const warningChildren = await prisma.child.findMany({
    where: { familyId: user.familyId },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  return (
    <ProtectedAppShell
      familyName={familyName}
      isAdmin={user.role === "admin"}
      pendingRequests={pendingRequests}
      warningChildren={warningChildren}
      userName={user.name}
      userEmail={user.email}
    >
      {children}
    </ProtectedAppShell>
  );
}
