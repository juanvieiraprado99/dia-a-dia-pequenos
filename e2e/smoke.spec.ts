import { test, expect } from "@playwright/test";

test.describe("smoke", () => {
  test("S1: /home sem sessão redireciona para login", async ({ page }) => {
    await page.goto("/home");
    await expect(page).toHaveURL(/\/login/);
  });

  test("S3: landing / mostra o nome da app e links de entrada", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "Dia a Dia dos Pequenos", level: 1 })
    ).toBeVisible();
    await expect(page.getByRole("link", { name: "Entrar" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Criar conta" })).toBeVisible();
  });
});
