import { expect, test } from "@playwright/test";
import { playGame, startLevel } from "./helpers";

test("salvar com nickname, recorde na Home e nickname pré-preenchido", async ({ page }) => {
  await startLevel(page, "Avançado");
  const { total, wrong } = await playGame(page, (i) => (i % 2 ? "Falso" : "Verdadeiro"));
  await expect(page.getByText("Novo recorde neste nível!")).toBeVisible();

  const input = page.getByLabel("Seu nickname");
  await expect(input).toHaveValue("");
  await input.fill("x");
  await page.getByRole("button", { name: "Salvar resultado" }).click();
  await expect(page.getByText("O nickname deve ter entre 2 e 20 caracteres")).toBeVisible();

  await input.fill("Zé Testadora");
  await page.getByRole("button", { name: "Salvar resultado" }).click();
  await expect(page.getByText("Resultado salvo!")).toBeVisible();
  await expect(input).toBeDisabled();
  await expect(page.getByRole("button", { name: "Salvar resultado" })).toBeDisabled();

  await page.goto("/");
  await page.reload();
  const saved = page.getByRole("region", { name: "Resultados salvos" });
  await expect(saved).toContainText("Zé Testadora");
  await expect(saved).toContainText(`${total - wrong}/10`);
  await expect(page.getByRole("listitem").filter({ hasText: "Avançado" }).first()).toContainText(
    `Melhor nota: ${total - wrong}/10`,
  );

  await startLevel(page, "Iniciante");
  await playGame(page);
  await expect(page.getByLabel("Seu nickname")).toHaveValue("Zé Testadora");
});

test("limpar histórico pede confirmação e apaga os dados", async ({ page }) => {
  await startLevel(page, "Iniciante");
  await playGame(page);
  await page.getByLabel("Seu nickname").fill("Ana");
  await page.getByRole("button", { name: "Salvar resultado" }).click();
  await page.getByRole("link", { name: "Escolher outro nível" }).click();

  await expect(page.getByRole("heading", { name: "Resultados salvos" })).toBeVisible();
  await page.getByRole("button", { name: "Limpar histórico" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Limpar" }).click();
  await expect(page.getByRole("heading", { name: "Resultados salvos" })).toBeHidden();
  await expect(page.getByText("Melhor nota")).toHaveCount(0);
});

test("layout cabe na tela sem rolagem horizontal", async ({ page }) => {
  for (const path of ["/", "/quiz/advanced/"]) {
    await page.goto(path);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  }
});
