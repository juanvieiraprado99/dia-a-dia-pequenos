import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { NewTaskForm } from "@/components/tasks/new-task-form";

export default async function NewTaskPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const familyId = session.user.familyId;
  if (!familyId) redirect("/familia");

  const childrenOptions = await prisma.child.findMany({
    where: { familyId },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  return (
    <div className="space-y-6 py-2">
      <Link
        href="/home"
        className="text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
      >
        ← Voltar ao início
      </Link>
      <div>
        <h2 className="text-xl font-semibold text-foreground">Nova tarefa</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Defina a rotina semanal e os pontos por conclusão.
        </p>
      </div>
      <NewTaskForm childrenOptions={childrenOptions} />
    </div>
  );
}
