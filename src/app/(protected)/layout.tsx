import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

/** Sessão obrigatória; rotas com família obrigatória ficam em `(app)/layout.tsx`. */
export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  return children;
}
