import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { SettingsForm } from "@/components/settings/settings-form";

export default async function SettingsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      name: true,
      email: true,
    },
  });

  return (
    <div className="space-y-6 py-2">
      <SettingsForm
        initialName={user?.name ?? null}
        initialEmail={user?.email ?? null}
      />
    </div>
  );
}
