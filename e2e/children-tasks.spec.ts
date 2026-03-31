import { test, expect } from "@playwright/test";
import {
  addChild,
  completeFirstTaskMatching,
  createFamilyOnboarding,
  createTaskForToday,
  signup,
} from "./helpers/flows";
import { uniqueEmail } from "./helpers/test-utils";

test.describe("filhos e tarefas", () => {
  test("C2: navegação para Filhos na bottom nav", async ({ page }) => {
    const email = uniqueEmail("c2");
    await signup(page, "E2E C2", email);
    await createFamilyOnboarding(page, `Família C2 ${Date.now()}`);
    const filhosLink = page
      .getByRole("navigation", { name: "Navegação principal" })
      .locator('a[href="/children"]');
    await expect(filhosLink).toBeVisible();
    await Promise.all([
      page.waitForURL(/\/children/, { timeout: 20_000 }),
      filhosLink.click(),
    ]);
    await expect(page).toHaveURL(/\/children/);
  });

  test("C1 + D1 + D2: adicionar filho, criar tarefa no dia atual e concluir na home", async ({
    page,
  }) => {
    const email = uniqueEmail("routine");
    const childName = `Miúdo ${Date.now()}`;
    const taskTitle = `Tarefa E2E ${Date.now()}`;

    await signup(page, "E2E Rotina", email);
    await createFamilyOnboarding(page, `Família Rotina ${Date.now()}`);
    await addChild(page, childName, "8");
    await createTaskForToday(page, childName, taskTitle, "10");
    await completeFirstTaskMatching(page, taskTitle);
  });
});
