import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import OnboardingForms from "@/app/onboarding/onboarding-forms";
import { ChangeKinshipForm } from "@/components/familia/change-kinship-form";
import { CopyFamilyCodeButton } from "@/components/familia/copy-family-code-button";
import { Card, CardContent } from "@/components/ui/card";
import { ThemeToggle } from "@/components/theme-toggle";
import { APP_DISPLAY_NAME } from "@/lib/app-name";
import { familyKinshipLabel } from "@/lib/family-kinship";

export default async function FamiliaPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      familyId: true,
      role: true,
      familyKinship: true,
      family: { select: { name: true, code: true } },
    },
  });

  if (!user) redirect("/login");

  if (!user.familyId || !user.family) {
    return (
      <div className="relative flex min-h-0 flex-1 flex-col overflow-y-auto bg-background px-4 py-10 pb-16">
        <div className="absolute top-[max(1rem,env(safe-area-inset-top))] right-4 z-10">
          <ThemeToggle />
        </div>
        <div className="mx-auto mb-10 max-w-md text-center">
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">
            A tua família em {APP_DISPLAY_NAME}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Cria uma família nova ou pede acesso com o código que o administrador
            te enviou.
          </p>
        </div>
        <OnboardingForms />
      </div>
    );
  }

  const outgoing = await prisma.familyRequest.findMany({
    where: { userId: session.user.id, status: "pending" },
    include: { family: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
  });

  const isAdmin = user.role === "admin";

  return (
    <div className="mx-auto w-full max-w-lg space-y-6">
        <Card className="shadow-sm">
          <CardContent className="space-y-4 pt-6">
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                Nome da família
              </p>
              <p className="text-lg font-semibold text-foreground">
                {user.family.name}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                Permissão na app
              </p>
              <p className="text-sm text-foreground">
                {isAdmin ? "Administrador" : "Membro"}
              </p>
            </div>

            <div className="border-t border-border pt-4 space-y-3">
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Papel na família
                </p>
                <p className="text-sm font-medium text-foreground">
                  {familyKinshipLabel(user.familyKinship)}
                </p>
              </div>
              <ChangeKinshipForm currentKinship={user.familyKinship} />
            </div>

            {isAdmin && (
              <div className="border-t border-border pt-4">
                <div className="rounded-lg border border-border bg-muted/40 p-3">
                  <p className="text-xs font-medium text-muted-foreground">
                    Código para convidar adultos
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <code className="rounded-md bg-background px-2 py-1 font-mono text-base font-semibold tracking-wider">
                      {user.family.code}
                    </code>
                    <CopyFamilyCodeButton code={user.family.code} />
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Partilha este código. Quem o usar envia um pedido que podes
                    aprovar em Notificações.
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {outgoing.length > 0 && (
          <Card className="shadow-sm">
            <CardContent className="pt-6">
              <h2 className="text-sm font-semibold text-foreground">
                Pedidos que enviaste (outras famílias)
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                {outgoing.map((r) => (
                  <li
                    key={r.id}
                    className="rounded-lg border border-border bg-card px-3 py-2"
                  >
                    <span className="font-medium text-foreground">
                      {r.family.name}
                    </span>
                    <span className="block text-xs">
                      Aguarda aprovação do administrador.
                    </span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}

        <p className="text-center text-xs text-muted-foreground">
          Cada conta está ligada a uma família. Novos pedidos com código só
          antes de teres família atribuída.
        </p>
    </div>
  );
}
