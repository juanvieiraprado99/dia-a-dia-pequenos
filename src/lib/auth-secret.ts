/** Em produção exige `AUTH_SECRET` ou `NEXTAUTH_SECRET` no ambiente. */
export function resolveAuthSecret(): string | undefined {
  const fromEnv =
    process.env.AUTH_SECRET?.trim() || process.env.NEXTAUTH_SECRET?.trim();
  if (fromEnv) return fromEnv;
  if (process.env.NODE_ENV === "production") return undefined;
  return "criancar-dev-only-secret-nunca-use-em-producao";
}
