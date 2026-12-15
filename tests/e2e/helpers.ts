import { expect, type Page } from "@playwright/test";

export const LEVELS = [
  { id: "beginner", name: "Iniciante" },
  { id: "intermediate", name: "Intermediário" },
  { id: "advanced", name: "Avançado" },
] as const;

/** Lê "Pergunta n de N" da barra de progresso. */
export async function readProgress(page: Page): Promise<{ current: number; total: number }> {
  const text = await page.getByText(/^Pergunta \d+ de \d+$/).textContent();
  const [, current, total] = text!.match(/Pergunta (\d+) de (\d+)/)!;
  return { current: Number(current), total: Number(total) };
}

export interface PlayStats {
  total: number;
  wrong: number;
}

/** Joga uma partida inteira respondendo com `pick(i)` e para na tela de resultado. */
export async function playGame(
  page: Page,
  pick: (i: number) => "Verdadeiro" | "Falso" = () => "Verdadeiro",
  onFeedback?: (i: number, wrong: boolean) => Promise<void>,
): Promise<PlayStats> {
  await expect(page.getByText(/^Pergunta 1 de \d+$/)).toBeVisible();
  const { total } = await readProgress(page);
  let wrong = 0;
  for (let i = 0; i < total; i++) {
    await expect(page.getByText(new RegExp(`^Pergunta ${i + 1} de ${total}$`))).toBeVisible();
    await page.getByRole("button", { name: pick(i), exact: true }).click();
    const verdict = page.getByText(/^(Correto!|Incorreto)$/);
    await expect(verdict).toBeVisible();
    const isWrong = (await verdict.textContent()) === "Incorreto";
    if (isWrong) wrong++;
    await onFeedback?.(i, isWrong);
    const next = page.getByRole("button", {
      name: i === total - 1 ? "Ver resultado" : "Próxima pergunta",
    });
    await expect(next).toBeFocused();
    await next.click();
  }
  await expect(page).toHaveURL(/\/resultado\/$/);
  return { total, wrong };
}

export async function startLevel(page: Page, name: string) {
  await page.goto("/");
  await page.getByRole("link", { name, exact: true }).click();
}
