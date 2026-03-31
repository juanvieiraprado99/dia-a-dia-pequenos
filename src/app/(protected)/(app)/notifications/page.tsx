import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { getPendingFamilyRequests } from "@/lib/family-requests-data";
import { PendingRequestsList } from "@/components/layout/pending-requests-list";

export default async function NotificationsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { familyId: true, role: true },
  });

  if (!user?.familyId) redirect("/familia");
  if (user.role !== "admin") redirect("/home");

  const requests = await getPendingFamilyRequests(user.familyId);

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Pedidos de adultos para se juntar à família.
      </p>
      <PendingRequestsList requests={requests} />
    </div>
  );
}
