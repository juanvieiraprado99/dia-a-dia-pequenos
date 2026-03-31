import dotenv from "dotenv";

dotenv.config({ path: ".env" });
dotenv.config({ path: ".env.local", override: true });

/**
 * Falha cedo com mensagem clara se a BD não estiver configurada.
 * O servidor levantado pelo Playwright herda process.env após dotenv em playwright.config.ts.
 */
export default async function globalSetup(): Promise<void> {
  if (!process.env.DATABASE_URL?.trim()) {
    throw new Error(
      "E2E: defina DATABASE_URL em `.env` ou `.env.local` na raiz do projeto. " +
        "O Playwright carrega estes ficheiros antes de subir o Next. " +
        "Se reutilizar um `npm run dev` manual sem DATABASE_URL, os testes falham com erro de Prisma."
    );
  }
}
