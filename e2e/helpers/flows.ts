import type { Page } from "@playwright/test";
import { expect } from "@playwright/test";
import { E2E_PASSWORD, todayWeekdayLabel } from "./test-utils";

export async function signup(page: Page, name: string, email: string): Promise<void> {
  await page.goto("/signup");
  await page.getByPlaceholder("Seu nome").fill(name);
  await page.getByPlaceholder("Seu e-mail").fill(email);
  await page.getByPlaceholder("Crie uma senha").fill(E2E_PASSWORD);
  await page.getByRole("button", { name: "Criar Conta" }).click();
  await page.waitForURL(/\/onboarding/, {
    timeout: 60_000,
    waitUntil: "domcontentloaded",
  });
}

export async function createFamilyOnboarding(
  page: Page,
  familyName: string
): Promise<void> {
  await page
    .getByPlaceholder("Nome da família (ex: Família Silva)")
    .fill(familyName);
  await page.getByRole("button", { name: "Criar família" }).click();
  await page.waitForURL(/\/home/, {
    timeout: 60_000,
    waitUntil: "domcontentloaded",
  });
}

export async function login(page: Page, email: string): Promise<void> {
  await page.goto("/login");
  await page.getByPlaceholder("Seu e-mail").fill(email);
  await page.getByPlaceholder("Sua senha").fill(E2E_PASSWORD);
  await page.getByRole("button", { name: "Entrar na Família" }).click();
  await page.waitForURL(/\/home/, {
    timeout: 60_000,
    waitUntil: "domcontentloaded",
  });
}

export async function addChild(
  page: Page,
  childName: string,
  age: string
): Promise<void> {
  await page.goto("/children");
  await page.locator("#child-name").fill(childName);
  await page.locator("#child-age").fill(age);
  await page.getByRole("button", { name: "Adicionar filho" }).click();
  await expect(page.getByText(childName).first()).toBeVisible({
    timeout: 15_000,
  });
}

export async function createTaskForToday(
  page: Page,
  childName: string,
  title: string,
  points: string
): Promise<void> {
  await page.goto("/home");
  await page.getByRole("link", { name: "Nova tarefa" }).click();
  await page.waitForURL(/\/tasks\/new/);
  await page.getByLabel("Criança").selectOption({ label: childName });
  await page.getByLabel("Nome da tarefa").fill(title);
  await page.getByLabel("Pontos").fill(points);
  const day = todayWeekdayLabel();
  await page.getByRole("checkbox", { name: day }).check();
  await page.getByRole("button", { name: "Criar tarefa(s)" }).click();
  await page.waitForURL(/\/home/, {
    timeout: 60_000,
    waitUntil: "domcontentloaded",
  });
}

export async function completeFirstTaskMatching(
  page: Page,
  titleSubstring: string
): Promise<void> {
  await page.goto("/home");
  const list = page.getByRole("list", { name: "Tarefas do dia" });
  const item = list.locator("li").filter({ hasText: titleSubstring }).first();
  await expect(item).toBeVisible({ timeout: 15_000 });
  await item.getByRole("button", { name: /Concluir/ }).click();
  await expect(item.getByText("Concluída")).toBeVisible({ timeout: 15_000 });
}
