import { EditChildForm } from "@/components/children/edit-child-form";
import { ChildHistorySection } from "@/components/children/child-history-section";
import { ChildAvatar } from "@/components/children/child-avatar";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

const PAGE_SIZE = 10;

export default async function ChildDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ childId: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const familyId = session.user.familyId;
  if (!familyId) redirect("/familia");

  const { childId } = await params;
  const { page: pageRaw } = await searchParams;

  const child = await prisma.child.findFirst({
    where: { id: childId, familyId },
    select: {
      id: true,
      name: true,
      age: true,
      avatarUrl: true,
      points: true,
    },
  });
  if (!child) notFound();

  const totalCount = await prisma.pointLog.count({
    where: { childId: child.id },
  });
  const totalPages =
    totalCount === 0 ? 0 : Math.ceil(totalCount / PAGE_SIZE);
  const requestedPage = Number.parseInt(pageRaw ?? "1", 10);
  const page =
    totalPages === 0
      ? 1
      : Math.min(
          Math.max(1, Number.isFinite(requestedPage) ? requestedPage : 1),
          totalPages
        );

  const rows = await prisma.pointLog.findMany({
    where: { childId: child.id },
    orderBy: { createdAt: "desc" },
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
    select: {
      id: true,
      createdAt: true,
      reason: true,
      amount: true,
    },
  });

  return (
    <div className="space-y-8 py-2">
      <div>
        <Link
          href="/children"
          className="text-sm text-muted-foreground hover:underline"
        >
          ← Voltar aos filhos
        </Link>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <ChildAvatar
          name={child.name}
          avatarUrl={child.avatarUrl}
          className="size-16 text-lg"
        />
        <div className="min-w-0">
          <h1 className="text-xl font-semibold text-foreground">{child.name}</h1>
          <p className="text-sm text-muted-foreground">
            {child.age} {child.age === 1 ? "ano" : "anos"} · {child.points}{" "}
            pontos
          </p>
        </div>
      </div>

      <EditChildForm
        childId={child.id}
        defaultName={child.name}
        defaultAge={child.age}
        defaultAvatarUrl={child.avatarUrl}
      />

      <ChildHistorySection
        childId={child.id}
        rows={rows}
        page={page}
        totalPages={totalPages}
        totalCount={totalCount}
        pageSize={PAGE_SIZE}
      />
    </div>
  );
}
