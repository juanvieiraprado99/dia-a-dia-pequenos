import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/prisma";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { authConfig } from "./auth.config";
import { resolveAuthSecret } from "./auth-secret";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  secret: resolveAuthSecret(),
  // Cliente em `generated/prisma`; tipos do adapter esperam o pacote default.
  adapter: PrismaAdapter(prisma as never),
  session: { strategy: "jwt" },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Senha", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email as string },
        });

        if (!user || !user.password) {
          return null;
        }

        const isPasswordValid = await bcrypt.compare(
          credentials.password as string,
          user.password
        );

        if (!isPasswordValid) {
          return null;
        }

        return {
          id: user.id,
          email: user.email ?? undefined,
          name: user.name ?? undefined,
          familyId: user.familyId,
          role: user.role,
          familyKinship: user.familyKinship,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.familyId = user.familyId ?? null;
        token.role = user.role ?? "parent";
        token.familyKinship = user.familyKinship ?? "outro";
      }
      const uid = ((token.id as string | undefined) ?? token.sub) as
        | string
        | undefined;
      if (uid) {
        const dbUser = await prisma.user.findUnique({
          where: { id: uid },
          select: { familyId: true, role: true, familyKinship: true },
        });
        if (dbUser) {
          token.familyId = dbUser.familyId;
          token.role = dbUser.role;
          token.familyKinship = dbUser.familyKinship;
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        const id = (token.id as string | undefined) ?? token.sub;
        if (id) session.user.id = id;
        session.user.familyId = (token.familyId as string | null) ?? null;
        session.user.role = (token.role as string) ?? "parent";
        session.user.familyKinship =
          (token.familyKinship as string) ?? "outro";
      }
      return session;
    },
  },
});
