import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { PointsRanking } from "@/components/dashboard/points-ranking";
import { FamilyWeekChart } from "@/components/dashboard/family-week-chart";
import {
  getFamilyDashboardWeekRows,
  weekAnchorFromSearchParam,
} from "@/lib/dashboard-family-stats";
import {
  formatWeekMonthHeadingPt,
  startOfWeekMonday,
  toDateKey,
} from "@/lib/dates";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ semana?: string }>;
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const familyId = session.user.familyId;
  if (!familyId) redirect("/familia");

  const { semana } = await searchParams;
  const weekAnchor = weekAnchorFromSearchParam(semana);
  const weekMonday = startOfWeekMonday(weekAnchor);
  const weekMondayKey = toDateKey(weekMonday);
  const weekHeading = formatWeekMonthHeadingPt(weekMonday);

  const [children, weekRows] = await Promise.all([
    prisma.child.findMany({
      where: { familyId },
      orderBy: [{ points: "desc" }, { name: "asc" }],
      select: { id: true, name: true, points: true },
    }),
    getFamilyDashboardWeekRows(familyId, weekAnchor),
  ]);

  return (
    <div className="space-y-6 py-2">
      <section className="space-y-2" aria-labelledby="dashboard-ranking-heading">
        <h2
          id="dashboard-ranking-heading"
          className="text-base font-semibold text-foreground"
        >
          Ranking da família
        </h2>
        <p className="text-sm text-muted-foreground">
          Ordenado por pontos (maior primeiro). A barra compara cada criança com
          quem tem mais pontos.
        </p>
        <PointsRanking rows={children} />
      </section>

      <section className="space-y-2" aria-labelledby="dashboard-week-heading">
        <h2
          id="dashboard-week-heading"
          className="text-base font-semibold text-foreground"
        >
          Resumo da semana
        </h2>
        <p className="text-sm text-muted-foreground">
          Tarefas concluídas e advertências por filho (segunda a domingo). Os
          pontos totais estão no ranking acima. Período: {weekHeading}. Use os
          controlos abaixo para mudar a semana.
        </p>
        <FamilyWeekChart rows={weekRows} weekMondayKey={weekMondayKey} />
      </section>
    </div>
  );
}
