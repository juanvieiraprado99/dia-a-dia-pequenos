import { test, expect } from "@playwright/test";
import {
  addChild,
  completeFirstTaskMatching,
  createFamilyOnboarding,
  createTaskForToday,
  signup,
} from "./helpers/flows";
import { uniqueEmail } from "./helpers/test-utils";

test.describe("recompensas, painel e advertência", () => {
  test("E1 + E2 + F1 + F2: recompensa, resgate, ranking e advertência rápida", async ({
    page,
  }) => {
    const email = uniqueEmail("rewards");
    const childName = `Kid ${Date.now()}`;
    const taskTitle = `Pontos E2E ${Date.now()}`;
    const rewardTitle = `Recompensa E2E ${Date.now()}`;

    await signup(page, "E2E Rewards", email);
    await createFamilyOnboarding(page, `Fam Rewards ${Date.now()}`);
    await addChild(page, childName, "6");
    await createTaskForToday(page, childName, taskTitle, "50");
    await completeFirstTaskMatching(page, taskTitle);

    await page.goto("/rewards");
    await page.locator("#reward-title").fill(rewardTitle);
    await page.locator("#reward-cost").fill("20");
    await page.getByRole("button", { name: "Adicionar recompensa" }).click();
    await expect(page.getByText(rewardTitle, { exact: true })).toBeVisible({
      timeout: 15_000,
    });

    const rewardCard = page.locator("li").filter({ hasText: rewardTitle });
    await rewardCard
      .getByLabel("Resgatar para")
      .selectOption({ label: `${childName} (50 pts)` });
    await rewardCard.getByRole("button", { name: "Resgatar" }).click();
    await expect(rewardCard.getByRole("button", { name: "Resgatar" })).toBeVisible({
      timeout: 20_000,
    });
    await expect(rewardCard.getByRole("alert")).toHaveCount(0);

    await page.goto("/children");
    await expect(
      page.locator("li").filter({ hasText: childName }).getByText("30 pontos")
    ).toBeVisible({ timeout: 15_000 });

    await page
      .getByRole("navigation", { name: "Navegação principal" })
      .getByRole("link", { name: "Painel" })
      .click();
    await expect(page).toHaveURL(/\/dashboard/);
    await expect(
      page.getByRole("heading", { name: "Resumo da semana" })
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Ranking da família" })
    ).toBeVisible();
    await expect(
      page.getByRole("list", { name: "Ranking por pontos" })
    ).toContainText(childName);

    await page.getByRole("button", { name: "Advertência rápida" }).click();
    await expect(
      page.getByRole("dialog", { name: "Advertência rápida" })
    ).toBeVisible();
    await page.getByLabel("Criança").selectOption({ label: childName });
    await page
      .getByLabel("Motivo")
      .fill("Comportamento de teste automatizado");
    await page.getByRole("button", { name: "Registar advertência" }).click();
    await expect(
      page.getByText("Advertência registada. Os pontos foram atualizados.")
    ).toBeVisible({ timeout: 15_000 });
  });
});
