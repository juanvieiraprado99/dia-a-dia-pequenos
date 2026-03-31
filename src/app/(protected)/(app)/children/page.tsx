import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AddChildForm } from "@/components/children/add-child-form";
import { ChildAvatar } from "@/components/children/child-avatar";

export default async function ChildrenPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const familyId = session.user.familyId;
  if (!familyId) redirect("/familia");

  const children = await prisma.child.findMany({
    where: { familyId },
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      age: true,
      points: true,
      avatarUrl: true,
    },
  });

  return (
    <div className="space-y-8 py-2">
      <AddChildForm formKey={children.length} />

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-foreground">
          Crianças da família
        </h2>
        {children.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border bg-muted/30 px-4 py-8 text-center text-sm text-muted-foreground">
            Ainda não há crianças registadas. Adicione a primeira acima.
          </p>
        ) : (
          <ul className="space-y-2">
            {children.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/children/${c.id}`}
                  className="flex items-center gap-3 rounded-xl border border-border bg-card p-3 shadow-sm transition-colors hover:bg-muted/40"
                >
                  <ChildAvatar name={c.name} avatarUrl={c.avatarUrl} />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-foreground">{c.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {c.age} {c.age === 1 ? "ano" : "anos"} · {c.points}{" "}
                      pontos
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
