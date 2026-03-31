import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth.config";
import { resolveAuthSecret } from "@/lib/auth-secret";

export default NextAuth({
  ...authConfig,
  secret: resolveAuthSecret(),
}).auth;

export const config = {
  // Ignora API, ficheiros Next, estáticos públicos (manifest/ícones não podem passar por auth — senão o browser recebe HTML e o PWA acusa "Syntax error" no manifest).
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|manifest\\.json|icons/).*)",
  ],
};
