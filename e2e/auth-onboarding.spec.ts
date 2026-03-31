import { test, expect } from "@playwright/test";
import {
  createFamilyOnboarding,
  login,
  signup,
} from "./helpers/flows";
import { uniqueEmail } from "./helpers/test-utils";

test.describe("auth e onboarding", () => {
  test("A1: signup, criar família e chegar à home com navegação", async ({
    page,
  }) => {
    const email = uniqueEmail("a1");
    await signup(page, "E2E Admin", email);
    await createFamilyOnboarding(page, `Família E2E ${Date.now()}`);
    await expect(page).toHaveURL(/\/home/);
    await expect(
      page.getByRole("navigation", { name: "Navegação principal" })
    ).toBeVisible();
    await expect(page.getByRole("link", { name: "Início" })).toBeVisible();
  });

  test("A2: login após registo acede à home", async ({ browser }) => {
    const email = uniqueEmail("a2");
    const context = await browser.newContext();
    const page = await context.newPage();
    await signup(page, "E2E User A2", email);
    await createFamilyOnboarding(page, `Família A2 ${Date.now()}`);
    await context.close();

    const ctx2 = await browser.newContext();
    const p2 = await ctx2.newPage();
    await login(p2, email);
    await expect(p2).toHaveURL(/\/home/);
    await ctx2.close();
  });

  test("S2: utilizador autenticado em /login vai para /home", async ({
    browser,
  }) => {
    const email = uniqueEmail("s2");
    const context = await browser.newContext();
    const page = await context.newPage();
    await signup(page, "E2E S2", email);
    await createFamilyOnboarding(page, `Família S2 ${Date.now()}`);
    await page.goto("/login");
    await expect(page).toHaveURL(/\/home/);
    await context.close();
  });

  test("N1: login com senha errada mostra erro", async ({ page }) => {
    const email = uniqueEmail("n1");
    const contextPage = page;
    await signup(contextPage, "E2E N1", email);
    await createFamilyOnboarding(
      contextPage,
      `Família N1 ${Date.now()}`
    );
    await page.context().clearCookies();
    await page.goto("/login");
    await page.getByPlaceholder("Seu e-mail").fill(email);
    await page.getByPlaceholder("Sua senha").fill("SenhaErrada123!");
    await page.getByRole("button", { name: "Entrar na Família" }).click();
    await expect(page.getByText("Credenciais inválidas")).toBeVisible({
      timeout: 10_000,
    });
  });
});
