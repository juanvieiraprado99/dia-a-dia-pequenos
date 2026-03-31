import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface User {
    familyId?: string | null;
    role?: string;
    /** Vínculo na família (enum `FamilyKinship` em Prisma). */
    familyKinship?: string;
  }

  interface Session {
    user: {
      id: string;
      familyId: string | null;
      role: string;
      familyKinship: string;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    familyId?: string | null;
    role?: string;
    familyKinship?: string;
  }
}
