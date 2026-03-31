import { test, expect } from "@playwright/test";
import { createFamilyOnboarding, signup } from "./helpers/flows";
import {
  disconnectPrisma,
  getFamilyCodeByUserEmail,
} from "./helpers/db";
import { uniqueEmail } from "./helpers/test-utils";

test.describe("convite e aprovação de família", () => {
  test.beforeEach(() => {
    test.skip(
      !process.env.DATABASE_URL,
      "Defina DATABASE_URL (ex.: no .env) para o servidor Next e os testes."
    );
  });

  test.afterAll(async () => {
    await disconnectPrisma();
  });

  test("B1 + B2: pedido de entrada e admin aprova", async ({ browser }) => {

    const adminEmail = uniqueEmail("admin-invite");
    const memberEmail = uniqueEmail("member-invite");
    const familyName = `Família Convite ${Date.now()}`;

    const adminCtx = await browser.newContext();
    const adminPage = await adminCtx.newPage();
    await signup(adminPage, "E2E Admin Convite", adminEmail);
    await createFamilyOnboarding(adminPage, familyName);

    const code = await getFamilyCodeByUserEmail(adminEmail);
    expect(code).toBeTruthy();

    const memberCtx = await browser.newContext();
    const memberPage = await memberCtx.newPage();
    await signup(memberPage, "E2E Membro", memberEmail);
    await memberPage.getByPlaceholder("Código da família").fill(code!);
    await memberPage.getByRole("button", { name: "Pedir para entrar" }).click();
    await expect(
      memberPage.getByText(/Pedido enviado para/i)
    ).toBeVisible({ timeout: 15_000 });

    await adminPage.goto("/home");
    await adminPage.reload();
    await adminPage
      .getByRole("button", {
        name: /Notificações/,
      })
      .click();
    await expect(
      adminPage.getByRole("dialog", { name: "Pedidos para entrar" })
    ).toBeVisible();
    await adminPage.getByRole("button", { name: "Aprovar" }).click();
    await expect(
      adminPage.getByRole("dialog", { name: "Pedidos para entrar" })
    ).toBeHidden({ timeout: 15_000 });

    await memberPage.goto("/home");
    await expect(memberPage).toHaveURL(/\/home/, { timeout: 20_000 });
    await expect(
      memberPage.getByRole("navigation", { name: "Navegação principal" })
    ).toBeVisible();

    await memberCtx.close();
    await adminCtx.close();
  });

  test("N2: código de família inválido mostra erro", async ({ page }) => {
    const email = uniqueEmail("n2-join");
    await signup(page, "E2E N2", email);
    await page.getByPlaceholder("Código da família").fill("ZZZZZZZZ");
    await page.getByRole("button", { name: "Pedir para entrar" }).click();
    await expect(
      page.getByText(/Código não encontrado/i)
    ).toBeVisible({ timeout: 10_000 });
  });
});
