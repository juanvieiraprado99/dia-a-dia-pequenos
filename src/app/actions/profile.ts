"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";

export type UpdateProfileState = {
  error?: string;
  success?: string;
};

export async function updateProfileAction(
  _prevState: UpdateProfileState | undefined,
  formData: FormData
): Promise<UpdateProfileState> {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "Usuário não autenticado" };
  }

  const name = formData.get("name") as string;
  const email = formData.get("email") as string;

  if (!name || !email) {
    return { error: "Preencha todos os campos obrigatórios" };
  }

  // Verificar se o email já está em uso por outro usuário
  const existingUser = await prisma.user.findFirst({
    where: {
      email,
      NOT: { id: session.user.id },
    },
  });

  if (existingUser) {
    return { error: "E-mail já está em uso" };
  }

  await prisma.user.update({
    where: { id: session.user.id },
    data: {
      name,
      email,
    },
  });

  revalidatePath("/settings");
  return { success: "Perfil atualizado com sucesso" };
}

export type UpdatePasswordState = {
  error?: string;
  success?: string;
};

export async function updatePasswordAction(
  _prevState: UpdatePasswordState | undefined,
  formData: FormData
): Promise<UpdatePasswordState> {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "Usuário não autenticado" };
  }

  const currentPassword = formData.get("currentPassword") as string;
  const newPassword = formData.get("newPassword") as string;
  const confirmPassword = formData.get("confirmPassword") as string;

  if (!currentPassword || !newPassword || !confirmPassword) {
    return { error: "Preencha todos os campos" };
  }

  if (newPassword !== confirmPassword) {
    return { error: "As senhas não conferem" };
  }

  if (newPassword.length < 6) {
    return { error: "A nova senha deve ter pelo menos 6 caracteres" };
  }

  // Buscar usuário atual para verificar senha
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
  });

  if (!user?.password) {
    return { error: "Conta não possui senha configurada" };
  }

  // Verificar senha atual
  const isValidPassword = await bcrypt.compare(currentPassword, user.password);
  if (!isValidPassword) {
    return { error: "Senha atual incorreta" };
  }

  // Atualizar senha
  const hashedPassword = await bcrypt.hash(newPassword, 10);
  await prisma.user.update({
    where: { id: session.user.id },
    data: { password: hashedPassword },
  });

  return { success: "Senha alterada com sucesso" };
}
