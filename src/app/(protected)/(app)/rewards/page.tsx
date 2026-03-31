import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { AddRewardForm } from "@/components/rewards/add-reward-form";
import { RewardRedeemForm } from "@/components/rewards/reward-redeem-form";

export default async function RewardsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const familyId = session.user.familyId;
  if (!familyId) redirect("/familia");

  const [rewards, children] = await Promise.all([
    prisma.reward.findMany({
      where: { familyId },
      orderBy: { createdAt: "desc" },
      select: { id: true, title: true, cost: true },
    }),
    prisma.child.findMany({
      where: { familyId },
      orderBy: { name: "asc" },
      select: { id: true, name: true, points: true },
    }),
  ]);

  return (
    <div className="space-y-8 py-2">
      <AddRewardForm formKey={rewards.length} />

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-foreground">
          Catálogo de recompensas
        </h2>
        {rewards.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border bg-muted/30 px-4 py-8 text-center text-sm text-muted-foreground">
            Ainda não há recompensas. Crie a primeira acima para os miúdos
            poderem resgatar com os pontos.
          </p>
        ) : (
          <ul className="space-y-3">
            {rewards.map((r) => (
              <li
                key={r.id}
                className="rounded-xl border border-border bg-card p-4 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-medium text-foreground">{r.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {r.cost} {r.cost === 1 ? "ponto" : "pontos"}
                    </p>
                  </div>
                </div>
                <RewardRedeemForm
                  rewardId={r.id}
                  cost={r.cost}
                  childrenOptions={children}
                />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
