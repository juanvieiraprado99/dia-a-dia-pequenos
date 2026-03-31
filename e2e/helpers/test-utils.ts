/** Senha forte comum aos testes E2E (conta descartável). */
export const E2E_PASSWORD = "E2E_Test_Pass_2026!";

export function uniqueEmail(prefix: string): string {
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
  return `${prefix}.${id}@e2e.criancar.local`;
}

const WEEK_LABELS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"] as const;

export function todayWeekdayLabel(): (typeof WEEK_LABELS)[number] {
  return WEEK_LABELS[new Date().getDay()];
}
